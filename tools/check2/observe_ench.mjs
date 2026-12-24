// 인첸트 관찰표: 인첸트 칸에 조건이 맞는 유닛 / 안 맞는 유닛 / 마법 / 빈칸을 놓고, 인첸트가 바꾼 것만 적음. '우' = 인첸트가 깔린 필드 주인(카드 글의 '아군'), '적' = 그 상대.
// node tools/check2/observe_ench.mjs <목록.json | 번호,번호>
import fs from 'fs';
import * as C from './core.mjs';
import { terms, show, fullS } from './observe.mjs';
export const STATS = [...new Set(Object.values(C.effects).flat().filter(r => r[3] === 'apply_status').map(r => String(r[4]).match(/(?:status=)?([가-힣]{1,10})/)?.[1]).filter(v => v && !/상태|적에게|무한|슬롯|레벨별/.test(v)))].sort((a, b) => b.length - a.length);
const hx = c => { if (!c) return ''; const o = [], q = cards[c.id]; for (const [k, l] of [['lvOv', 'L'], ['costOv', '비용'], ['hup', '유지비'], ['hst', '상태'], ['hsym', '기호'], ['hset', '=' ], ['hadd', '+'], ['hcoin', '코인'], ['keepOv', '유지턴'], ['raceOv', '종족'], ['atOv', '속성'], ['nameOv', '이름'], ['tmOv', '시점'], ['lpOv', 'LP'], ['hkills', '킬'], ['prodOv', '생산'], ['gear', '장착']]) if (c[k] !== undefined && c[k] !== null) o.push(l + (typeof c[k] === 'object' ? JSON.stringify(c[k]).replace(/["{}\[\]]/g, '').slice(0, 60) : c[k])); void q; return o.length ? ' ' + o.join(' ') : ''; };
const { cards, DB, scene, dummy } = C, AT = ['불', '물', '대지', '숲', '빛', '암흑', '금속'];
const D = {}, d = o => (D[JSON.stringify(o)] ||= dummy(o));
const ENDS = new Set(['enchant', 'enchantIdle', 'coin', 'magic', 'direct', 'phase', 'enchantEnd']);
const nm = v => C.byName(v)[0], T5 = (v, n) => Array(n).fill(v);
// 조건이 까다로워 공통 판으로는 발동하지 않는 카드의 맞춤 판: [이름, 슬롯 카드, {hand, foe, back, grave, mates, turn}]
const SPECIAL = {
  E00037: q => [['금속마법L3 유소울1', q.M('금속', 3), { foe: [d({ n: '유1', st: '6 / 2 / 12', cost: { a: { 불: 1 }, t: 3 } }), q.U()] }]],
  E00041: q => [['핸드빛 이름수4', q.M('빛', 3), { mates: [], hand: [[d({ n: '빛나유닛', at: '빛' }), d({ n: '짧음', at: '빛' })], []] }]],
  E00050: q => [['적핸드 마법만4', q.good, { hand: [[], T5(q.M('불', 2), 4)] }]],
  E00098: q => [['숲3장', d({ n: '숲유', at: '숲', lv: 4, dp: 10 }), { mates: [d({ n: '숲나', at: '숲', lv: 5 }), d({ n: '숲다', at: '숲', lv: 2 })] }]],
  E00103: q => [['L1 유닛', q.U({ lv: 1 }), { more: 1 }]],
  E00130: q => [['마법L5 적핸드2', q.M('불', 5), { hand: [[], [q.good, q.good]] }]],
  E00135: q => [['턴42 · 4/2/14', q.U({ st: '4 / 2 / 14' }), { turn: 42 }], ['턴42 · 2/4/4', q.U({ st: '2 / 4 / 4' }), { turn: 42 }]],
  E00137: q => [['적소각 지형3', q.good, { grave: [['ZL불'], ['ZL불', 'ZL물', 'ZL불', q.good]] }]],
  E00140: q => [['유소울2 = 둘째 지형', q.good, { back: [['ZL불', d3(), 'ZL물'], []] }], ['유소울2(마법)', q.M('불', 3), { back: [[d3(), d3(), 'ZL물'], []] }]],
  E00142: q => [['유소울1 지형', d({ n: '유일', cost: { a: { 불: 1 }, t: 4 }, up: 3 }), { back: [['ZL불', d3()], ['ZL불']] }]],
  E00154: q => [['핸드 다른 공방체', q.good, { hand: [[d({ n: '핸유', race: '사람', st: '7 / 3 / 11', aff: '모임' })], []] }]],
  E00156: q => [['적 야수', q.good, { foe: [d({ n: '야', eq: ['야수'], sk: '흡혈공격' }), q.good], hand: [[], [d({ n: '야', eq: ['야수'], sk: '흡혈공격' })]] }]],
  E00160: q => [['적상태', q.good, { foe: [{ id: q.X({ lv: 2 }), st2: ['중급강화', '하급행운'] }, { id: q.X({ lv: 6 }), st2: ['클랜'] }, { id: q.X({ lv: 3 }), st2: ['훈련', '데스'] }] }]],
  E00217: q => [['유3무1', d({ n: '유삼', cost: { a: { 불: 3 }, t: 4 } })]],
  E00220: q => [['버그 L3', d({ n: '벌레', race: '버그', lv: 3 }), { mates: [] }]],
  E00222: q => [['핸드지형', q.M('불', 3), { hand: [['ZL불', q.good, 'ZL물'], []] }], ['핸드지형 홀수이름', d({ t: 'M', n: '홀수법', tm: '공방', lv: 3, at: '불', race: '없음', aff: '없음', cost: { a: {}, t: 3 } }), { hand: [['ZL불', q.good, 'ZL물'], []] }]],
  E00324: q => [['적꽃밭4', q.good, { back: [[], [...T5(nm('꽃밭'), 4), 'ZL불']] }], ['적꽃밭1 실패', q.good, { back: [[], ['ZL불', nm('꽃밭')]] }]],
  E00325: q => [['적 같은레벨', d({ n: '쇠', at: '금속', lv: 3, st: '3 / 0 / 4' }), { foe: [q.X({ lv: 3 }), q.X({ lv: 4 }), q.X({ k: 'ㅁ', lv: 3 })] }]],
  E00357: q => [['이름6자', d({ n: '여섯글자유닛' }), { en: nm('세알강의실') }]],
  E00348: q => [['DP코인2', d({ n: '디코', coin: '0 / +C2 / 0' }), { en: nm('진군의길') }]],
  E00354: q => [['금속', d({ n: '쇠', at: '금속' }), { en: nm('샤른토의상징') }]], E00355: q => [['대지', d({ n: '흙', at: '대지' }), { en: nm('게르') }]],
  E00429: q => [['마법', q.M('불', 3)]],
  E00452: q => [['강철화', d({ n: '강', sk: '강철화', coin: '+C3 / 0 / 0' }), { mates: [] }]],
  E00466: q => [['적C·B랭크', q.good, { foe: [d({ n: '씨', rk: 'C' }), d({ n: '비', rk: 'B' })] }], ['마법', q.M('불', 2), { foe: [d({ n: '씨', rk: 'C' }), d({ n: '비', rk: 'B' })] }]],
  E00563: q => [['SP/보석 13장', d({ n: '브', aff: '브로커' }), { grave: [T5(d({ t: 'S', n: '에스피', at: '무' }), 13), []] }]],
  E00573: q => [['AP0 물', d({ n: '물', at: '물', st: '0 / 1 / 3' })]],
  E00582: q => [['무료등급', nm('고블린')], ['무료2', nm('좀비')]],
  E00589: q => [['솔생성', d({ n: '솔', sk: '솔생성' }), { foe: [d({ n: '흡', sk: '흡혈공격' }), q.X(), d({ n: '흡', sk: '흡혈공격' })] }]],
  E00592: q => [['L2 템L2', { id: q.U({ lv: 2 }), item: d({ t: 'I', n: '이템', lv: 2, at: '불', eq: ['만능'], cost: { a: {}, t: 2 } }) }]],
  E00626: q => [['노화', d({ n: '노', sk: '노화공격' })], ['약화', d({ n: '약', sk: '약화공격' })]], E00450: q => [['치명', d({ n: '치', sk: '치명공격' })]], E00445: q => [['화염', d({ n: '화', sk: '화염공격' })]],
  E00575: q => [['재생', d({ n: '재', sk: '재생능력' })], ['강한재생', d({ n: '강', sk: '강한재생능력' })]],
  E00632: q => [['꽃밭3', q.good, { back: [[...T5(nm('꽃밭'), 3), 'ZL불'], []] }]],
  E00634: q => [['돌진', d({ n: '돌', sk: '돌진공격', st: '3 / 4 / 6' })]],
  E00648: q => [['최저 1', q.U({ lv: 1 }), { mates: [q.X({ lv: 5 }), q.X({ lv: 4 })] }], ['중간', q.U({ lv: 4 }), { mates: [q.X({ lv: 5 }), q.X({ lv: 1 })] }]],
  E00670: q => [['HP55', q.U({ st: '3 / 0 / 55' })]], E00680: q => [['야수', d({ n: '야', eq: ['야수'] }), { foe: [nm('다크배트')] }]],
  E00684: q => [['핸드사모', d({ n: '촉', aff: '촉나라' }), { hand: [[nm('사모')], []] }]],
  E00707: q => [['파이 짝', d({ n: '파', race: '파이레이트', aff: '파이레이트' })], ['파이 홀', d({ n: '파', race: '파이레이트', aff: '파이레이트' }), { hand: [[], [q.good]] }]],
  E00725: q => [['1번보다 높음', q.U({ lv: 6 }), { mates: [q.X({ lv: 2 })] }], ['1번 마법', q.good, { mates: [q.M('불', 2)] }]],
  E00731: q => [['흡혈템', { id: q.good, item: C.byName('뱀파이어망토')[0] || nm('흡혈의검') }]],
  E00772: q => [['불·파이어볼', d({ n: '불', at: '불' }), { grave: [T5(nm('파이어볼'), 2), []], en: nm('인퍼노게이트') }]],
  E00567: q => [['적 마법학교', q.good, { foe: [d({ n: '학1', aff: '마법학교' }), d({ n: '학2', aff: '마법학교' })] }]],
  E00435: q => [['숲 커먼', Object.keys(cards).find(k => k[0] === 'U' && cards[k].at === '숲' && cards[k].lv === 4 && +DB[k]?.레어도 === 0), { mates: [] }], ['숲 유니크급', Object.keys(cards).find(k => k[0] === 'U' && cards[k].at === '숲' && +DB[k]?.레어도 >= 4 && cards[k].lv < 5), { mates: [] }]],
  E00142: q => [['유소울1 지형', d({ n: '유일', cost: { a: { 불: 1 }, t: 6 }, up: 5 }), { back: [['ZL불', d3()], ['ZL불']] }]],
  E00388: q => [['암흑 일반', d({ n: '암', at: '암흑' })], ['암흑 기술', d({ n: '암', at: '암흑', sk: '방어무시' })]],
  E00429: q => [['마법 적핸드6', q.M('불', 3), { mates: [q.good], hand: [[], T5(q.M('불', 2), 6)] }], ['유닛', q.good, { mates: [q.good], hand: [[], T5(q.M('불', 2), 6)] }]],
  E00563: q => [['SP/보석 13장', d({ n: '브', aff: '브로커' }), { grave: [[...T5(nm('일만sp'), 6), ...T5(nm('일천sp'), 3), ...T5(nm('루비'), 4)], []] }]],
  E00680: q => [['야수', d({ n: '야', eq: ['야수'] }), { foe: ['U00025', q.X()] }]], E00707: q => [['파이 짝', d({ n: '파', aff: '파이레트' }), { hand: [[], [q.good, q.good]] }], ['파이 홀', d({ n: '파', aff: '파이레트' }), { hand: [[], [q.good]] }]],
  E00731: q => [['흡혈템', { id: q.good, item: 'I00011' }]], E00340: q => [['적 같은 L3', q.U({ lv: 3 }), { foe: [q.X({ lv: 3 }), q.U({ lv: 3 }), q.U({ k: 'ㅁ', lv: 3 })] }]],
  E00406: q => [['최고L7', q.U({ lv: 7 }), { foe: [q.U({ lv: 2 }), q.X({ lv: 1 }), q.X({ lv: 4 })] }]],
  E00268: q => [['핸드 숲지형', q.M('숲', 3), { hand: [['ZL불', 'ZL숲', 'ZL숲'], []] }]], E00271: q => [['사막4', d({ n: '흙', at: '대지', cost: { a: { 대지: 3 }, t: 3 } }), { back: [T5(nm('불타는사막'), 4), []] }]],
  E00305: q => [['무1지형', q.good, { back: [['ZL불', dN(1), dN(2)], []] }]], E00308: q => [['핸드 무2', q.good, { hand: [['ZL불', dN(2)], []] }]], E00408: q => [['무1지형', d({ n: '엘', race: '엘프' }), { back: [[dN(2), dN(1)], []] }]],
  E00331: q => [['무2지형', q.M('불', 2), { back: [[], ['ZL불', dN(2)]] }]], E00570: q => [['묘지', d({ n: '암', at: '암흑' }), { back: [['ZL불', nm('해골묘지'), nm('묘지')], []] }]],
  E00575: q => [['강한재생', d({ n: '강', sk: '강한재생' })], ['재생', d({ n: '재', sk: '재생능력' })]], E00638: q => [['적L3', d({ n: '프', aff: '프리스트', lv: 3 }), { foe: [q.X({ lv: 4 }), q.X({ lv: 3 }), q.X({ k: 'ㅁ', lv: 3 })] }]],
  E00639: q => [['끝 같은레벨', q.U({ lv: 3 }), { last: 1, mates: [q.X({ lv: 3 }), q.X({ lv: 4 }), q.X({ k: 'ㅂ', lv: 3 })] }]], E00659: q => [['능력다름', q.good, { foe: [d({ n: '야', eq: ['야수'] })] }]],
  E00705: q => [['이미링크', d({ n: '링', sk: '스피릿링크' })]], E00710: q => [['이미장거리', d({ n: '장', sk: '장거리공격' })]], E00717: q => [['비슐로', d({ n: '비', aff: '비슐로' })]],
  E00815: q => [['마르힐라', d({ n: '마', aff: '마르힐라' })], ['잔해', d({ n: '마', aff: '마르힐라' }), { hand: [[], [nm('연금술의잔해')]] }]], E00816: q => [['무속성·유소울핸드', d({ n: '무', at: '없음', cost: { a: {}, t: 2 } }), { hand: [['ZL불', q.good, q.good, q.good], []] }], ['무속성·핸드없음', d({ n: '무', at: '없음', cost: { a: {}, t: 2 } }), { hand: [[], []] }]],
  E00785: q => [['무속성', d({ n: '무', at: '없음' })]], E00784: q => [['코인1', d({ n: '흙', at: '대지', coin: '+2C1 / 0 / 0' })], ['코인4', d({ n: '흙', at: '대지', coin: '+C4 / 0 / 0' })], ['코인3', d({ n: '흙', at: '대지', coin: '+C3 / 0 / 0' })]],
  E00788: q => [['산불', nm('산불')]], E00792: q => [['비스트아이', q.M('불', 3), { en: nm('비스트아이') }]], E00794: q => [['다크1', q.good, { foe: [d({ n: '다', aff: '다크로어' })] }], ['다크2', q.good, { foe: T5(d({ n: '다', aff: '다크로어' }), 2) }], ['다크3', q.good, { foe: T5(d({ n: '다', aff: '다크로어' }), 3) }]],
  E00745: q => [['암흑핸드', q.good, { hand: [[d({ n: '암', at: '암흑' })], []] }], ['마지막', q.good, { last: 1, mates: [] }]], E00746: q => [['불마법핸드', q.good, { hand: [[q.M('불', 2)], []] }], ['마지막', q.good, { last: 1, mates: [] }]],
  E00750: q => [['대지핸드', q.good, { hand: [[d({ n: '흙', at: '대지' })], []] }], ['마지막', q.good, { last: 1, mates: [] }]], E00751: q => [['빛마법핸드', q.good, { hand: [[q.M('빛', 2)], []] }], ['마지막', q.good, { last: 1, mates: [] }]],
  E00747: q => [['마지막', q.good, { last: 1, mates: [] }]], E00748: q => [['마지막', q.good, { last: 1, mates: [] }]], E00749: q => [['마지막', q.good, { last: 1, mates: [] }]],
  E00761: q => [['이미탈렌', { id: d({ n: '다', aff: '다크로어' }), item: nm('탈렌티움') }, { mates: [] }]], E00762: q => [['이미탈렌', { id: d({ n: '다', aff: '연합국' }), item: nm('탈렌티움') }, { mates: [] }]], E00763: q => [['이미탈렌', { id: d({ n: '다', aff: '크룩스교국' }), item: nm('탈렌티움') }, { mates: [] }]],
  E00757: q => [['철새', nm('스패로우'), { mates: [] }]], E00760: q => [['금고지기', nm('금고지기'), {}], ['성주의아들', nm('성주의아들'), {}]], E00759: q => [['마지막', d({ n: '프', aff: '프리스트' }), { last: 1, mates: [d({ n: '둘', aff: '프리스트' })] }]],
  E00783: q => [['요새', q.good, { back: [['ZL불', ...Object.keys(cards).filter(k => cards[k].t === 'L' && /요새/.test(cards[k].n)).slice(0, 2), 'ZL물'], []] }]], E00773: q => [['알파있음', q.U({ up: 3 }), { foe: [q.X()], en2: nm('알파오션') }]],
  E00802: q => [['지형10', q.good, { back: [T5('ZL불', 10), []] }]], E00803: q => [['지형10', q.good, { back: [T5('ZL불', 10), []] }]], E00807: q => [['지형10', q.good, { back: [T5('ZL불', 10), []] }]],
  E00817: q => [['마지막 신전2', q.good, { last: 1, back: [T5(nm('고대지하신전'), 2), []] }]], E00109: q => [], E00555: q => [['L4 핸드L1', d({ n: '네', aff: '네크로멘서', lv: 4 }), { mates: [], hand: [[d({ n: '네1', aff: '네크로멘서', lv: 3 }), d({ n: '네2', aff: '네크로멘서', lv: 2 }), d({ n: '네3', aff: '네크로멘서', lv: 1 })], []] }]],
  E00601: q => [['템 오나라', { id: d({ n: '오', aff: '오나라', st: '3 / 0 / 5' }), item: Object.keys(cards).find(k => k[0] === 'I' && cards[k].aff === '오나라') }]],
};
const dN = n => { const k = 'ZKN' + n; if (!cards[k]) { cards[k] = { n: '무' + n + '땅', t: 'L', at: '불', race: '없음', lp: 1, prod: { a: { 불: 1 }, t: 1 + n } }; C.effects[k] = []; } return k; };
const d3 = () => { if (!cards.ZKK) { cards.ZKK = { n: '굵은흙', t: 'L', at: '불', race: '없음', lp: 1, prod: { a: { 불: 1 }, t: 3 } }; C.effects.ZKK = []; } return 'ZKK'; };
export function observeE(id) {
  const m = terms(id), x = cards[id], s0 = x.slot, t = m.t, n = L => L.length || 1, def = x.tm === '방어', own = AT.includes(x.at) ? x.at : '불';
  for (const [k, v] of [['위', '위나라'], ['촉', '촉나라'], ['오', '오나라'], ['일루전', '일루젼']]) if (new RegExp(`(?:^|[^가-힣]|유닛이|슬롯)${k}(?:소속|종족)`).test(t)) (k === '일루전' ? m.race : m.aff).push(v);
  if (m.sk.length > 1) m.sk = m.sk.filter(v => v !== '일반공격' && !m.sk.some(w => w !== v && w.replace(/기술$/, '') === v && false)); m.sk = m.sk.map(v => v.replace(/기술$/, '')); { const q = t.match(/슬롯[^.]*?(보유|기술이|유닛이면)/); if (q) m.sk.sort((a, b) => (t.indexOf(a) - t.indexOf(b))); }
  if (!m.eq.length) m.eq = ['야수', '장비'].filter(v => t.includes(v)); if (!m.eq.length && /마법능력/.test(t)) m.eq = ['마법'];
  const lvN = [...t.matchAll(/(\d+)레벨/g)].map(v => +v[1]).concat([...t.matchAll(/레벨(?:이|은)?(\d+)/g)].map(v => +v[1])).filter(v => v < 10), sts = STATS.filter(v => t.includes(v + '상태'));
  const U = (o = {}) => d({ n: '맞' + (o.k || 'ㄱ'), race: m.race[(o.i || 0) % n(m.race)] || '사람', aff: m.aff[(o.i || 0) % n(m.aff)] || '모임', at: m.at[(o.i || 0) % n(m.at)] || own, eq: m.eq.length ? m.eq : ['장비'], sk: o.sk2 ? '흡혈공격' : /일반공격/.test(t) && !m.sk.some(v => v !== '일반공격') ? '일반공격' : m.sk[0] || '일반공격', st: o.st || '3 / 2 / 7', lv: o.lv ?? 3, coin: '+C2 / 0 / +C1', cost: { a: o.dual ? { 불: 1, 물: 1 } : { [m.at[0] || own]: 2 }, t: (o.lv ?? 3) + 1 }, up: o.up ?? 2,  rk: o.rk || '' });
  const X = (o = {}) => d({ n: '딴' + (o.k || 'ㄱ'), race: '딴종족', aff: '딴소속', at: o.at || (own === '금속' ? '숲' : '금속'), eq: m.eq.includes('장비') ? ['야수'] : ['장비'], sk: /일반공격/.test(t) ? '시험기술' : '일반공격', st: o.st || '4 / 1 / 8', lv: o.lv ?? 4, coin: '+C1 / 0 / 0', cost: { a: {}, t: o.lv ?? 4 }, up: 1, rk: '' });
  const M = (at, lv, r) => d({ t: 'M', n: '마법' + at + lv, tm: '공방', lv, at, race: r || '없음', aff: '없음', cost: { a: { [at]: 1 }, t: lv }, up: 1 });
  const nid = m.names.map(v => C.byName(v)[0]).filter(Boolean), land = nid.filter(v => cards[v].t === 'L'), etc = nid.filter(v => cards[v].t !== 'L'), nu = nid.filter(v => cards[v].t === 'U'), ne = nid.filter(v => cards[v].t === 'E'), ni = nid.filter(v => cards[v].t === 'I');
  const it = d({ t: 'I', n: '시험템', lv: 2, at: own, eq: ['만능'], cost: { a: {}, t: 2 } });
  const put = (c, rest) => { const F = []; let q = rest.slice(); for (let i = 0; i < Math.max(s0 + 1, 4); i++) F.push(i === s0 ? c : q.shift() ?? null); return F; };
  const foe = [{ id: X({ k: 'ㅈ', st: '3 / 2 / 9', lv: 2 }), item: it }, U({ k: 'ㅊ', i: 1, st: '4 / 1 / 8', lv: 5 }), M('불', 3), X({ k: 'ㅋ', st: '2 / 3 / 10', lv: 6, at: own })];
  const mates = [X({ k: 'ㄴ', lv: 5 }), U({ k: 'ㄷ', i: 1, lv: 1, st: '2 / 1 / 5' }), M('물', 2)];
  const good = U(), P = [];
  P.push(['맞는유닛', put(good, mates)], ['딴유닛', put(X(), mates)]);
  if (/카드|마법/.test(t)) P.push(['마법맞', put(M(m.at[0] || own, 3, m.race[0]), mates)], ['마법딴', put(M(own === '숲' ? '빛' : '숲', 5), mates)]);
  for (const l of [...new Set(lvN.flatMap(v => [v - 1, v, v + 1]))].filter(v => v > 0 && v !== 3)) P.push([`L${l}`, put(U({ lv: l }), mates)], ...(/마법/.test(t) ? [[`마법L${l}`, put(M(m.at[0] || own, l), mates)]] : []));
  if (/장착|아이템/.test(t)) P.push(['템장착', put({ id: good, item: it }, mates)]);
  for (const st of sts.slice(0, 2)) P.push([`${st}상태`, put({ id: good, st }, mates)]);
  if (/랭크|A\/|B급|C급/.test(t)) for (const r of ['S', 'A', 'B', 'C', 'N']) P.push([`${r}랭크`, put(U({ rk: r }), mates)]);
  if (/공방체|AP|DP|HP/.test(t) && /이상|이하|크|높|낮|작/.test(t)) P.push(['큰유닛', put(U({ st: '9 / 6 / 20' }), mates)], ['작은유닛', put(U({ st: '1 / 0 / 2' }), mates)]);
  if ((ne.length || /인첸트|인챈트/.test(t)) && /[1-5]번슬롯/.test(t)) P.push(['인첸트조건', put(good, mates), { en: ne[0] || 'own' }], ['인첸트조건·마법', put(M(m.at[0] || own, 3), mates), { en: ne[0] || 'own' }], ['인첸트조건·딴', put(X(), mates), { en: ne[0] || 'own' }]);
  if (/듀얼/.test(t)) P.push(['듀얼유닛', put(U({ dual: 1 }), mates)], ['듀얼템', put({ id: good, item: d({ t: 'I', n: '듀얼템', lv: 2, at: '불', eq: ['만능'], cost: { a: { 불: 1, 물: 1 }, t: 2 } }) }, mates)]);
  if (/상태/.test(t) && !sts.length || /상태를?모두/.test(t)) P.push(['상태둘', put({ id: good, st2: ['중급강화', '하급행운'] }, mates)]);
  if (/기호/.test(t)) P.push(['기호유닛', put(U({ st: '▲5 / ★2 / ▼7' }), mates)]);
  if (/킬|릴수/.test(t)) P.push(['킬0', put(good, mates), { k0: 1 }]);
  if (/유지비|무소울/.test(t)) P.push(['유지비0', put(U({ up: 0 }), mates)], ['유지비5', put(U({ up: 5, lv: 7 }), mates)]);
  if (ni.length) P.push(['글템장착', put({ id: good, item: ni[0] }, mates)], ['핸드글템', put(good, mates), { hi: ni[0] }]);
  if (/특수(?:능력|기술)/.test(t)) P.push(['특수기술', put(U({ sk2: 1 }), mates)]);
  if (/소각장/.test(t)) P.push(['내소각많음', put(good, mates), { g: [6, 1] }], ['적소각많음', put(good, mates), { g: [1, 6] }]);
  P.push(['자리넓음', put(good, mates.slice(0, 1)), { few: 1 }]);
  for (const [k, F2, o2] of (SPECIAL[id]?.({ U, X, M, own, good, d }) || [])) P.push(['맞춤:' + k, put(F2, o2?.mates || mates), o2 || {}]);
  for (const v of nu.slice(0, 3)) P.push([`이름:${cards[v].n}`, put(v, mates)]);
  if (/없으면|빈|아니면/.test(t)) P.push(['빈칸', put(null, mates)]);
  for (let i = 1; i < Math.max(n(m.race), n(m.aff), n(m.at)) && i < 4; i++) P.push(['맞는유닛' + (i + 1), put(U({ i }), mates)]);
  if (/마법/.test(t) && /레벨|이름|무소울/.test(t)) P.push(['마법L4', put(M(m.at[0] || own, 4), mates)], ['마법L2', put(M(m.at[0] || own, 2), mates)]);
  if (/인첸트|인챈트/.test(t)) P.push(['인첸트더깔림', put(good, mates), { more: 1 }]);
  if (x.tm === '공방') P.push(['상대턴', put(good, mates), { flip: 1 }]);
  if (/0턴|유지턴/.test(t)) P.push(['마지막턴', put(good, mates), { last: 1 }]);
  P.push(['핸드·백 다름', put(good, []), { alt: 1 }]);
  const perm = [], res = P.map(([nm, F, o = {}]) => { try {
    const atk = (def ? 1 : 0) ^ (o.flip || 0), foeF = o.foe ? o.foe : o.few ? foe.slice(0, 2) : o.alt ? [U({ k: 'ㅌ', st: '6 / 0 / 5', lv: 1 }), null, null, X({ k: 'ㅍ' })] : foe, H = [good, X(), it, M(own, 2, m.race[0]), ...etc.slice(0, 1)];
    const S = scene({ atk, turn: o.turn || (o.alt ? 8 : 5), back: o.back || (o.alt ?  [Array(9).fill('ZL' + own), Array(9).fill('ZL물')] : [[...land.slice(0, 2), 'ZL' + own, 'ZL불', 'ZL빛', 'ZL' + own], [...land.slice(0, 2), 'ZL물', 'ZL' + own, 'ZL숲']]), hand: o.hand ? o.hand : o.hi ? [[o.hi, good, o.hi], [o.hi, X()]] : o.few ? [[good, 'ZL불'], [it, it, it, good]] : o.alt ? [[null, null, good], []] : [H, [X(), good, it, M('물', 2), ...etc.slice(0, 1)]], grave: o.grave ? o.grave : o.g ? o.g.map(v => Array(v).fill(good)) : [[...etc.slice(0, 2), good, X()], [...etc.slice(0, 2), good, X()]], deck: [[good, X(), 'ZL불', ...Array(12).fill('ZL물')], [X(), good, 'ZL불', ...Array(12).fill('ZL물')]], F: [F, foeF] });
    S.players[0].soul = { a: { [own]: 3 }, t: 5 }; S.players[1].soul = { a: { 불: 2, 물: 1 }, t: 4 }; S.players.forEach(q => { q.lp = 3; q.field.forEach((u, i) => { if (u?.kind === 'U') u.kills = o.k0 && q === S.players[0] ? 0 : i + 1; }); }); const kb = S.players.map(q => q.field.map(u => u?.kills));
    [F, foeF].forEach((L, p) => L.forEach((c, i) => { if (c?.st2 && S.players[p].field[i]) S.players[p].field[i].st = c.st2.map(v => ({ name: v, left: 5, n: 0, total: 5 })); }));
    if (o.en) { const foeSide = /적(?:군)?(?:필드)?1번슬롯/.test(t), sl = +(t.match(/(\d)번슬롯/)?.[1] || 1) - 1, eid = o.en === 'own' ? d({ t: 'E', n: '인첸앞', at: m.at[0] || own, lv: 3, side: 'own', slot: 0, tm: '공방', keep: 3, race: '없음', aff: '없음', cost: { a: { [own]: 1 }, t: 2 } }) : o.en; S.players[foeSide ? 1 : 0].ench[sl].push({ card: C.mk(eid), owner: 0, keep: 3, up: 0, placedTurn: 2, ok: false, open: true }); }
    S.players[0].ench[s0].push({ card: C.mk(id), owner: x.side === 'foe' ? 1 : 0, keep: o.last ? 1 : +x.keep || 1, up: 0, placedTurn: S.turn - 2, ok: true, open: false });
    if (o.more) { const e2 = (at, keep, slot = 0, tm = '공방') => ({ card: C.mk(d({ t: 'E', n: `인첸${at}${keep}`, at, lv: 3, side: 'own', slot, tm, keep, race: '없음', aff: '없음', cost: { a: { [at]: 1 }, t: 2 } })), owner: 0, keep, up: 0, placedTurn: 2, ok: true, open: true });
      S.players[0].ench[s0].splice(0, 0, e2(own, 3, s0), e2('물', 2, s0)); S.players[0].ench[3].push(e2(own, 4, 3)); S.players[1].ench[0].push({ ...e2('숲', 3), owner: 1 }); S.players[1].ench[1].push({ ...e2(own, 2, 1), owner: 1 }); }
    const full = () => { const s = fullS(S); S.players.forEach((q, p) => { q.hand.forEach((c, i) => { if (s.H[p][i]) s.H[p][i] += hx(c); }); s.G[p] = q.grave.map(c => cards[c.id].n + hx(c)); s.DD[p] = q.deck.map(c => cards[c.id].n + hx(c)); }); S.players.forEach((q, p) => q.field.forEach((u, i) => { if (s.F[p][i] && u?.kind === 'U') s.F[p][i].aff += u.kills !== undefined && kb[p][i] !== undefined && u.kills !== kb[p][i] ? '/킬' + u.kills : ''; })); s.en = S.players.map(q => q.ench.map((v, i) => v.map(e => `${i + 1}칸${cards[e.card.id].n}(${e.keep}${hx(e.card)}${e.up ? ' 비' + e.up : ''})`).join()).filter(Boolean).join(' ')); return s; };
    const T = []; let A = null, tag = ''; const L = S.log, push = L.push, close = () => { if (A) { const Z = full(); T.push(tag + (show(A, Z, 0) || '변화 없음') + (A.en.join() !== Z.en.join() ? ` 인첸트[${Z.en.join('|')}]` : '')); A = null; } };
    L.push = e => { if (A && ENDS.has(e.e)) close(); const r = push.call(L, e); if (e.id === id && (e.e === 'enchant' || (e.e === 'enchantEnd' && /0턴|유지턴/.test(t)))) { tag = e.e === 'enchantEnd' ? '끝날때: ' : ''; A = full(); } return r; };
    const pre = S.players.map(q => q.field.map(u => u?.kind === 'U' ? [u, C.stat(u, 'ap', null), C.stat(u, 'dp', null)] : null));
    if (o.last) C.turn(S); else { S.phase = 'atk'; C.act(S, { t: 'ready' }); if (S.phase === 'def') { const stop = L.push; L.push = e => { const r = stop(e); if (e.e === 'phase' && e.phase !== 'enchant' && !A && T.length) throw 0; return r; }; try { C.act(S, { t: 'ready' }); } catch (e) { if (e !== 0) throw e; } } }
    close();
    if (nm === '맞는유닛' || nm === '딴유닛' || nm === '템장착' || nm.startsWith('맞춤')) { const S2 = S; L.push = push; if (S2.phase !== 'atk' || S2.turn === (o.turn || 5)) { try { if (S2.phase === 'def') C.act(S2, { t: 'ready' }); } catch {} }
      const kept = pre.flat().filter(v => v && S.players[v[0].owner].field.includes(v[0]) && !(v[0].st || []).length && !v[0].item).map(v => [C.stat(v[0], 'ap', null) - v[1], C.stat(v[0], 'dp', null) - v[2]]).filter(v => v[0] || v[1]); perm.push([nm, S.turn, JSON.stringify(kept)]); }
    return [nm, T.join(' ▶ ') || '발동 안 됨']; } catch (e) { return [nm, '오류 ' + String(e?.message || e).slice(0, 90)]; } });
  return { id, n: m.own, m, res, perm, slot: s0 };
}
// 자동 의심 표시: 글에 적힌 결과(수치·상태·기술·카드 이름·소울 등)가 어느 판에서도 안 나타나거나, 조건이 안 맞는 판에서도 똑같이 발동하는 것
export function flags(R0) { const { id, m, res } = R0;
  const all = res.map(r => r[1]).join(' ; '), F = [], t = m.t, has = v => all.includes(v), R = Object.fromEntries(res), non = v => !v || /^(변화 없음|발동 안 됨)$/.test(v);
  if (/오류 /.test(all)) F.push('오류'); if (res.every(r => non(r[1]))) return [...F, '아무 판도 변화 없음'];
  const dif = { AP: new Set(), DP: new Set(), HP: new Set() }; for (const v of all.matchAll(/ ([ADH])(-?\d+)→(-?\d+)/g)) dif[v[1] + 'P'].add(v[3] - v[2]); for (const v of all.matchAll(/ (ap|dp|hp)([+=-]\d+)/g)) dif[v[1].toUpperCase()].add(+v[2].replace('=', ''));
  for (const v of t.matchAll(/((?:(?:AP|DP|HP|공방체|공방|공체|방체)[\/,와과및]?)+)(?:가|이|를|을|는|은|도)?(?:각각|영구히)?([+-]?\d+)(?:씩|만큼)?(?:을|를)?(증가|감소)?(?!이상|이하|초과|미만|인|이면|이고|\/|배|레벨|턴)/g)) { const sgn = v[3] === '감소' || v[2][0] === '-' ? -1 : v[3] === '증가' || v[2][0] === '+' ? 1 : 0; if (!sgn) continue; const N = sgn * Math.abs(+v[2]), ks = [...v[1].replace(/공방체/g, 'APDPHP').replace(/공방/g, 'APDP').replace(/공체/g, 'APHP').replace(/방체/g, 'DPHP').matchAll(/AP|DP|HP/g)].map(x => x[0]); for (const k of ks) if (!dif[k].has(N)) F.push(`${k}${N > 0 ? '+' : ''}${N} 안 보임`); }
  for (const s of STATS) if (new RegExp('(?<![가-힣])' + s + '상태|' + s + '\\(').test(t.replace(/(하급|중급|상급)/g, ' $1')) && !has(s)) F.push(`${s}상태 안 보임`);
  for (const s of m.sk) if (s !== '시험기술' && !has('기술:' + s) && !has('추가기술:' + s) && !new RegExp('기술:[^;]*' + s).test(all)) F.push(`${s} 안 보임`);
  for (const n of m.names) if (!/^(핸드빈|순수한영혼)$/.test(n) && !C.byName(n).some(i => cards[i].t === 'E') && !has(n)) F.push(`카드 ${n} 안 보임`);
  for (const [re, w, n] of [[/행동불능/, /행불:true/, '행동불능'], [/행동가능/, /행불:false/, '행동가능'], [/코인확률|확률/, /확률/, '확률'], [/다음턴[가-힣]*소울|소울[^.]*다음턴/, /다음소울/, '다음소울'], [/소각/, /소각|사라짐|빈칸/, '소각'], [/파괴(?!된)/, /사라짐|빈칸|지형-|템:|소각/, '파괴'], [/데미지/, / H/, '데미지'], [/레벨(?:이|을|를)?\d?(?:증가|감소)/, /L:|비용| L\d/, '레벨'], [/유지비/, /유지비/, '유지비'], [/핸드[가-힣\d ]*(?:이동|생성)/, /핸드/, '핸드'], [/백필드[가-힣\d ]*(?:이동|생성)/, /지형/, '백필드'], [/킬수/, /킬/, '킬수'], [/[▲▼★]/, /기호/, '기호'], [/유지턴[가-힣\d]*(?:증가|감소)/, /인첸트\[/, '유지턴']]) if (re.test(t) && !w.test(all)) F.push(n + ' 안 보임');
  if ((m.race.length || m.aff.length || m.at.length) && !non(R['맞는유닛']) && R['맞는유닛'].replace(/[AHD]?-?\d+→-?\d+|맞.|딴./g, '') === R['딴유닛'].replace(/[AHD]?-?\d+→-?\d+|맞.|딴./g, '')) F.push('안 맞는 유닛도 발동');
  // 대상 편·수, 영구 여부
  const unitsOf = (v, side) => [...v.split(' ▶ ')[0].matchAll(new RegExp(`(?:^|; )${side}(\\d)(?: [ADH]-?\\d| 상태| 기술| 기호| 확률| 코인| 행불|사라짐)`, 'g'))].map(x => +x[1]), sl = R0.slot + 1, main = res.filter(r => !/인첸트더|핸드·백|자리넓|마지막/.test(r[0])).map(r => r[1]);
  if (!/적/.test(t) && main.some(v => unitsOf(v, '적').length)) F.push('글에 적 없음, 적이 바뀜'); if (!/아군|필드유닛전체/.test(t) && main.some(v => unitsOf(v, '우').some(i => i !== sl))) F.push('글에 아군 없음, 아군이 바뀜');
  for (const [w, side] of [['적(?:군)?필드(?:의)?', '적'], ['아군필드(?:의)?', '우']]) { const M = [...t.matchAll(new RegExp(w + '유닛(전체|1,2,3|1,2|1(?![,.\\d]))', 'g'))].map(v => v[1]); if (new Set(M).size !== 1 || M.length > 1) continue; const mx = Math.max(0, ...main.map(v => new Set(unitsOf(v, side).filter(i => side === '적' || i !== sl || M[0] !== '전체')).size)), want = { 전체: side === '적' ? 3 : 2, '1,2,3': 3, '1,2': 2, 1: 1 }[M[0]]; if (mx && mx !== want) F.push(`${side} 유닛 ${M[0]}인데 ${mx}명`); }
  const pm = R0.perm.filter(v => v[2] !== '[]'); if (/영구/.test(t) ? !pm.length && /(?:AP|공체|공방)[^.]*영구|영구[^.]*(?:AP|공체|공방)/.test(t) && / [AD]-?\d/.test(all) : pm.length) F.push(/영구/.test(t) ? '영구인데 안 남음' : '영구 아닌데 남음 ' + pm[0].join(' '));
  return F;
}
if (process.argv[1]?.endsWith('observe_ench.mjs')) {
  const a = process.argv[2], ids = fs.existsSync(a) ? JSON.parse(fs.readFileSync(a)) : a.split(',');
  console.log(`판: '우'=인첸트 필드 주인. 맞는유닛 3/2/7 L3 무소울2 유소울2 킬=칸번호 · 딴유닛 4/1/8 L4 · 우리 나머지: 딴 L5 4/1/8, 맞 L1 2/1/5, 마법물2 · 적: 딴 L2 3/2/9(템), 맞 L5 4/1/8, 마법불3, 딴 L6 2/3/10 · 턴5 · 같은 결과는 묶음`);
  const UC = ['USER_CONFIRMED_RULES.md', '추정_통합.md'].flatMap(f => fs.readFileSync(new URL('../../data/effects/' + f, import.meta.url), 'utf8').split('\n'));
  for (const id of ids) { if (id[0] !== 'E') continue; const r = observeE(id), { m, n, res } = r, x = cards[id], fl = flags(r); if (process.env.BAD && !fl.length) continue; if (process.env.LIST) { console.log(id, n, fl.join(', ')); continue; } console.log(`# ${n} ${id} ${DB[id].편}${x.slot + 1} ${x.tm} [${[...m.race, ...m.aff, ...m.at, ...m.eq, ...m.sk].join(',') || '-'}]`); console.log(' 글| ' + (DB[id].효과문.replace(/\s*\/?\s*\n\s*\/?\s*/g, '') + ' ‖ ' + DB[id].능력_규칙설명).replace(/\s+/g, ' ').replace(/ ?‖ $/, ''));
    for (const l of UC.filter(l => l.includes(id) && !/완전 지원/.test(l)).slice(0, 2)) console.log(' 확정| ' + l.slice(0, 200));
    if (fl.length) console.log(' 의심| ' + fl.join(', '));
    const G = new Map(); for (const [k, v] of res) G.set(v, [...(G.get(v) || []), k]); for (const [v, k] of G) console.log(` ${k.join('·')}| ${v.slice(0, 330)}`); }
}
