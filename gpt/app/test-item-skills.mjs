import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,act,hooks,legalActions,publicUnitDisplay} from '../../engine/game.js';
import {publicSkillNames,runEffects} from '../../engine/effects.js';
import {assertState} from '../../engine/test/state_audit.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),abilities=read('abilities');
const fresh=()=>{const S=newGame({cards:structuredClone(cards),effects,abilities,decks:[0,1].map(()=>Array(50).fill('L00001'))});S.attacker=0;S.players[0].soul={a:{암흑:99,대지:99},t:99};return S;};
for(const [id,attack,defense] of [
 ['I00003','방어무시','일반방어'],
 ['I01358','디바이드어택','기선제압'],
 ['I01381','일반공격','라이징좀비'],
 ['I01402','기술봉쇄','자이언트킬링'],
 ['I01548','화염공격','워터프리즈'],
 ['I01357','궁극의무기','일반방어'],
 ['I01409','기술봉쇄','서먼헌터'],
]){
 const S=fresh(),P=S.players[0],u=hooks(S).summon(P,'U00089',0,{});
 assert.equal(publicUnitDisplay(u,S).skills,null);
 P.hand[0]={id,k:S.uid++};
 const a=legalActions(S).find(a=>a.t==='item'&&a.h===0&&a.slot===0);
 assert.ok(a,id);
 const events=act(S,a,{captureReplay:true});
 assert.deepEqual(publicUnitDisplay(u,S).skills,{attack,defense},id);
 const snapshot=events.findLast(e=>e.board?.[0].field[0]?.view?.skills);
 assert.deepEqual(snapshot.board[0].field[0].view.skills,{attack,defense});
 assert.deepEqual(publicSkillNames(S,u),{attack,defense});
 u.sealed=true;assert.deepEqual(publicUnitDisplay(u,S).skills,{attack:'봉쇄',defense:'봉쇄'});delete u.sealed;
 hooks(S).equip(u,'I01358');assert.deepEqual(publicUnitDisplay(u,S).skills,{attack:'디바이드어택',defense:'기선제압'});
 // Simulate the result of item removal: the next display uses the live field, not cached item skills.
 P.grave.push(u.item);delete u.item;delete u.gsk;u.mods=u.mods.filter(m=>m.until!=='equip');
 assert.equal(publicUnitDisplay(u,S).skills,null);
 assertState(S);
}
console.log('single attack, single defense, dual skills, equip/replay, seal, replacement and removal: passed');
