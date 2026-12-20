# effects_unique.csv + effects_master.csv -> engine/data/effects.json
# {카드ID: [[trigger, condition, target, operation, value, duration, effect_id, flags], ...]}
# flags: 'P' = 전투 기술을 데미지 계산 뒤에 적용(공격 후, 데미지를 줬을 때/못 줬을 때, 조롱공격)
#        'B' = 지형 기본 규칙(놓는 비용·매 턴 생성 소울)을 적은 행, 엔진 기본 흐름이 처리
import csv, json, collections, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import abilities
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

CARDS = json.load(open('engine/data/cards.json', encoding='utf-8'))   # build_cards.py 먼저
SOUL = re.compile(r'(무|암흑|불|물|숲|금속|대지|빛)?\s*유?소울\s*=?\s*(\d+)')
def same_prod(v, cd):
    p = cd.get('prod') or {'a': {}, 't': 0}
    a = collections.Counter()
    v = re.sub(r'type=([^;]+);count=(\d+)', r'\1\2', v)          # "type=무소울;count=1" 표기도(독도)
    for k, n in SOUL.findall(v): a[k or cd['at']] += int(n)
    want = collections.Counter(p['a']); want['무'] += p['t']
    return +a == +want
def base_rule(cid, r):
    # 지형의 기본 규칙(LP·소울을 내고 백필드에 놓음, 매 턴 생성 소울)을 적은 행 → 엔진 1단계가 이미 처리('B')
    cd = CARDS.get(cid, {})
    # 1차 강화(구슬표식 1): 핸드에서 소각장으로 버리면 무소울 1 → game.js burn이 처리
    if cd.get('mark') == '1' and r['trigger'] == 'on_discard' and r['operation'] == 'generate_soul' \
            and re.fullmatch(r'type=무소울;count=\+?1(;when=this_turn)?|사용\s?가능(한)? 무소울\s?(\+)?1|무소울=\+1|soul=무소울;count=1;usable=true', r['value']):
        return True
    # 듀얼 유닛·아이템(소환 소울 속성이 2개 이상)을 핸드에서 소각장으로 버리면 소환 소울 구성의 속성별 유소울 1씩(사용자 확정 12-11) → game.js burn이 처리
    if r['trigger'] == 'on_discard' and r['operation'] == 'generate_soul' and re.search(r'듀얼|아이템', r['condition'] + r['source_span']) \
            and re.fullmatch(r'(type=)?(카드 )?소환 소울(에)? ?구성(된|의)? ?(속성별 )?유소울(;count=(\+1|속성별 (각 )?1))?(;when=this_turn)?( ?\+1)?', r['value']):
        return True
    # 디스인첸트 공통 규칙(필드에 있으면 인첸트 발동 때 양 진영 첫 인첸트를 장수만큼 파괴) → game.js disenchant가 처리
    if cd.get('de') and r['trigger'] in ('passive', 'on_status_start') and re.search(r'디스인첸트 카드|카드 1장당, 아군 필드 1장', r['condition'] + r['value'] + r['source_span']) \
            and re.search(r'인첸트', r['condition'] + r['value'] + r['source_span']) and r['operation'] in ('destroy', 'deck_rule'): return True
    if cd.get('t') != 'L' or r['trigger'] not in ('activated', 'passive'): return False
    if r['operation'] == 'summon_rule': return True
    if r['operation'] == 'generate_soul':
        if r['condition'] == '1LP가 있는 경우': return True
        return r['trigger'] == 'passive' and r['duration'] == 'while_on_field' and not r['condition'] and same_prod(r['value'], cd)
    return False

# 상성 상대 이름 풀기: "팰러딘S" → 이름 팰러딘·랭크 S, "포레스트웜[N]" → 포레스트웜·N. 이름 그대로 있는 카드가 있으면 그것(예: 다크조커S)
NAMES = collections.defaultdict(set)
for cd in CARDS.values(): NAMES[cd['n']].add(cd.get('rk', ''))
SYN = re.compile(r'^상성\s?(카드|유닛)=(.+?)(인 아군 유닛에게만 적용)?$')
def partners(cond):
    m = SYN.match(cond)
    if not m: return None
    out = []
    for w in re.split(r'[,/]', m.group(2)):
        w = w.strip()
        if w in NAMES: out.append([w, '']); continue
        mm = re.fullmatch(r'(.+?)\[?([NCBAS])\]?', w)
        if mm and mm.group(2) in NAMES.get(mm.group(1), ()): out.append([mm.group(1), mm.group(2)]); continue
        return None                                    # 못 찾은 이름이 있으면 실행 안 함
    return out

def self_grant(rows, c):
    # 같은 효과 안에 "섀도우로 자신에게 X 기술 부여"가 있고 카드의 특수기술에 X가 없으면 그 효과의 전투 행은 X의 행
    sk = (CARDS.get(c, {}).get('sk') or '').split('/')
    if sk != ['일반공격']: return False             # 자기 기술이 있는 카드는 전투 행이 자기 기술 것(행을 나눌 근거 없음)
    for r in rows:
        if r['trigger'] == 'activated' and r['operation'] == 'grant_skill' and r['target'] == 'self':
            m = re.match(r'skill=([^;]+?)(\s*(공격|방어)?기술.*)?$', r['value'])
            if m and m.group(1).strip() not in sk: return True
    return False

