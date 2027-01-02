import {LOBBIES,validLobbyPreference,lobbyPoster} from './lobby-scenes.js?v=20270103-live17';
import {loadCardFx} from './card_fx.js?v=20270101-cardfx122';
import {frameSound,actionSound,ownDrawCount,DRAW_CUE_START,DRAW_CUE_INTERVAL} from './battle_audio.js?v=20270102-mana-placement';
// Optional presentation layer. No game state or replay RNG is consumed.
const tracks = {
 'bgm-3rdBattle':'전투 3rd','bgm-GamePlay1':'대전 1','bgm-GamePlay2':'대전 2','bgm-battle':'전투',crystal_mana_charge:'크리스탈 마나 차지',
 'bgm-3rdLobby':'로비 3rd','bgm-NewDeck':'새 덱','bgm-NewLobby':'새 로비','bgm-NewLogin':'새 로그인',
 'bgm-deck':'덱','bgm-lobby':'로비','bgm-login':'로그인','bgm-ready':'준비','bgm-result':'결과',
 'bgm-tutorialquest':'튜토리얼 퀘스트',carol:'캐럴 1',carol2:'캐럴 2'
};
// User-approved playlist. The role lists are disjoint and cover the existing BGM library.
const playlist=Object.freeze({
 lobby:['bgm-3rdLobby','bgm-NewLobby','bgm-lobby','bgm-NewLogin','bgm-tutorialquest','carol','carol2'],
 deck:['bgm-NewDeck','bgm-deck'],
 battle:['bgm-3rdBattle','bgm-GamePlay1','bgm-GamePlay2','bgm-battle','bgm-login','bgm-ready','crystal_mana_charge'],
 result:['bgm-result']
});
const portraits=Array.from({length:24},(_,i)=>'BG'+i);
const sceneLabels={fire:'불',water:'물',forest:'숲',earth:'대지',metal:'금속',light:'빛',dark:'암흑',neutral:'무소울',galaxy:'우주',aurora:'오로라'};
const scenes=Object.keys(sceneLabels);
const framing=[[17,451,10],[5,452,12],[12,451,10],[1,428,20],[14,458,7],[7,450,15],[10,455,15],[11,452,12],[10,450,12],[12,452,10],[10,454,12],[8,465,5],[11,455,12],[12,488,-3],[12,463,6],[13,452,10],[10,456,8],[12,463,5],[13,445,12],[9,451,8],[12,456,12],[12,475,2],[12,433,18],[13,465,7]];

