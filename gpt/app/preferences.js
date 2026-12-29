export {};
// Optional presentation layer. No game state or replay RNG is consumed.
const tracks = {
 'bgm-3rdBattle':'전투 3rd','bgm-GamePlay1':'대전 1','bgm-GamePlay2':'대전 2','bgm-battle':'전투',
 'bgm-3rdLobby':'로비 3rd','bgm-NewDeck':'새 덱','bgm-NewLobby':'새 로비','bgm-NewLogin':'새 로그인',
 'bgm-deck':'덱','bgm-lobby':'로비','bgm-login':'로그인','bgm-ready':'준비','bgm-result':'결과',
 'bgm-tutorialquest':'튜토리얼 퀘스트',carol:'캐럴 1',carol2:'캐럴 2'
};
const effects={coin:'coin',magic:'spell',enchant:'spell',hit:'heavy_slash2',direct:'heavy_slash2'};
const scenes=Array.from({length:24},(_,i)=>'BG'+i);
const key='myfa.presentation.v1',defaults={track:'off',scene:'off',music:35,fx:45,enable:false,light:50};
const $=id=>document.getElementById(id),el=id=>$('media-'+id);
const dialog=el('dialog'),board=$('battle'),player=new Audio(),fx=new Audio();
const musicKeys=Object.keys(tracks),pick=list=>list[Math.floor(Math.random()*list.length)];
function validated(raw){
 const p={...defaults};
 if(['off','random',...musicKeys].includes(raw?.track))p.track=raw.track;
 if(['off','random',...scenes].includes(raw?.scene))p.scene=raw.scene;
 for(const k of ['fx','music','light'])if(Number.isInteger(raw?.[k]))p[k]=Math.max(0,Math.min(100,raw[k]));
 p.enable=raw?.enable===true;return p;
}
let saved=validated(null);
try{saved=validated(JSON.parse(localStorage.getItem(key)))}catch{}
let draft,active=false,playing='',scene='',sample='',previewing=false,serial=0,chosen='',sceneSerial=0;
const src=name=>'../../assets/sound/'+name+'.mp3';
const image=name=>'../../assets/ui/'+name+'/000_800x600.webp';
const shade=p=>1-p.light*.0075;
const resolve=(value,list)=>value==='random'?pick(list):value;
function feedback(t){el('feedback').textContent=t}
function pauseMusic(){serial++;player.pause();playing='';previewing=false;el('listen').textContent='미리 듣기'}
function play(name,volume,preview=false){
 if(name==='off'){pauseMusic();return}
 if(playing!==name||player.paused){pauseMusic();player.src=src(name)}
 playing=name;player.volume=volume/100;player.loop=true;previewing=preview;
 el('listen').textContent=preview?'듣기 중지':'미리 듣기';
 const n=++serial;
 player.play().catch(()=>{if(n===serial){pauseMusic();feedback('음악을 재생할 수 없습니다. 설정에서 다시 시도해 주세요.')}});
}
function sound(name,p){
 if(!name||!p.enable||!p.fx)return;
 fx.pause();fx.src=src(name);fx.volume=p.fx/100;
 fx.play().catch(()=>{if(dialog.open)feedback('효과음을 재생할 수 없습니다.')});
}
function paint(){
 const n=++sceneSerial;
 delete board.dataset.scene;
 board.style.removeProperty('--scene');
 if(scene==='off'||!active)return;
 const img=new Image();
 img.onload=()=>{if(n===sceneSerial){board.style.setProperty('--scene','url("'+img.src+'")');board.style.setProperty('--shade',shade(saved));board.dataset.scene=scene}};
 img.onerror=()=>{if(n===sceneSerial)feedback('배경을 불러오지 못해 기본 배경을 사용합니다.')};
 img.src=image(scene);
}
function start(){
 active=true;scene=resolve(saved.scene,scenes);chosen=resolve(saved.track,musicKeys);
 paint();play(chosen,saved.music);
}
function stop(){active=false;pauseMusic();fx.pause();paint();if(dialog.open)dialog.close()}
function preview(){
 const color='rgba(3,10,23,'+shade(draft)+')';
 el('preview').style.backgroundImage=sample==='off'?'linear-gradient(120deg,#040818,#19427c)':'linear-gradient('+color+','+color+'),url("'+image(sample)+'")';
 for(const b of el('choices').children)b.setAttribute('aria-pressed',String(b.dataset.scene===draft.scene));
 el('light').disabled=sample==='off';
}
function updateTrack(){
 el('listen').disabled=draft.track==='off';
 el('now').textContent=tracks[draftSong]||'음악 꺼짐';
}
let draftSong;
function sync(){
 draftSong=active&&draft.track===saved.track?chosen:resolve(draft.track,musicKeys);
 sample=active&&draft.scene===saved.scene?scene:resolve(draft.scene,scenes);
 el('track').value=draft.track;el('enable').checked=draft.enable;
 el('test').disabled=!draft.enable;
 for(const k of ['fx','music','light']){el(k).value=draft[k];$(k+'-val').textContent=draft[k]+'%'}
 updateTrack();preview();
}
function open(){
 draft={...saved};feedback('');el('saving').textContent='';sync();dialog.showModal();
 el('choices').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
}
function close(){
 fx.pause();
 if(active)play(chosen,saved.music);else pauseMusic();
 dialog.close();
}
for(const [id,title] of Object.entries({off:'끄기',random:'대전마다 무작위',...tracks})){
 el('track').append(new Option(title,id));
}
for(const id of ['off','random',...scenes]){
 const b=document.createElement('button');b.type='button';b.dataset.scene=id;
 if(id==='off'||id==='random')b.textContent=id==='off'?'기본':'무작위';
 else{
  const pic=document.createElement('img'),label=document.createElement('span');
  pic.alt='';pic.loading='lazy';pic.src=image(id);label.textContent=id;
  b.setAttribute('aria-label','배경 '+id);
  pic.onerror=()=>{pic.hidden=true;b.disabled=true;if(draft?.scene===id)feedback('배경 이미지를 불러올 수 없습니다.')};
  b.append(pic,label);
 }
 b.onclick=()=>{draft.scene=id;sample=resolve(id,scenes);preview()};
 el('choices').append(b);
}
el('track').onchange=()=>{pauseMusic();feedback('');draft.track=el('track').value;draftSong=resolve(draft.track,musicKeys);updateTrack()};
el('listen').onclick=()=>{if(previewing)pauseMusic();else{feedback('');play(draftSong,draft.music,true)}};
el('enable').onchange=()=>{draft.enable=el('enable').checked;el('test').disabled=!draft.enable;if(!draft.enable)fx.pause()};
el('test').onclick=()=>sound('coin',draft);
for(const k of ['fx','music','light'])el(k).oninput=()=>{
 draft[k]=Number(el(k).value);$(k+'-val').textContent=draft[k]+'%';
 if(k==='light')preview();else (k==='music'?player:fx).volume=draft[k]/100;
};
el('reset').onclick=()=>{pauseMusic();fx.pause();draft={...defaults};sync();feedback('')};
el('apply').onclick=()=>{
 saved=validated(draft);chosen=draftSong;scene=sample;paint();
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{
  el('saving').textContent='기기 저장이 차단되어 이번 실행에만 적용됩니다.';
  if(active)play(chosen,saved.music);else pauseMusic();return;
 }
 close();
};
el('close').onclick=close;dialog.oncancel=e=>{e.preventDefault();close()};
el('open').onclick=open;el('open').hidden=false;
window.battleMedia={start,stop,open,effect:kind=>{if(active&&Object.hasOwn(effects,kind))sound(effects[kind],saved)}};
