# effects_unique.csv + effects_master.csv -> engine/data/effects.json
# {카드ID: [[trigger, condition, target, operation, value, duration, effect_id, flags], ...]}
# flags (3-2 전투 기술용): 'P' = 데미지 계산 뒤에 적용(공격 후, 데미지를 줬을 때/못 줬을 때, 조롱공격)
import csv, json, collections, re
COMBAT = {'on_attack', 'on_defend', 'on_kill', 'on_damaged'}
U = csv.DictReader(open('data/effects/effects_unique.csv', encoding='utf-8-sig'))
M = collections.defaultdict(list)
for r in csv.DictReader(open('data/effects/effects_master.csv', encoding='utf-8')):
    M[r['effect_id']].append(r)

def target(r):
    # 전투 기술에서 "상대"를 적 필드 유닛 1로 적은 행 → 전투 상대(opponent). "필드"·"1,2"가 적힌 것은 그대로
    t, s = r['target'], r['source_span']
    if r['trigger'] in COMBAT and t == 'enemy_field_unit_1' and '필드' not in s and '1,2' not in s \
            and re.search(r'상대|공격당한|적 유닛|적군 기술', s):
        return 'opponent'
    return t

def flags(r, taunt):
    if r['trigger'] not in COMBAT: return ''
    s, c = r['source_span'], r['condition']
    if taunt: return 'P'
    if re.search(r'공격\s*(한|하고)?\s*후(?!\s*공격)|공격후(?!\s*공격)', s): return 'P'
    if re.search(r'데미지를\s*(주지|줌|준|입히)|막히', c): return 'P'
    return ''

out = collections.defaultdict(list)
for u in U:
    rows = sorted(M[u['effect_id']], key=lambda r: int(r['effect_no'] or 0))
    # 조롱공격(12-18 사용자): 데미지를 준 뒤 상대 HP=1, 감소한 HP를 상대 AP에 더함 → 같은 효과의 전투 행 전부 'P'
    taunt = any(r['target'] == 'opponent' and r['value'].startswith('ap=+(감소한 HP)') for r in rows)
    for c in u['card_ids'].split(';'):
        c = c.strip()
        for r in rows:
            if r['operation'] in ('none', 'cosmetic'): continue
            out[c].append([r['trigger'], r['condition'], target(r), r['operation'], r['value'], r['duration'],
                           r['effect_id'], flags(r, taunt and r['trigger'] == 'on_attack')])
json.dump(out, open('engine/data/effects.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'cards', sum(map(len, out.values())), 'rows')