const key='myfa.presentation.v1',defaults={playlistVersion:1,track:'random',scene:'random',lobbyScene:'random',portrait:'random',music:35,fx:45,enable:false,light:50};
const $=id=>document.getElementById(id),el=id=>$('media-'+id);
const dialog=el('dialog'),board=$('battle'),player=new Audio(),fx=new Audio();
// Separate preview, ordinary UI cues and one exclusive combat voice.
const voices=Array.from({length:4},()=>new Audio()),combatFallback=new Audio(),combatCache=new Map();
let combatVoice=null,combatSerial=0;
let voiceCursor=0,lastSoftCue='',lastSoftAt=0;
const drawTimers=new Set();
let nextDrawAt=0;
function clearDrawSounds(){for(const timer of drawTimers)clearTimeout(timer);drawTimers.clear();nextDrawAt=0;}
function queueDrawSounds(count){
 const now=performance.now(),start=Math.max(now+DRAW_CUE_START,nextDrawAt);
 // Rapid actions can produce another draw before the previous animation has
 // finished. Keep one audible cue per new card, in sequence.
 for(let i=0;i<count;i++){
  const timer=setTimeout(()=>{drawTimers.delete(timer);if(active)sound('dec',saved,false,true);},start-now+i*DRAW_CUE_INTERVAL);
  drawTimers.add(timer);
 }
 nextDrawAt=start+count*DRAW_CUE_INTERVAL;
}
function stopCombat(){combatSerial++;combatVoice?.pause();combatVoice=null;}
function silence(){clearDrawSounds();fx.pause();for(const a of voices)a.pause();stopCombat();lastSoftCue='';lastSoftAt=0;}
const combatKinds=new Set(['hit','direct','magic','enchant','coin']);
function warmCombatAudio(rows){
 if(!saved.enable)return;
 for(const name of new Set(['coin','coin2',...Object.values(rows||{}).map(row=>row[1]).filter(Boolean)])){
  if(combatCache.has(name))continue;
  const a=new Audio();a.preload='auto';a.src=src(name);combatCache.set(name,a);
 }
}
function combatSound(name,fallback,p,rate=1){
 if(!name||!p.enable||!p.fx)return;
 stopCombat();
 // Prevent a preceding mov/coin/attack cue from piling onto a new impact.
 for(const a of voices)a.pause();
 const serial=combatSerial;
 const playCue=(cue,retry)=>{
  if(serial!==combatSerial||!active)return;
  const a=combatCache.get(cue)||combatFallback;
  combatVoice=a;a.pause();a.onerror=null;
  if(a===combatFallback)a.src=src(cue);
  try{a.currentTime=0;a.playbackRate=rate===2?2:1;}catch{}
  a.volume=p.fx/100;
  let failed=false;
  const fail=()=>{if(failed||serial!==combatSerial)return;failed=true;a.pause();
   if(retry&&fallback&&fallback!==cue)playCue(fallback,false);
  };
  a.onerror=fail;
  if(a.error){fail();return;}
  try{a.play().catch(fail);}catch{fail();}
 };
 playCue(name,true);
}
const musicKeys=playlist.battle,pick=list=>list[Math.floor(Math.random()*list.length)];
function validated(raw){
 const p={...defaults};
 if(raw?.track==='off'||raw?.track==='random'||raw?.playlistVersion===1&&musicKeys.includes(raw?.track))p.track=raw.track;
 if(['off','random',...scenes].includes(raw?.scene))p.scene=raw.scene;
 if(validLobbyPreference(raw?.lobbyScene))p.lobbyScene=raw.lobbyScene;
 if(portraits.includes(raw?.scene))p.portrait=raw.scene; // migrate legacy background as portrait
 if(['off','random',...portraits].includes(raw?.portrait))p.portrait=raw.portrait;
 for(const k of ['fx','music','light'])if(Number.isInteger(raw?.[k]))p[k]=Math.max(0,Math.min(100,raw[k]));
 p.enable=raw?.enable===true;return p;
}
let saved=validated(null);
try{saved=validated(JSON.parse(localStorage.getItem(key)))}catch{}
let draft,active=false,playing='',scene='',portrait='',sample='',samplePortrait='',previewing=false,serial=0,chosen='',sceneSerial=0;
let musicStage='lobby',stageSong=pick(playlist.lobby),resultFinished=false;
let musicUnlocked=false;
function enterMusicStage(stage){
 musicStage=stage;resultFinished=false;
 stageSong=stage==='battle'?chosen:pick(playlist[stage]);
 resumeStage();
}
function resumeStage(){
 if(!musicUnlocked||saved.track==='off'||musicStage==='result'&&resultFinished){pauseMusic();return;}
 play(musicStage==='battle'?chosen:stageSong,saved.music,false,musicStage!=='result');
}
player.addEventListener('ended',()=>{
 if(musicStage==='result'&&!previewing&&playing===stageSong){
  resultFinished=true;pauseMusic();
 }
});
// Mobile browsers allow sound after an actual interaction. Don't autoplay before it.
document.addEventListener('click',e=>{
 if(musicUnlocked)return;
 musicUnlocked=true;
 if(musicStage==='lobby'&&!e.target?.closest?.('#start'))resumeStage();
},{capture:true,once:true});
const src=name=>['placement-equip','placement-terrain','placement-mana','crystal_mana_charge'].includes(name)?'./media/'+name+'.mp3':'../../assets/sound/'+name+'.mp3';
const image=name=>'./media/field-'+name+'.webp';
const portraitImage=name=>'../../assets/ui/'+name+'/000_800x600.webp';
const portraitLayer=document.createElement('div');portraitLayer.className='battle-portrait';portraitLayer.hidden=true;
const clip=document.createElement('div');clip.className='battle-portrait-clip';
const portraitArt=document.createElement('img');portraitArt.alt='';clip.append(portraitArt);portraitLayer.append(clip);board.prepend(portraitLayer);
function paintPortrait(){
  portraitLayer.hidden=true;
  if(!active||!portraits.includes(portrait))return;
  const [x,end,offset]=framing[Number(portrait.slice(2))],h=end-66;
  clip.style.setProperty('--portrait-ratio','226 / '+h);
  clip.style.setProperty('--portrait-x',-(7+x)/226*100+'%');
  clip.style.setProperty('--portrait-y',-74/h*100+'%');
  clip.style.setProperty('--portrait-offset',offset/h*100+'%');
  clip.style.setProperty('--portrait-image-scale',String(800/h));
  clip.style.setProperty('--portrait-tx',-(7+x+113)/800*100+'%');
  clip.style.setProperty('--portrait-ty',-(74+h/2-offset)/600*100+'%');
  const selected=portrait;
  portraitArt.onload=()=>{if(active&&portrait===selected)portraitLayer.hidden=false};
  portraitArt.onerror=()=>{portraitLayer.hidden=true};
  portraitArt.src=portraitImage(selected);
  if(portraitArt.complete&&portraitArt.naturalWidth)portraitLayer.hidden=false;
}

