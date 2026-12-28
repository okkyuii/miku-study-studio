import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {blank} from '../public/core.js';
import {newFocusAction,prepareFocusSave,readPendingFocus,writePendingFocus,clearPendingFocus,focusExpired,RETRY_WINDOW_MS} from '../public/focus-sync.js';
const now=Date.UTC(2026,11,28),id='00000000-0000-4000-8000-000000000001';
const action=newFocusAction(25,now,id);
const store=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
test('failed transaction can retry; ambiguous failure cannot double reward',()=>{
 let raw=blank();const first=prepareFocusSave(raw,action,now);
 assert.equal(raw.leeks,0);assert.equal(first.next.leeks,25);
 // First attempt fails before commit; same action is safe to retry.
 const retry=prepareFocusSave(raw,action,now+1000);assert.equal(retry.next.sessions,1);
 raw={...retry.next,focusReceipts:retry.receipts};
 // First commit actually succeeded, but response was lost.
 raw.leeks+=3;raw.quizCorrect++;
 const duplicate=prepareFocusSave(raw,action,now+2000);
 assert.equal(duplicate.duplicate,true);assert.equal(duplicate.next.leeks,28);assert.equal(duplicate.next.sessions,1);assert.equal(duplicate.next.focusMinutes,25);
 const another=newFocusAction(15,now+3000,'00000000-0000-4000-8000-000000000002');
 assert.equal(prepareFocusSave(raw,another,now+3000).next.sessions,2);
});
test('receipts are retained during retry window and stale actions are never reapplied after pruning',()=>{
 const first=prepareFocusSave(blank(),action,now);const raw={...first.next,focusReceipts:first.receipts};
 assert.equal(prepareFocusSave(raw,action,now+RETRY_WINDOW_MS).duplicate,true);
 const newer=newFocusAction(15,now+RETRY_WINDOW_MS+1000,'00000000-0000-4000-8000-000000000002');
 const next=prepareFocusSave({...raw,updatedAt:{toMillis:()=>newer.completedAt}},newer,newer.completedAt);
 assert.equal(next.receipts.includes(id),false);
 assert.throws(()=>prepareFocusSave({...next.next,focusReceipts:next.receipts},action,newer.completedAt),/expired/);
 assert.throws(()=>prepareFocusSave(blank(),{...action,id:'broken'},now),/Invalid/);
 const fastClock=prepareFocusSave(raw,newer,newer.completedAt);assert.ok(fastClock.receipts.includes(id),'unverified client clock cannot prune receipts');
});
test('pending save is isolated to the same account and tab; mismatched clear cannot remove another action',()=>{
 const a=store(),b=store();assert.ok(writePendingFocus(a,'owner-a',action));assert.deepEqual(readPendingFocus(a,'owner-a'),action);
 assert.equal(readPendingFocus(a,'owner-b'),null);assert.equal(readPendingFocus(a,null),null);assert.equal(readPendingFocus(b,'owner-a'),null);
 clearPendingFocus(a,'owner-a',{id:'other'});assert.deepEqual(readPendingFocus(a,'owner-a'),action);
 clearPendingFocus(a,'owner-a',action);assert.equal(readPendingFocus(a,'owner-a'),null);
});
function timerHarness(){
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const fragment=source.slice(source.indexOf('let timer='),source.indexOf("let taskKey="));
 const nodes=new Map(),get=k=>{if(!nodes.has(k))nodes.set(k,{textContent:'',style:{},dataset:{},classList:{toggle(){}}});return nodes.get(k)};
 let clock=now,attempts=[],outcomes=[false,true],pending=store();
 const context=vm.createContext({$:get,document:{querySelector:get,querySelectorAll:()=>[],addEventListener(){}},setInterval(){},Date:{now:()=>clock},sessionStorage:pending,epoch:1,uid:'owner-a',loading:false,t:s=>s,toast(){},cheer(){},newFocusAction:(minutes)=>newFocusAction(minutes,clock,id),focusExpired:a=>focusExpired(a,clock),readPendingFocus,writePendingFocus,clearPendingFocus,commit:async a=>{attempts.push(a);return outcomes.shift()??true}});
 vm.runInContext(fragment+'\nglobalThis.tickTimer=tick; globalThis.restore=restorePendingFocus; globalThis.getTimer=()=>timer;',context);
 return {context,get,attempts,pending,clockAdvance:ms=>clock+=ms};
}
test('actual timer preserves a completed session, locks resets, retries same ID and restores after reload',async()=>{
 const h=timerHarness();h.get('startTimer').onclick();h.clockAdvance(25*60*1000);await h.context.tickTimer();
 assert.equal(h.get('timer').textContent,'00:00');assert.equal(h.get('startTimer').textContent,'Retry save');assert.equal(h.get('resetTimer').disabled,true);assert.equal(h.attempts.length,1);
 h.get('resetTimer').onclick();assert.equal(h.context.getTimer().phase,'retry');
 vm.runInContext("setTimer(25); restore('owner-a')",h.context);assert.equal(h.get('startTimer').textContent,'Retry save');
 await vm.runInContext('saveCompletedFocus()',h.context);assert.equal(h.get('startTimer').textContent,'New session');assert.equal(h.attempts.length,2);assert.equal(h.attempts[0].id,h.attempts[1].id);assert.equal(readPendingFocus(h.pending,'owner-a'),null);
});
test('a pending completion never appears when another account signs in',async()=>{
 const h=timerHarness();h.get('startTimer').onclick();h.clockAdvance(25*60*1000);await h.context.tickTimer();
 vm.runInContext("uid='owner-b'; epoch++; setTimer(25); restore('owner-b')",h.context);assert.equal(h.get('startTimer').textContent,'Start focus');assert.equal(h.context.getTimer().pending,null);assert.ok(readPendingFocus(h.pending,'owner-a'));
});
