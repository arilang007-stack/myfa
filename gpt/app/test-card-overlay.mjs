import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,hooks,stat,strike} from '../../engine/game.js';
import {giveStatus} from '../../engine/effects.js';
import {unitDisplay} from './card_display.js';
const read=n=>JSON.parse(fs.readFileSync(new URL('../../engine/data/'+n+'.json',import.meta.url)));
const S=newGame({cards:read('cards'),effects:read('effects'),abilities:read('abilities'),decks:[Array(30).fill('U00581'),Array(30).fill('U00581')],seed:4});
const H=hooks(S),P=S.players[0],u=H.summon(P,'U00581',0,{});
assert.ok(u?.kind==='U');
const initial=unitDisplay(u);
assert.deepEqual(initial.stats.map(x=>x.value),['ap','dp','hp'].map(k=>stat(u,k)));
assert.ok(initial.stats.every(x=>x.delta===0));
assert.equal(initial.kills,0);
// Fixture: apply stat mods and HP damage, exactly as stored by the engine.
u.mods.push({s:'ap',d:3,until:'turn'},{s:'dp',d:-1,until:'turn'});u.dmg=2;
giveStatus(S,H,u,'망각',3,null,null);
const view=unitDisplay(u);
assert.deepEqual(view.stats.map(x=>x.value),['ap','dp','hp'].map(k=>stat(u,k)));
assert.deepEqual(view.stats.map(x=>x.delta),[3,-1,-2]);
assert.deepEqual(view.stats.map(x=>x.tone),['up','down','down']);
assert.equal(view.hasUp,true);assert.equal(view.hasDown,true);
assert.ok(view.statuses.some(x=>x.name==='망각'&&x.left===2));
u.st[0].left=1;assert.equal(unitDisplay(u).statuses.find(x=>x.name==='망각').left,1);
u.st=[];u.mods=[];u.dmg=0;delete u.sealed;
assert.equal(unitDisplay(u).statuses.length,0);
assert.ok(unitDisplay(u).stats.every(x=>x.delta===0));
assert.equal(unitDisplay({kind:'M'}),null);
// The reported card has a restrictive AP symbol; both symbol and digit must be preserved.
const phoenix=H.summon(P,'U06613',1,{});
assert.equal(unitDisplay(phoenix).stats[0].symbol,'▼');
assert.equal(unitDisplay(phoenix).stats[0].value,4);
phoenix.flips=[1];assert.equal(unitDisplay(phoenix).stats[0].value,3);
// Screenshot card (A rank) has the DP symbol ▲ with zero, not a separate stat.
const split=H.summon(P,'U05062',2,{});
assert.deepEqual(unitDisplay(split).stats.map(x=>[x.symbol||'',x.value]),[['',2],['▲',0],['',5]]);
// The column geometry must not depend on the character count.
const css=fs.readFileSync(new URL('./style.css',import.meta.url),'utf8');
assert.match(css,/\.unit-values\{[^}]*width:13\.5%/);
assert.doesNotMatch(css,/\.unit-values(?:\[data-digits|:not\(\[data-digits)/);
assert.match(css,/\.unit-kill-marker\{[^}]*left:70%;bottom:2%/);
assert.match(css,/\.unit-kill-marker\{[^}]*font-size:clamp\(4px,5cqw,10px\)/);
assert.match(css,/\.unit-badge\{[^}]*font-size:clamp\(5px,6\.8cqw,14px\)/);
// One actual engine kill, not a UI-maintained counter.
const target=H.summon(S.players[1],'U00581',0,{});
u.mods.push({s:'ap',d:100,until:'turn'});
strike(S,P,u,S.players[1],target,'attack');
assert.equal(unitDisplay(u).kills,1);
assert.equal(unitDisplay(phoenix).kills,0);
console.log('PASS:  actual engine stats, up/down colours, effect removal, status duration, no magic overlay');
