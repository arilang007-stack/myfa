// Cosmetic only; uses the existing setup and battle controls.
const setup=document.getElementById('setup'),art=document.getElementById('lobby-art'),scene=art.querySelector('.scene');
export function pickLobby(random=Math.random){return random()<.5?'a':'c'}
function choose(){
 const t=pickLobby();document.body.dataset.lobby=t;
 scene.querySelectorAll('i').forEach(p=>p.remove());
 for(let j=0;j<26;j++){
  const p=document.createElement('i'),r=Math.random;
  const x=t==='a'?16+r()*26:53+r()*42,y=t==='a'?24+r()*40:20+r()*57;
  Object.entries({'--x':x+'%','--y':y+'%','--size':(1+r()*2)+'px','--duration':(5+r()*5)+'s','--delay':(-r()*10)+'s','--drift':(-24+r()*48)+'px'}).forEach(([k,v])=>p.style.setProperty(k,v));scene.append(p);
 }
}
choose();
let wasHidden=setup.hidden;
new MutationObserver(()=>{if(wasHidden&&!setup.hidden)choose();wasHidden=setup.hidden}).observe(setup,{attributes:true,attributeFilter:['hidden']});
const diff=document.getElementById('difficulty'),buttons=[...document.querySelectorAll('.lobby-difficulties button')];
function sync(){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===diff.value)))}
buttons.forEach(b=>b.onclick=()=>{diff.value=b.dataset.level;diff.dispatchEvent(new Event('change',{bubbles:true}));sync()});diff.addEventListener('change',sync);sync();
const records=document.getElementById('lobby-records');
document.getElementById('records-open').onclick=()=>records.showModal();document.getElementById('records-close').onclick=()=>records.close();
