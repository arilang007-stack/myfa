# cards_full.csv -> engine/data/cards.json (엔진에 필요한 열만)
import csv, json, os, re, sys
src = sys.argv[1] if len(sys.argv) > 1 else 'data/cards_full.csv'
dst = sys.argv[2] if len(sys.argv) > 2 else 'engine/data/cards.json'
T = {'유닛': 'U', '마법': 'M', '아이템': 'I', '인첸트': 'E', '지형': 'L'}
ATTR = ['암흑', '불', '물', '숲', '금속', '대지', '빛']
def num(s):
    try: return int(s)
    except: return None
def cost(s):  # "암흑1 무3" -> {"a":{"암흑":1},"t":3}
    a, t = {}, 0
    for k, v in re.findall(r'(\D+?)(\d+)', s.replace(' ', '')):
        if k == '무': t = int(v)
        else: a[k] = int(v)
    return {'a': a, 't': t}
def prod(s):  # "암흑1,무1" -> {"a":{"암흑":1},"t":1}; 매직랜드/아레아는 효과로 처리. 무지개N = 7속성 각 N
    if not s or not re.search(r'\d', s): return None
    p = cost(s.replace(',', ''))
    n = p['a'].pop('무지개', 0)
    for k in ATTR:
        if n: p['a'][k] = p['a'].get(k, 0) + n
    return p
ATTR_SHORT = {'금': '금속'}
def land_cost(txt):  # 특수지형 놓는 비용(LP 말고 소울). 12-07 확정: LP=0 지형은 필요한 소울을 지불하고 배치
    m = re.search(r'(?:LP\s*\d+|\d+\s*LP)\s*와\s*(\d+)\s*무소울을\s*소모', txt)
    if m: return {'a': {}, 't': int(m.group(1))}
    m = re.search(r'LP 소모 없이\s*(?:(\S+?)\s*유소울\s*(\d+)\s*과\s*)?(?:무소울\s*(\d+)|(\d+)\s*무소울)이 있다면', txt)
    if m:
        a = {ATTR_SHORT.get(m.group(1), m.group(1)): int(m.group(2))} if m.group(1) else {}
        return {'a': a, 't': int(m.group(3) or m.group(4))}
    return None
out = {}
for r in csv.DictReader(open(src, encoding='utf-8-sig')):
    c = {'n': r['이름'], 't': T.get(r['종류'], '?'), 'at': r['속성'], 'race': r['종족'],
         'aff': r['계열'], 'lv': num(r['레벨']), 'dl': num(r['덱제한매수']), 'dp': num(r['덱포인트'])}
    if r['소환비용']: c['cost'] = cost(r['소환비용'])
    if c['t'] == 'U':
        c['st'] = r['공방체표기']; c['coin'] = r['코인']; c['up'] = num(r['유지비']) or 0
        c['sk'] = r['특수기술'] or '일반공격'
        if r['랭크']: c['rk'] = r['랭크']
    if c['t'] == 'E':
        c['up'] = num(r['유지비']) or 0
        c['side'] = 'foe' if r['편'] == '적' else 'own'   # 빨강=상대 필드, 파랑=아군 필드
        c['slot'] = (num(r['칸']) or 1) - 1                # 칸 번호(1~5) → 0부터
    if c['t'] == 'L':
        c['lp'] = num(r['지형LP']) or 0; c['prod'] = prod(r['생성소울']); c['ps'] = r['생성소울']
        lc = land_cost(r['능력_규칙설명'])
        if lc: c['cost'] = lc
    if r.get('장착계열'): c['eq'] = r['장착계열'].split('|')   # 장비/마법/야수/만능 (둘이 겹친 카드는 2개)
    if r['발동시점']: c['tm'] = r['발동시점']
    if r['유지턴']: c['keep'] = r['유지턴']
    # 디스인첸트 마법(필드에 있으면 인첸트 발동 때 양 진영 첫 인첸트 파괴): 특수=디스인첸트 / 효과문 "◇ 디스인첸트 카드" / 설명 "▶ 디스인첸트 카드"
    if c['t'] == 'M' and (r['특수'] == '디스인첸트' or re.search(r'◇\s*디스인첸트\s*카드', r['효과문']) or '▶ 디스인첸트 카드' in r['능력_규칙설명']): c['de'] = 1
    if r['구슬표식']: c['mark'] = r['구슬표식']
    out[r['카드ID']] = c
# 12-24: DB '특수기술' 칸에는 섀도우로 받는 기술도 적혀 있다 → 카드 그림에 적힌 기술(sk)과 따로 둔다(skx = 둘 다)
innate = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/card_innate_skills.csv')
for r in csv.DictReader(open(innate, encoding='utf-8')):
    c = out.get(r['카드ID'])
    if c: c['skx'] = c['sk']; c['sk'] = r['카드그림기술']
# 원작 이름과 글자 수가 다른 카드(원작 이름: 하이퍼캐논·만월당주·추적루시·트리아이나·제압자놀드르·암시리타)
for k, n in {'U06690': 5, 'U08352': 4, 'U08353': 4, 'U08355': 5, 'U08357': 6, 'U08358': 4}.items(): out[k]['nl'] = n
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'cards ->', dst)
