import assert from 'node:assert/strict';
import fs from 'node:fs';
import {LOBBIES,approvedLobbyIds,resolveLobby,lobbyPoster,lobbyVideo} from './lobby-scenes.js';
assert.equal(LOBBIES.length,22);
assert.equal(approvedLobbyIds.length,17);
assert.equal(new Set(LOBBIES.map(x=>x.id)).size,22);
for(const t of LOBBIES){
 assert.ok(t.label);
 assert.ok(fs.statSync(new URL(lobbyPoster(t),import.meta.url)).size>0,t.id);
 assert.equal(resolveLobby(t.id,()=>0,'random'),t.id);
 if(approvedLobbyIds.includes(t.id))assert.ok(fs.statSync(new URL(lobbyVideo(t),import.meta.url)).size>0,t.id);
 else assert.equal(lobbyVideo(t),'');
 assert.notEqual(resolveLobby('random',()=>0,t.id),t.id);
}
const s=fs.readFileSync(new URL('lobby.js',import.meta.url),'utf8');
assert.match(s,/effects\.select\(t\.live\?null:t\)/);
assert.match(s,/v\.muted=true;v\.defaultMuted=true;v\.loop=true;v\.playsInline=true/);
assert.match(s,/!setup\.hidden&&!document\.hidden&&!motion\.matches/);
console.log('PASS: 22 lobby scenes, exact 17 approved live files, 5 old scenes, fixed/random behavior, loop and pause guards');