out = collections.defaultdict(list)
AB = {}                                     # 카드ID → {'sh': [섀도우], 'hero': 히어로 능력} (engine/data/abilities.json)
def ab_of(c): return AB.setdefault(c, {'sh': []})
for u in U:
    rows = sorted(M[u['effect_id']], key=lambda r: int(r['effect_no'] or 0))
    # 섀도우·히어로(유닛 activated 행): 어느 섀도우/히어로 능력에 속하는지
    tag = {}
    if any(CARDS.get(c.strip(), {}).get('t') == 'U' for c in u['card_ids'].split(';')):
        act = [r for r in rows if r['trigger'] == 'activated' and r['operation'] not in ('none', 'cosmetic')]
        sh, hero, _ = abilities.parse(u['효과문'] + ' / ' + u['능력_규칙설명'], act)
        for k, h in enumerate(sh):
            for r in h['rows']: tag[id(r)] = ('S', k)
        if hero:
            for r in hero['rows']: tag[id(r)] = ('H', 0)
    # 조롱공격(12-18 사용자): 데미지를 준 뒤 상대 HP=1, 감소한 HP를 상대 AP에 더함 → 같은 효과의 전투 행 전부 'P'
    taunt = any(r['target'] == 'opponent' and r['value'].startswith('ap=+(감소한 HP)') for r in rows)
    for c in u['card_ids'].split(';'):
        c = c.strip()
        if (sh or hero) and CARDS.get(c, {}).get('t') == 'U':
            A = ab_of(c); k0 = len(A['sh'])
            for h in sh:
                A['sh'].append({'n': h['label'], 'kind': h['kind'], 'c': h['c'], 'inc': h['inc'], 'once': h['once'], 'nr': h['nr'], 'rows': []})
            if hero: A['hero'] = {'n': hero['n'], 'need': hero['need'], 'rows': []}
        for r in rows:
            if r['operation'] in ('none', 'cosmetic'): continue
            row = [r['trigger'], r['condition'], target(r), r['operation'], r['value'], r['duration'],
                   r['effect_id'], 'B' if base_rule(c, r) else flags(r, taunt and r['trigger'] == 'on_attack')]
            # 섀도우로 자기에게 주는 기술(예: 봉인부여 → 봉인)의 전투 행: 카드 자신의 기술이 아니므로 'G'(부여받았을 때만, 3-7 사용자)
            if row[0] in COMBAT | {'on_destroy'} and CARDS.get(c, {}).get('t') == 'U' and self_grant(rows, c):
                row[7] += 'G'
            t = tag.get(id(r)) if CARDS.get(c, {}).get('t') == 'U' else None
            if t:                                       # 섀도우 행 'S', 히어로 능력 행 'H' + 그 능력에 행 번호 기록
                row[7] += t[0]
                (AB[c]['sh'][k0 + t[1]] if t[0] == 'S' else AB[c]['hero'])['rows'].append(len(out[c]))
            ps = partners(r['condition']) if r['trigger'] == 'passive' else None
            if ps: row.append(ps)                       # 9번째 = 상성 상대 [[이름, 랭크], ...]
            out[c].append(row)
json.dump(out, open('engine/data/effects.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# 히어로 카운터 이름: 카드의 히어로 능력 이름, 없으면 특수기술 이름(랭크 C: 기술 이름 = 히어로 능력 이름, 12-17)
for c, rs in out.items():
    if any(r[3] == 'modify_hero_point' for r in rs) and CARDS.get(c, {}).get('t') == 'U':
        A = ab_of(c)
        A['hn'] = A['hero']['n'] if 'hero' in A else (CARDS[c].get('sk') or '').split('/')[0]
    # 텍스트에 히어로 능력이 있는 카드는 그 이름(공격기술 이름과 같음)
    if c in AB and 'hero' in AB[c]: AB[c]['hn'] = AB[c]['hero']['n']
AB = {c: A for c, A in AB.items() if A['sh'] or 'hero' in A or 'hn' in A}
for A in AB.values():
    A['sh'] = [h for h in A['sh'] if h['rows']]
AB['_need'] = abilities.HERO_NEED                 # 카드 글에 없는 필요 카운터(사용자 확정·루나틱)
json.dump(AB, open('engine/data/abilities.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(AB), 'cards with shadow/hero', sum(len(A.get('sh', [])) for A in AB.values() if isinstance(A, dict)), 'shadows')
print(len(out), 'cards', sum(map(len, out.values())), 'rows')
# Refresh the derived name metadata for item affinity rows.
import runpy
runpy.run_path(os.path.join(os.path.dirname(__file__), 'build_affinity_partners.py'))
