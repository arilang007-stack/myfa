// Lobby assets and user-approved final scenes. Existing static scenes remain selectable.
const palettes={
 earth:['#e6bd76','#a58a60','#c4a169'], metal:['#bdcedf','#8296ab','#9faebf'],
 dark:['#baabea','#8174a4','#9e88c9'], fire:['#f3b072','#ac785c','#d69565'],
 water:['#91dffa','#6299af','#75b9cf'], forest:['#a7dc97','#729c72','#84b982'],
 light:['#f8e1a3','#ad9865','#d0b985'], neutral:['#d1c9b1','#928975','#b3a992'],
 storm:['#b4bcff','#777db5','#969fdd'], ice:['#b1e7f9','#80a8bd','#8bc5db']
};
const kinds=['earth','metal','dark','fire','water','forest','light','neutral','storm','ice'];
const names={
 'storm-wild':'부유섬 · 오로라 번개','fire-wild':'화산 · 불속성 소울','forest-wild':'수호수의 호수','water-wild':'심해 산호초',
 'ice-wild':'빙하동굴','earth-wild':'붉은 사막의 오아시스','metal-wild':'왕실 대장간','dark-wild':'망자의 제단','light-wild':'천공의 천체 관측소',
 'neutral-wild':'노을빛 유적 초원','neutral-realm':'황금 수정의 공중 신전','water-realm':'심해의 수정 궁전','fire-realm':'화산의 불꽃 성채',
 'forest-realm':'수호수의 폭포 정원','storm-realm':'천둥의 첨탑','ice-realm':'오로라의 수정 왕국','earth-realm':'황금 사막의 부족 왕국',
 'metal-realm':'금속 왕국','dark-realm':'암흑 왕국','light-realm':'빛 왕국'
};
export const approvedLobbyIds=Object.freeze(Object.keys(names).slice(0,17));
const approved=new Set(approvedLobbyIds);
export const validLobbyPreference=id=>id==='random'||LOBBIES.some(x=>x.id===id);
export const lobbyPoster=t=>t.live?'media/lobby-live/'+t.id+'.webp':'media/lobby-'+t.id+'.webp';
export const lobbyVideo=t=>t.live?'media/lobby-live/'+t.id+'.mp4':'';
const realmFocus=[[.30,.56],[.28,.61],[.26,.40],[.24,.63],[.26,.38],[.30,.35],[.26,.25],[.24,.48],[.23,.31],[.26,.40]];
const wildFocus=[[.25,.58],[.37,.52],[.31,.40],[.28,.65],[.24,.32],[.28,.45],[.26,.31],[.24,.52],[.28,.23],[.27,.25]];
export const LOBBIES=Object.freeze([
 {id:'a',label:'기존 로비 A'},{id:'c',label:'기존 로비 C'},
 ...['realm','wild'].flatMap(variant=>kinds.map((kind,i)=>({
  id:kind+'-'+variant,label:names[kind+'-'+variant],live:approved.has(kind+'-'+variant),kind,variant,focus:(variant==='realm'?realmFocus:wildFocus)[i],palette:palettes[kind]
 })))
]);
export function pickLobby(random=Math.random,previous){
 const choices=LOBBIES.filter(t=>t.id!==previous);
 return choices[Math.min(choices.length-1,Math.max(0,Math.floor(random()*choices.length)))].id;
}

export function resolveLobby(preference,random=Math.random,previous){return validLobbyPreference(preference)&&preference!=='random'?preference:pickLobby(random,previous);}
