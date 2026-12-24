// 활성 직접코드 문자열을 뽑음 (비교용)
const [root,...ids]=process.argv.slice(2);
const {CUSTOM}=await import(root+'/engine/custom.js');
const f=v=>typeof v==='function'?String(v):v&&typeof v==='object'?Object.entries(v).map(([k,w])=>k+':'+f(w)).join('|'):JSON.stringify(v);
console.log(JSON.stringify(Object.fromEntries(ids.map(i=>[i,CUSTOM[i]?f(CUSTOM[i]):null]))));
