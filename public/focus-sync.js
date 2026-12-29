import {applyAction,normalize} from './core.js';
// Receipts live in the same private document as rewards, so an ambiguous
// transaction result can be retried without a second increment.
export const RETRY_WINDOW_MS=7*24*60*60*1000;
export const MAX_RECEIPTS=2048;
const idPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const tokenPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:[0-9]{13}$/;
export const validFocusAction=a=>a?.kind==='focus'&&[15,25,50].includes(a.minutes)&&typeof a.id==='string'&&idPattern.test(a.id)&&Number.isSafeInteger(a.completedAt)&&String(a.completedAt).length===13;
export const newFocusAction=(minutes,now=Date.now(),id=crypto.randomUUID())=>({kind:'focus',minutes,id,completedAt:now});
export const focusExpired=(a,now=Date.now())=>!validFocusAction(a)||a.completedAt>now+60*1000||now-a.completedAt>RETRY_WINDOW_MS;
export function prepareFocusSave(raw,action,now=Date.now()){
 if(!validFocusAction(action))throw Error('Invalid focus receipt');
 const ledger=typeof raw?.focusReceipts==='string'?raw.focusReceipts:'';
 const entries=ledger?ledger.split(','):[];
 if(entries.length>MAX_RECEIPTS||entries.some(x=>!tokenPattern.test(x)))throw Error('Invalid focus receipt ledger');
 const receipt=action.id+':'+action.completedAt;
 // Check for a previous successful commit before evaluating age.
 if(entries.includes(receipt))return {next:normalize(raw),receipts:ledger,duplicate:true};
 // Do not let a fast client clock alone cause early receipt pruning. A prior
 // serverTimestamp is the last trustworthy lower bound on server time.
 const serverTime=typeof raw?.updatedAt?.toMillis==='function'?raw.updatedAt.toMillis():0;
 if(focusExpired(action,now)||serverTime-action.completedAt>RETRY_WINDOW_MS)throw Error('Focus save expired');
 const pruneAt=Math.min(now,serverTime);
 const recent=entries.filter(s=>pruneAt-Number(s.slice(-13))<=RETRY_WINDOW_MS);
 if(recent.length>=MAX_RECEIPTS)throw Error('Focus receipt capacity reached');
 return {next:applyAction(raw,action),receipts:[...recent,receipt].join(','),duplicate:false};
}
const pendingKey=uid=>'miku-studio-focus-pending-'+uid;
// sessionStorage keeps a pending completion in the same tab through a reload,
// without overwriting a different tab's pending action or exposing it in guest UI.
export function readPendingFocus(store,uid){if(!uid)return null;try{const a=JSON.parse(store.getItem(pendingKey(uid)));return validFocusAction(a)?a:null}catch{return null}}
export function writePendingFocus(store,uid,action){if(!uid||!validFocusAction(action))return false;try{store.setItem(pendingKey(uid),JSON.stringify(action));return true}catch{return false}}
export function clearPendingFocus(store,uid,action=null){if(!uid)return;try{const current=readPendingFocus(store,uid);if(!action||current?.id===action.id)store.removeItem(pendingKey(uid))}catch{}}
