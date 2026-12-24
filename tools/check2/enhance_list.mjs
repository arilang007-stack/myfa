// 강화 유닛(1~6차) 목록을 카드 글과 엔진 기준으로 뽑아 data/강화분류.csv로 저장. node tools/check2/enhance_list.mjs
import fs from 'fs'; import * as C from './core.mjs'; import { txt } from './observe_unit.mjs';
const S = C.scene({}); const E4 = /^U(0216[6-9]|0217[0-2]|0370[3-9]|05702|066(2[89]|3[0-4]))$/;
const L = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }, odd = [];
for (const id in C.cards) { if (id[0] !== 'U' || !C.DB[id]) continue; const t = txt(id).replace(/\s/g, ''), tamer = C.cards[id].n === '소울테이머', E = S.effects[id] || [];
  if (E.some(r => r[0] === 'on_discard' && r[3] === 'generate_soul' && /1차/.test(t) && !/1차강화능력보유/.test(t))) L[1].push(id); else if (!tamer && /1차강화(유닛특징|능력을가|와4차)/.test(t)) L[1].push(id);
  if (E.some(r => /turn_start|on_soul_cost/.test(r[0]) && r[3] === 'generate_soul' && (/^2차/.test(r[1]) || r[4] === '자신 속성 유소울=+1;무소울=+1'))) L[2].push(id); else if (!tamer && /2차강화(유닛특징|능력을가|특징)/.test(t)) L[2].push(id);
  if (/3차강화|만능능력유닛/.test(t) && !tamer) L[3].push(id); else if (!tamer && /3차강화(카드는|능력을가|유닛특징)|만능능력유닛/.test(t)) odd.push('3차 ' + id);
  if (E4.test(id)) L[4].push(id); else if (!tamer && /4차강화(카드에|능력을가)/.test(t)) odd.push('4차 ' + id);
  if (!tamer && /5차강화(유닛특징|능력|카드)/.test(t)) L[5].push(id); if (/6차강화/.test(t)) L[6].push(id); }
fs.writeFileSync(new URL('../../data/강화분류.csv', import.meta.url), '강화,카드ID,이름,랭크,속성\n' + Object.entries(L).flatMap(([n, a]) => a.map(i => `${n}차,${i},${C.cards[i].n},${C.cards[i].rk || ''},${C.cards[i].at}`)).join('\n') + '\n');
console.log(Object.entries(L).map(([n, a]) => n + '차 ' + a.length).join(', '), '| 글에는 있는데 분류 안 됨', odd.length, odd.slice(0, 30).join(' '));
