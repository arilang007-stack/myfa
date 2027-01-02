// Cosmetic only: the existing setup and battle controls remain authoritative.
import {LobbyEffects} from './lobby-effects.js?v=22-1';
const setup=document.getElementById('setup'),art=document.getElementById('lobby-art'),scene=art.querySelector('.scene');
import {LOBBIES,pickLobby,resolveLobby,validLobbyPreference,lobbyPoster,lobbyVideo} from './lobby-scenes.js?v=20270103-live17';
export {LOBBIES,pickLobby};
const effects=new LobbyEffects(scene,setup);
let selected=null,preference='random',video=null;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
try{const saved=JSON.parse(localStorage.getItem('myfa.presentation.v1')||'{}');if(validLobbyPreference(saved.lobbyScene))preference=saved.lobbyScene;}catch{}
function canPlayLobby(){return !setup.hidden&&!document.hidden&&!motion.matches&&!document.querySelector('iframe[title="덱 편집실"]');}
function syncVideo(){
 if(!video)return;
 if(!canPlayLobby()){video.pause();delete video.dataset.ready;return;}
 const current=video;
 current.play().catch(()=>{if(video===current)delete current.dataset.ready;});
}
function selectVideo(t){
 if(video){video.pause();video.removeAttribute('src');video.load();video.remove();video=null;}
 delete document.body.dataset.lobbyLive;
 if(!t.live)return;
 document.body.dataset.lobbyLive='true';
 const v=document.createElement('video');video=v;
 v.className='lobby-live-video';v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='metadata';
 v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');
 v.poster=lobbyPoster(t);v.addEventListener('playing',()=>{if(video===v&&canPlayLobby())v.dataset.ready='true';});
 v.addEventListener('error',()=>{if(video===v)delete v.dataset.ready;});
 scene.append(v);v.src=lobbyVideo(t);syncVideo();
}
const custom=['--lobby-accent','--lobby-line','--lobby-start'];
function choose(){
 const id=resolveLobby(preference,Math.random,selected),t=LOBBIES.find(v=>v.id===id);
 if(id===selected){effects.sync();syncVideo();return;}
 selected=id;document.body.dataset.lobby=id;
 scene.querySelectorAll('i').forEach(p=>p.remove());
 for(const k of custom)document.body.style.removeProperty(k);
 if(t.kind){
  document.body.dataset.lobbyTheme=t.kind;
  scene.style.setProperty('--lobby-image','url("'+lobbyPoster(t)+'")');
  custom.forEach((k,i)=>document.body.style.setProperty(k,t.palette[i]));
  effects.select(t.live?null:t);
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
 selectVideo(t);
}
choose();
window.lobbyBackground={setPreference(value){if(!validLobbyPreference(value)||value===preference)return;preference=value;if(!setup.hidden)choose();}};
document.addEventListener('visibilitychange',syncVideo);motion.addEventListener?.('change',syncVideo);
new MutationObserver(syncVideo).observe(document.body,{childList:true});
let wasHidden=setup.hidden;
new MutationObserver(()=>{if(wasHidden&&!setup.hidden)choose();else {effects.sync();syncVideo();}wasHidden=setup.hidden}).observe(setup,{attributes:true,attributeFilter:['hidden']});
const diff=document.getElementById('difficulty'),buttons=[...document.querySelectorAll('.lobby-difficulties button')];
function sync(){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.level===diff.value)))}
buttons.forEach(b=>b.onclick=()=>{diff.value=b.dataset.level;diff.dispatchEvent(new Event('change',{bubbles:true}));sync()});diff.addEventListener('change',sync);sync();
const records=document.getElementById('lobby-records');
document.getElementById('records-open').onclick=()=>records.showModal();document.getElementById('records-close').onclick=()=>records.close();
