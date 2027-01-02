// Cosmetic only: the existing setup and battle controls remain authoritative.
import {LobbyEffects} from './lobby-effects.js?v=22-1';
const setup=document.getElementById('setup'),art=document.getElementById('lobby-art'),scene=art.querySelector('.scene');
const palettes={
 earth:['#e6bd76','#a58a60','#c4a169'], metal:['#bdcedf','#8296ab','#9faebf'],
 dark:['#baabea','#8174a4','#9e88c9'], fire:['#f3b072','#ac785c','#d69565'],
 water:['#91dffa','#6299af','#75b9cf'], forest:['#a7dc97','#729c72','#84b982'],
 light:['#f8e1a3','#ad9865','#d0b985'], neutral:['#d1c9b1','#928975','#b3a992'],
 storm:['#b4bcff','#777db5','#969fdd'], ice:['#b1e7f9','#80a8bd','#8bc5db']
};
const kinds=['earth','metal','dark','fire','water','forest','light','neutral','storm','ice'];
const realmFocus=[[.30,.56],[.28,.61],[.26,.40],[.24,.63],[.26,.38],[.30,.35],[.26,.25],[.24,.48],[.23,.31],[.26,.40]];
const wildFocus=[[.25,.58],[.37,.52],[.31,.40],[.28,.65],[.24,.32],[.28,.45],[.26,.31],[.24,.52],[.28,.23],[.27,.25]];
export const LOBBIES=Object.freeze([
 {id:'a'},{id:'c'},
 ...['realm','wild'].flatMap(variant=>kinds.map((kind,i)=>({
  id:kind+'-'+variant,kind,variant,focus:(variant==='realm'?realmFocus:wildFocus)[i],palette:palettes[kind]
 })))
]);
export function pickLobby(random=Math.random,previous){
 const choices=LOBBIES.filter(t=>t.id!==previous);
 return choices[Math.min(choices.length-1,Math.max(0,Math.floor(random()*choices.length)))].id;
}
const effects=new LobbyEffects(scene,setup);
let selected=null;
const custom=['--lobby-accent','--lobby-line','--lobby-start'];
function choose(){
 const id=pickLobby(Math.random,selected),t=LOBBIES.find(v=>v.id===id);
 selected=id;document.body.dataset.lobby=id;
 scene.querySelectorAll('i').forEach(p=>p.remove());
 for(const k of custom)document.body.style.removeProperty(k);
 if(t.kind){
  document.body.dataset.lobbyTheme=t.kind;
  scene.style.setProperty('--lobby-image','url("media/lobby-'+id+'.webp")');
  custom.forEach((k,i)=>document.body.style.setProperty(k,t.palette[i]));
  effects.select(t);
 }else{
  delete document.body.dataset.lobbyTheme;
  scene.style.removeProperty('--lobby-image');
  effects.select(null);
  for(let j=0;j<26;j++){
   const p=document.createElement('i'),r=Math.random;
   const x=id==='a'?16+r()*26:53+r()*42,y=id==='a'?24+r()*40:20+r()*57;
   Object.entries({'--x':x+'%','--y':y+'%','--size':(1+r()*2)+'px','--duration':(5+r()*5)+'s','--delay':(-r()*10)+'s','--drift':(-24+r()*48)+'px'}).forEach(([k,v])=>p.style.setProperty(k,v));scene.append(p);
  }
 }
}
choose();
let wasHidden=setup.hidden;
new MutationObserver(()=>{if(wasHidden&&!setup.hidden)choose();else effects.sync();wasHidden=setup.hidden}).observe(setup,{attributes:true,attributeFilter:['hidden']});
const diff=document.getElementById('difficulty'),buttons=[...document.querySelectorAll('.lobby-difficulties button')];
function sync(){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===diff.value)))}
buttons.forEach(b=>b.onclick=()=>{diff.value=b.dataset.level;diff.dispatchEvent(new Event('change',{bubbles:true}));sync()});diff.addEventListener('change',sync);sync();
const records=document.getElementById('lobby-records');
document.getElementById('records-open').onclick=()=>records.showModal();document.getElementById('records-close').onclick=()=>records.close();
