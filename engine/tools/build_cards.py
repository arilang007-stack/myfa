# cards_full.csv -> engine/data/cards.json (엔진에 필요한 열만)
import csv, json, re, sys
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
def prod(s):  # "암흑1,무1" -> {"a":{"암흑":1},"t":1}; 매직랜드/아레아는 효과로 처리
    if not s or not re.search(r'\d', s): return None
    return cost(s.replace(',', ''))
out = {}
for r in csv.DictReader(open(src, encoding='utf-8-sig')):
    c = {'n': r['이름'], 't': T.get(r['종류'], '?'), 'at': r['속성'], 'race': r['종족'],
         'aff': r['계열'], 'lv': num(r['레벨']), 'dl': num(r['덱제한매수']), 'dp': num(r['덱포인트'])}
    if r['소환비용']: c['cost'] = cost(r['소환비용'])
    if c['t'] == 'U':
        c['st'] = r['공방체표기']; c['coin'] = r['코인']; c['up'] = num(r['유지비']) or 0
        c['sk'] = r['특수기술'] or '일반공격'
    if c['t'] == 'E':
        c['up'] = num(r['유지비']) or 0
        c['side'] = 'foe' if r['편'] == '적' else 'own'   # 빨강=상대 필드, 파랑=아군 필드
        c['slot'] = (num(r['칸']) or 1) - 1                # 칸 번호(1~5) → 0부터
    if c['t'] == 'L':
        c['lp'] = num(r['지형LP']) or 0; c['prod'] = prod(r['생성소울']); c['ps'] = r['생성소울']
    if r.get('장착계열'): c['eq'] = r['장착계열'].split('|')   # 장비/마법/야수/만능 (둘이 겹친 카드는 2개)
    if r['발동시점']: c['tm'] = r['발동시점']
    if r['유지턴']: c['keep'] = r['유지턴']
    if r['구슬표식']: c['mark'] = r['구슬표식']
    out[r['카드ID']] = c
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'cards ->', dst)
