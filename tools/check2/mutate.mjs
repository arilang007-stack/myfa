// 검사 도구 자체 시험: 카드 효과 줄을 일부러 하나씩 망가뜨리고 검사가 알아채는지 셈.
// 못 알아챈 것은 무작위 판 60개를 돌려, 게임 결과가 정말 달라지는 것(진짜 놓침)과 아무 영향 없는 줄(설명용·중복)을 나눔
import fs from 'fs'; import * as C from './core.mjs'; import { check } from './check.mjs';
const ids = JSON.parse(fs.readFileSync(process.argv[2])), res = {}, miss = [], key = r => JSON.stringify([r.bad, r.small]);
const all = Object.keys(C.DB), U = all.filter(i => i[0] === 'U'), M = all.filter(i => i[0] === 'M'), I = all.filter(i => i[0] === 'I');
function play(id, sd) { let s = sd * 7919 + 13; const rnd = n => (s = (s * 48271) % 2147483647) % n, pick = a => a[rnd(a.length)], T = C.text(id), x = C.cards[id];
  const near = U.filter(i => { const c = C.cards[i]; return (c.n.length > 1 && T.includes(c.n)) || (x.race !== '없음' && c.race === x.race) || (x.aff !== '없음' && c.aff === x.aff); }), un = () => (near.length && rnd(2) ? pick(near) : pick(U)), t = id[0];
  const f = Array.from({ length: 1 + rnd(4) }, un); if (t === 'U') f[rnd(f.length)] = id; const S = C.scene({ seed: sd, atk: rnd(2), turn: 2 + rnd(8), coin: 0.5, back: [Array(1 + rnd(9)).fill('ZL' + pick(['불', '물', '대지', '숲', '빛', '암흑', '금속'])).map(v => (rnd(3) ? v : 'ZL물')), Array(1 + rnd(9)).fill('ZL불')], hand: [Array.from({ length: rnd(6) }, () => pick([un(), pick(I), pick(M)])), Array.from({ length: rnd(6) }, () => pick([un(), pick(I), pick(M)]))], grave: [[un(), un(), pick(M)], [un()]], F: [f, Array.from({ length: 1 + rnd(4) }, un)] });
  if (t === 'I') C.equip(S, 0, id, 0); if (t === 'E') C.enchant(S, 0, id); if (t === 'U') { const sl = S.players[0].field.findIndex(u => u?.card.id === id), P = S.players[0], ph = S.phase; S.phase = S.attacker === 0 ? 'atk' : 'def'; for (let k = 0; k < 2; k++) try { C.act(S, { t: 'shadow', slot: sl, k }); } catch {} S.phase = ph; if (rnd(3) === 0 && P.field[sl] && !P.field[sl].item) C.equip(S, 0, pick(I), sl); }
  const out = [C.snap(S)]; for (let i = 0; i < 4 && S.phase !== 'over'; i++) { C.turn(S); out.push(S.endB, C.snap(S)); } return JSON.stringify(out); }
const plays = id => Array.from({ length: 60 }, (_, i) => { try { return play(id, i + 1); } catch (e) { return 'E' + e.message; } });
for (const id of ids) { const rows = C.effects[id] || []; if (!rows.length) continue; const k0 = key(check(id)); let p0;
  rows.forEach((r, i) => { const L = [['줄 삭제', rows.filter((_, j) => j !== i)]];
    if (/\d/.test(r[4])) L.push(['숫자 틀림', rows.map((q, j) => (j === i ? q.with(4, q[4].replace(/(\d+)(?!.*\d)/, n => String(+n + 1))) : q))]);
    if (r[1] && !r[8]) L.push(['조건 빠짐', rows.map((q, j) => (j === i ? q.with(1, '') : q))]);
    for (const [n, v] of L) { C.effects[id] = v; let k; try { k = key(check(id)); } catch { k = 'x'; } const c = (res[n] ||= { 잡음: 0, 놓침: 0, 영향없는줄: 0 });
      if (k !== k0) c.잡음++; else { C.effects[id] = rows; p0 ||= plays(id); C.effects[id] = v; const p1 = plays(id); if (p1.some((q, j) => q !== p0[j])) { c.놓침++; miss.push([n, C.DB[id].이름, id, r.slice(0, 5).join('|')]); } else c.영향없는줄++; }
      C.effects[id] = rows; } }); }
console.log(JSON.stringify(res)); for (const m of miss) console.log(m.join(' ; ').slice(0, 220));
