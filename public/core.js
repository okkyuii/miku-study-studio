export const outfits=[{id:'classic',name:'Classic Miku',cost:0,glyph:'♪',description:'The original study companion'},{id:'starlight',name:'Starlight',cost:20,glyph:'✦',description:'A little glowing star accessory'},{id:'sakura',name:'Sakura',cost:35,glyph:'🌸',description:'Spring blossom accessory'},{id:'neon',name:'Neon Note',cost:60,glyph:'♫',description:'Electric teal note accessory'}];
export const stages=[{id:'studio',name:'Studio',cost:0,glyph:'◉',description:'A soft sea-glass rehearsal space'},{id:'aurora',name:'Aurora',cost:30,glyph:'✧',description:'Northern lights after hours'},{id:'cherry',name:'Cherry Blossom',cost:50,glyph:'🌸',description:'A dreamy pink spring sky'},{id:'concert',name:'39 Concert',cost:90,glyph:'✦',description:'A midnight concert stage'}];
export const blank=()=>({leeks:0,focusMinutes:0,sessions:0,quizCorrect:0,rhythmBest:0,outfit:'classic',stage:'studio',unlockedOutfits:['classic'],unlockedStages:['studio']});
const cap=(n)=>Number.isInteger(n)?Math.min(1000000,Math.max(0,n)):0;
export function normalize(raw){const d=blank();if(!raw||typeof raw!=='object')return d;for(const key of ['leeks','focusMinutes','sessions','quizCorrect','rhythmBest'])d[key]=cap(raw[key]);d.rhythmBest=Math.min(4000,d.rhythmBest);for(const [key,active,items,first] of [['unlockedOutfits','outfit',outfits,'classic'],['unlockedStages','stage',stages,'studio']]){const allowed=items.map(x=>x.id);const provided=Array.isArray(raw[key])?raw[key]:[];d[key]=[first,...allowed.filter(x=>x!==first&&provided.includes(x))];d[active]=d[key].includes(raw[active])?raw[active]:first}return d}
export function applyAction(raw,action){const d=normalize(raw);if(!action||typeof action!=='object')throw Error('Invalid action');switch(action.kind){case 'focus':if(![15,25,50].includes(action.minutes))throw Error('Invalid session');d.focusMinutes=cap(d.focusMinutes+action.minutes);d.leeks=cap(d.leeks+action.minutes);d.sessions=cap(d.sessions+1);break;case 'quiz':d.quizCorrect=cap(d.quizCorrect+1);d.leeks=cap(d.leeks+3);break;case 'rhythm':if(!Number.isInteger(action.score)||action.score<0||action.score>4000)throw Error('Invalid score');d.rhythmBest=Math.max(d.rhythmBest,action.score);d.leeks=cap(d.leeks+Math.floor(action.score/100));break;case 'select':{const isOutfit=action.collection==='outfit';if(!isOutfit&&action.collection!=='stage')throw Error('Invalid collection');const items=isOutfit?outfits:stages,key=isOutfit?'unlockedOutfits':'unlockedStages',active=isOutfit?'outfit':'stage';const item=items.find(x=>x.id===action.id);if(!item)throw Error('Unknown style');if(!d[key].includes(item.id)){if(d.leeks<item.cost)throw Error('Not enough leeks yet!');d.leeks-=item.cost;d[key].push(item.id)}d[active]=item.id;break}default:throw Error('Unknown action')}return d}
export const topics={
code:[
['What does the expression 5 % 2 evaluate to in C++?',['0','1','2','2.5'],1,'The remainder after dividing 5 by 2 is 1.'],
['Which loop is best when you know exactly how many times to repeat?',['while','if','for','switch'],2,'A for loop neatly groups initialization, condition and increment.'],
['What is the index of the first element of a C++ array?',['0','1','-1','It depends'],0,'C++ arrays are zero-indexed.'],
['What does strcmp return when two C strings are equal?',['1','true','0','-1'],2,'strcmp returns zero when the strings match.'],
['Which operator compares two integers for equality?',['=','==','!=','=>'],1,'= assigns a value; == checks equality.'],
['What is the result of 7 / 2 using integer operands?',['3.5','4','3','0'],2,'Integer division truncates the fractional part.'],
['Which keyword immediately exits a loop?',['continue','else','break','case'],2,'break exits the nearest enclosing loop or switch.'],
['Which declaration creates an array of five integers?',['int a(5);','int a[5];','int a{5};','array a;'],1,'Square brackets specify the fixed array length.']],
math:[
['What is the derivative of x³?',['x²','3x²','3x','x⁴/4'],1,'Apply the power rule: d(xⁿ)/dx = nxⁿ⁻¹.'],
['At a differentiable interior local maximum, what is f′(x)?',['1','Undefined','0','Always negative'],2,'Fermat’s theorem gives a zero derivative at an interior differentiable extremum.'],
['What is 25% of 160?',['30','40','50','64'],1,'0.25 × 160 = 40.'],
['Solve 3x + 4 = 19.',['3','5','7','15'],1,'Subtract 4, then divide 15 by 3.'],
['What is the slope of y = 2x − 3?',['-3','-2','2','3'],2,'The coefficient of x is the slope.'],
['What is √81?',['8','9','18','27'],1,'9 × 9 = 81; the principal square root is positive.'],
['What is the derivative of sin(x)?',['−sin(x)','cos(x)','−cos(x)','tan(x)'],1,'In radians, the derivative of sin(x) is cos(x).'],
['What is the mean of 3, 6 and 12?',['6','7','9','21'],1,'Add the numbers then divide by 3: 21/3 = 7.']],
study:[
['Which technique involves trying to remember an answer before checking notes?',['Active recall','Highlighting','Passive reading','Copying notes'],0,'Retrieval strengthens recall and reveals gaps in understanding.'],
['What is an example of spaced practice?',['One long cram session','Reviewing across several days','Reading everything once','Skipping hard topics'],1,'Spacing reviews across time helps long-term retention.'],
['After a study session, what is a useful next step?',['Ignore errors','Immediately start another topic','Review mistakes and plan the next session','Only reread the title'],2,'Review feedback while it is fresh, then schedule the next review.'],
['Which goal is most specific?',['Study more','Get better','Improve grades','Solve five practice questions by 8pm'],3,'A specific goal tells you what to do and when.'],
['Which is a sensible way to manage distractions?',['Turn off unnecessary notifications','Open several social feeds','Check every message','Skip sleep'],0,'Reduce avoidable distractions while focusing.'],
['What does the Pomodoro technique usually alternate?',['Focus periods and breaks','Two exams','Only short naps','Reading and scrolling'],0,'Focused intervals alternate with intentional breaks.'],
['Which note makes a better retrieval cue?',['An entire copied paragraph','A question you can answer from memory','A page number alone','An empty heading'],1,'Questions prompt you to retrieve the information.'],
['When preparing for an exam, what helps identify weak spots?',['Only reviewing easy topics','A practice test with feedback','Guessing your score','Avoiding unfamiliar questions'],1,'Practice tests expose knowledge gaps before the exam.']]
};