const shade=p=>1-p.light*.0075;
const resolve=(value,list)=>value==='random'?pick(list):value;
function feedback(t){el('feedback').textContent=t}
function pauseMusic(){serial++;player.pause();playing='';previewing=false;el('listen').textContent='미리 듣기'}
function play(name,volume,preview=false,loop=true){
 if(name==='off'){pauseMusic();return}
 if(playing!==name||player.paused){pauseMusic();player.src=src(name)}
 playing=name;player.volume=volume/100;player.loop=loop;previewing=preview;
 el('listen').textContent=preview?'듣기 중지':'미리 듣기';
 const n=++serial;
 player.play().catch(()=>{if(n===serial){pauseMusic();feedback('음악을 재생할 수 없습니다. 설정에서 다시 시도해 주세요.')}});
}
function sound(name,p,preview=false,sequencedDraw=false){
 if(!name||!p.enable||!p.fx)return;
 // AI may place several cards within one animation frame. Do not stack the
 // same quiet placement cue; all important combat cues still play.
 const now=performance.now();
 if(!preview&&!sequencedDraw&&['flip','flip1','dec','cas','placement-equip','placement-terrain','placement-mana','bell','pop'].includes(name)){
  if(lastSoftCue===name&&now-lastSoftAt<100)return;
  lastSoftCue=name;lastSoftAt=now;
 }
 const voice=preview?fx:voices.find(a=>a.paused||a.ended)||voices[voiceCursor++%voices.length];
 voice.pause();voice.src=src(name);voice.volume=p.fx/100;
 voice.play().catch(()=>{
  if(active&&!preview&&['placement-equip','placement-terrain','placement-mana'].includes(name)&&voice.src.endsWith('/'+name+'.mp3')){voice.src=src('cas');voice.play().catch(()=>{});}
  else if(dialog.open)feedback('효과음을 재생할 수 없습니다.');
 });
}
function paint(){
 paintPortrait();
 const n=++sceneSerial;
 delete board.dataset.scene;
 board.style.removeProperty('--scene');
 if(scene==='off'||!active)return;
 const img=new Image();
 img.onload=()=>{if(n===sceneSerial){board.style.setProperty('--scene','url("'+img.src+'")');board.style.setProperty('--shade',shade(saved));board.style.setProperty('--field-shade',(100-saved.light)*.003);board.dataset.scene=scene}};
 img.onerror=()=>{if(n===sceneSerial)feedback('배경을 불러오지 못해 기본 배경을 사용합니다.')};
 img.src=image(scene);
}
function start(){
 active=true;warmCombatAudio();void loadCardFx().then(warmCombatAudio);scene=resolve(saved.scene,scenes);portrait=resolve(saved.portrait,portraits);chosen=resolve(saved.track,musicKeys);
 musicUnlocked=true;paint();enterMusicStage('battle');
}
function stop(){active=false;pauseMusic();silence();paint();if(dialog.open)dialog.close();enterMusicStage('lobby')}
function finish(){
 if(!active||musicStage==='result')return;
 pauseMusic();silence();enterMusicStage('result');
}
// Keep the settings dialog compact and show one image chooser at a time.
const mediaPanels=['lobby','battle','portrait'];
const choiceButtons=(kind,grid)=>[...el(kind+'-modes').children,...el(grid).children];
for(const [kind,count] of [['lobby',LOBBIES.length],['battle',scenes.length],['portrait',portraits.length]])el(kind+'-count').textContent=count+'종';
let expandedMedia=null;
function setExpandedMedia(key){
 expandedMedia=mediaPanels.includes(key)?key:null;
 for(const k of mediaPanels){
  const open=k===expandedMedia;
  el(k+'-panel').hidden=!open;
  el(k+'-toggle').setAttribute('aria-expanded',String(open));
 }
}
for(const k of mediaPanels)el(k+'-toggle').onclick=()=>setExpandedMedia(expandedMedia===k?null:k);
function setSummaryThumb(k,src){
 const thumb=el(k+'-thumb');
 thumb.hidden=!src;
 if(src&&thumb.dataset.source!==src){thumb.dataset.source=src;thumb.src=src;}
}
function syncLobbySummary(){
 const id=draft.lobbyScene==='random'?document.body?.dataset?.lobby:draft.lobbyScene;
 const current=LOBBIES.find(t=>t.id===id)||LOBBIES[0];
 el('lobby-value').textContent=draft.lobbyScene==='random'?'무작위':current.label;
 setSummaryThumb('lobby',lobbyPoster(current));
 el('lobby-live').hidden=draft.lobbyScene==='random'||!current.live;
}
function syncBattleSummary(){
 el('battle-value').textContent=draft.scene==='random'?'무작위':draft.scene==='off'?'기본':sceneLabels[draft.scene];
 setSummaryThumb('battle',scenes.includes(sample)?image(sample):null);
}
function syncPortraitSummary(){
 el('portrait-value').textContent=draft.portrait==='random'?'무작위':draft.portrait==='off'?'끄기':'캐릭터 '+(Number(draft.portrait.slice(2))+1);
 const selected=samplePortrait;
 if(!portraits.includes(selected)){setSummaryThumb('portrait',null);return;}
 const [x]=framing[Number(selected.slice(2))];
 // Face and upper body in the small landscape summary; full crop in the chooser.
 const thumb=el('portrait-thumb');
 thumb.style.setProperty('--portrait-summary-x',-(7+x)/226*100+'%');
 setSummaryThumb('portrait',portraitImage(selected));
}
function preview(){
 const color='rgba(3,10,23,'+((100-draft.light)*.003)+')';
 el('preview').style.backgroundImage=sample==='off'?'linear-gradient(120deg,#040818,#19427c)':'linear-gradient('+color+','+color+'),url("'+image(sample)+'")';
 for(const b of choiceButtons('battle','choices'))b.setAttribute('aria-pressed',String(b.dataset.scene===draft.scene));
 el('light').disabled=sample==='off';syncBattleSummary();
}
function updateTrack(){
 el('listen').disabled=draft.track==='off';
 el('now').textContent=tracks[draftSong]||'음악 꺼짐';
}
let draftSong;
function syncLobbyChoices(){
 for(const b of choiceButtons('lobby','lobby-choices'))b.setAttribute('aria-pressed',String(b.dataset.lobbyScene===draft.lobbyScene));
 syncLobbySummary();
}
function syncPortraitChoices(){
 for(const b of choiceButtons('portrait','portrait-choices'))b.setAttribute('aria-pressed',String(b.dataset.portrait===draft.portrait));
 syncPortraitSummary();
}
function sync(){
 syncLobbyChoices();
 draftSong=active&&draft.track===saved.track?chosen:resolve(draft.track,musicKeys);
 sample=active&&draft.scene===saved.scene?scene:resolve(draft.scene,scenes);
 samplePortrait=active&&draft.portrait===saved.portrait?portrait:resolve(draft.portrait,portraits);
 el('portrait').value=draft.portrait;syncPortraitChoices();
 el('track').value=draft.track;el('enable').checked=draft.enable;
 el('test').disabled=!draft.enable;
 for(const k of ['fx','music','light']){el(k).value=draft[k];$(k+'-val').textContent=draft[k]+'%'}
 updateTrack();preview();
}
function open(){
 silence();draft={...saved};feedback('');el('saving').textContent='';setExpandedMedia(null);sync();
 const archiveSettings=$('archive-settings');if(archiveSettings)archiveSettings.open=false;dialog.showModal();
 dialog.scrollTop=0;
}
function close(){
 silence();
 resumeStage();
 dialog.close();
}
for(const [id,title] of Object.entries({off:'BGM 전체 끄기',random:'대전마다 무작위',...Object.fromEntries(musicKeys.map(id=>[id,tracks[id]]))})){
 el('track').append(new Option(title,id));
}
for(const t of [{id:'random',label:'무작위'},...LOBBIES]){
 const b=document.createElement('button');b.type='button';b.dataset.lobbyScene=t.id;
 b.setAttribute('aria-label','로비 배경 '+t.label+(t.live?' · 라이브':''));
 if(t.id==='random')b.textContent=t.label;
 else{
  const pic=document.createElement('img'),label=document.createElement('span');
  pic.alt='';pic.loading='lazy';pic.src=lobbyPoster(t);label.textContent=t.label;
  b.append(pic,label);
  if(t.live){const badge=document.createElement('small');badge.className='lobby-live-badge';badge.textContent='LIVE';b.append(badge);}
 }
 b.onclick=()=>{draft.lobbyScene=t.id;syncLobbyChoices();};
 el(t.id==='random'?'lobby-modes':'lobby-choices').append(b);
}
for(const id of ['random','off',...scenes]){
 const b=document.createElement('button');b.type='button';b.dataset.scene=id;
 if(id==='off'||id==='random'){b.textContent=id==='off'?'기본 배경':'무작위';b.setAttribute('aria-label','대전 배경 '+b.textContent);}
 else{
  const pic=document.createElement('img'),label=document.createElement('span');
  pic.alt='';pic.loading='lazy';pic.src=image(id);label.textContent=sceneLabels[id];
  b.setAttribute('aria-label','배경 '+sceneLabels[id]);
  pic.onerror=()=>{pic.hidden=true;b.disabled=true;if(draft?.scene===id)feedback('배경 이미지를 불러올 수 없습니다.')};
  b.append(pic,label);
 }
 b.onclick=()=>{draft.scene=id;sample=resolve(id,scenes);preview()};
 el(scenes.includes(id)?'choices':'battle-modes').append(b);
}
for(const id of ['random','off',...portraits]){
 const title=id==='off'?'끄기':id==='random'?'무작위':'캐릭터 '+(Number(id.slice(2))+1);
 el('portrait').append(new Option(title,id));
 const b=document.createElement('button');b.type='button';b.dataset.portrait=id;
 b.setAttribute('aria-label','백필드 '+title);
 if(portraits.includes(id)){
  const n=Number(id.slice(2)),[x,end]=framing[n],h=end-66;
  const crop=document.createElement('span');crop.className='portrait-choice-art';
  crop.style.setProperty('--portrait-ratio','226 / '+h);
  crop.style.setProperty('--portrait-x',-(7+x)/226*100+'%');
  crop.style.setProperty('--portrait-y',-74/h*100+'%');
  const pic=document.createElement('img');pic.alt='';pic.loading='lazy';pic.decoding='async';pic.src=portraitImage(id);
  pic.onerror=()=>{b.disabled=true;pic.hidden=true;};
  crop.append(pic);
  const label=document.createElement('span');label.className='portrait-choice-name';label.textContent=title;
  b.append(crop,label);
 }else b.textContent=title;
 b.onclick=()=>{el('portrait').value=id;el('portrait').onchange();};
 el(portraits.includes(id)?'portrait-choices':'portrait-modes').append(b);
}
el('portrait').onchange=()=>{draft.portrait=el('portrait').value;samplePortrait=resolve(draft.portrait,portraits);syncPortraitChoices();};
el('track').onchange=()=>{pauseMusic();feedback('');draft.track=el('track').value;draftSong=resolve(draft.track,musicKeys);updateTrack()};
el('listen').onclick=()=>{if(previewing)pauseMusic();else{feedback('');play(draftSong,draft.music,true)}};
el('enable').onchange=()=>{draft.enable=el('enable').checked;el('test').disabled=!draft.enable;if(!draft.enable)silence()};
el('test').onclick=()=>sound('coin',draft,true);
for(const k of ['fx','music','light'])el(k).oninput=()=>{
 draft[k]=Number(el(k).value);$(k+'-val').textContent=draft[k]+'%';
 if(k==='light')preview();else if(k==='music')player.volume=draft.music/100;else for(const a of [fx,...voices,combatFallback,...combatCache.values()])a.volume=draft.fx/100;
};
el('reset').onclick=()=>{pauseMusic();silence();draft={...defaults};setExpandedMedia(null);sync();feedback('')};
el('apply').onclick=()=>{
 const previousTrack=saved.track;
 saved=validated(draft);musicUnlocked=true;warmCombatAudio();void loadCardFx().then(warmCombatAudio);
 if(active&&musicStage==='battle'&&previousTrack!==saved.track)chosen=draftSong;
 scene=sample;portrait=samplePortrait;paint();
 window.lobbyBackground?.setPreference(saved.lobbyScene);
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{
  el('saving').textContent='기기 저장이 차단되어 이번 실행에만 적용됩니다.';
  resumeStage();return;
 }
 close();
};
el('close').onclick=close;dialog.oncancel=e=>{e.preventDefault();close()};
el('open').onclick=open;el('open').hidden=false;
// Read the table without delaying setup or the engine, even if sound is off.
void loadCardFx();
window.battleMedia={start,stop,finish,open,silence,
 button:()=>{if(active)sound('pop',saved)},
 effect:(frame,rate=1)=>{
  if(!active)return;
  const cue=frameSound(frame);
  if(combatKinds.has(frame.kind))combatSound(cue,frameSound(frame,null),saved,rate);
  else {if(frame.kind==='destroy')stopCombat();sound(cue,saved);}
 },
 action:(events,definitions,afterReplay)=>{
  if(!active)return;
  const count=ownDrawCount(events),other=(events||[]).filter(e=>!(e.e==='draw'&&e.p===0));
  const cue=actionSound(other,definitions,afterReplay),fallback=actionSound(other,definitions,afterReplay,null);
  if(count)queueDrawSounds(count);
  if(cue!==fallback)combatSound(cue,fallback,saved);
  else {if(cue==='turnstart'||cue==='bell2'||cue==='de')stopCombat();sound(cue,saved);}
 }
};
