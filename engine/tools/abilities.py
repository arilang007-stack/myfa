# 섀도우·히어로 능력 풀기 (build_effects.py가 부름)
# 근거: 규칙설명.md "섀도우"(카드 우측 상단 더블클릭, 필요한 소울, 속성소울 = 유소울+무소울 함께),
#       게임기획.md 섀도우(유닛당 최대 2개, 횟수 제한 없음, 연속 사용 증가는 카드마다, 1회성 섀도우),
#       "히어로 능력 안내"(카운터가 차면 히어로 창 버튼, 최대 3종)
# 비용 표기: ○ = 무소울 1(아무 소울), ● = 카드 속성 소울 1(그 속성 1 + 총 1). "N속성 소울" = ●×N, "무소울 N" = ○×N
import re

KIND = re.compile(r'섀도우\s*(펌핑|스킬|쉬프트|시프트|오라)?')
MARK = re.compile(r'[★☆▶◆※]|\s/\s')


def norm(s):
    return re.sub(r'\s+|/', '', s or '')


def _cost_text(seg):
    """구간 글에서 비용 {'b': 속성 수, 'o': 무 수}, 연속 증가 {'b','o'} 또는 None, 1회성, 연속 사용 효과 없음"""
    c = inc = None
    m = re.search(r'([○●](?:\s*[○●])*)\s*(?:\+\s*(?:\.\.\.|([○●](?:\s*[○●])*)))?', seg)
    if m:
        base = m.group(1)
        c = {'b': base.count('●'), 'o': base.count('○')}
        if m.group(2): inc = {'b': m.group(2).count('●'), 'o': m.group(2).count('○')}
        elif '...' in m.group(0): inc = dict(c)
    else:
        m = re.search(r'(?:(\d)\s*속성\s*소울|속성\s*(\d)\s*소울|(\d)\s*속성소울)', seg)
        if m: c = {'b': int(m.group(1) or m.group(2) or m.group(3)), 'o': 0}
        else:
            m = re.search(r'무소울\s*(\d)|(\d)\s*무소울', seg)
            if m: c = {'b': 0, 'o': int(m.group(1) or m.group(2))}
    if c and inc is None:
        m = re.search(r'연속\s*사용\s*시?[^.)]*?(\d)\s*(?:속성)?\s*(무)?소울', seg) or re.search(r'연속\s*사용\s*시?\s*사용\s*()소울\s*(\d)\s*증가', seg) or re.search(r'사용할\s*때마다\s*(\d)\s*(무)?소울', seg)
        if m:
            n = int(m.group(1) or m.group(2)) if m.re.pattern.endswith('증가') else int(m.group(1))
            inc = {'b': 0, 'o': n} if ((m.group(2) and not m.re.pattern.endswith('증가')) or not c['b']) else {'b': n, 'o': 0}
            m2 = re.search(r'(\d)\s*속성소울씩', seg)
            if m2: inc = {'b': int(m2.group(1)), 'o': 0}
        elif re.search(r'연속\s*사용\s*시?\s*(사용\s*)?소울\s*증가', seg):
            inc = {'b': 1, 'o': 0} if c['b'] else {'b': 0, 'o': 1}
    once = bool(re.search(r'섀도우\s*(삭제|제거|소멸)|1회\s*(만|사용)', seg))
    noRepeat = bool(re.search(r'연속\s*사용\s*시?\s*효과\s*없음', seg))
    return c, inc, once, noRepeat


def _cost_col(s):
    """effects_master cost 칸: 섀도우:카드속성소울2;연속 사용시 추가 카드속성소울1"""
    m = re.match(r'섀도우:(카드속성소울|무소울)(\d)(?:~\d)?(?:;연속 사용시 추가 (카드속성소울|무소울)(\d))?$', s or '')
    if not m: return None, None
    c = {'b': int(m.group(2)), 'o': 0} if m.group(1) == '카드속성소울' else {'b': 0, 'o': int(m.group(2))}
    inc = None
    if m.group(3): inc = {'b': int(m.group(4)), 'o': 0} if m.group(3) == '카드속성소울' else {'b': 0, 'o': int(m.group(4))}
    return c, inc


def segments(text):
    """능력 설명을 ★☆▶◆※ 표시·' / ' 기준 구간으로 나눔 → [(시작 위치(norm), 원문 구간)]"""
    out, pos = [], 0
    parts = MARK.split(text)
    for p in parts:
        n = norm(p)
        if n: out.append((pos, p)); pos += len(n)
    return out


HERO = re.compile(r'([가-힣A-Za-z]+)\s*\(\s*히어로\s*,\s*(\d)\s*카운터\s*\)')
# 카드 글에 필요 카운터가 없는 히어로 능력: 사용자가 알려 준 값 (data/effects/USER_CONFIRMED_RULES.md)
HERO_NEED = {'프로즌워터': 2, '리프어택': 2, '플라이어윙': 2, '스컬윙포스': 2, '어설트어택': 2, '고양이연금술': 2, '보물탐사': 2,
             '포레스켄드풀': 1, '마력흡수': 2, '지옥의불길': 2, '워터스트림': 2, '위압의포효': 2, '라이프콜렉트': 2, '강렬한집중': 2}
# "프로즌워터(공격기술) : 공격시 해당 히어로가 지닌 히어로 능력 카운터 수가 1 상승" → 그 히어로 능력 이름
HERO_SKILL = re.compile(r'([가-힣A-Za-z]+)\s*\(\s*공격기술\s*\)\s*:[^/]*?히어로\s*능력\s*카운터')


def parse(eff_text, rows):
    """eff_text = 효과문+능력_규칙설명, rows = 이 효과 ID의 activated 행(master dict).
    돌려줌: shadows [{n, kind, c, inc, once, nr, rows:[effect_no]}], hero {n, need, rows} 또는 None, 남은 행 effect_no"""
    T = norm(eff_text)
    segs = segments(eff_text)
    heads = []                                           # (norm 위치, 구간)
    hero = None
    for pos, seg in segs:
        hm = HERO.search(seg)
        if hm:
            hero = {'n': hm.group(1), 'need': int(hm.group(2)), 'pos': pos, 'rows': []}
            continue
        if '섀도우' not in seg: continue
        km = KIND.search(seg)
        c, inc, once, nr = _cost_text(seg)
        # 안내문("해당 유닛은 섀도우오라를 가지고 있습니다")은 머리가 아님: 비용이 있거나 "섀도우…:" 꼴이어야
        if re.search(r'가지고\s*있|보유하고\s*있|아이콘을\s*(더블)?클릭|섀도우\s*(능력)?을\s*가진|섀도우\s*종족|섀도우[가-힣]*\s*보유\s*유닛', seg) and not c: continue
        if not c and not re.search(r'섀도우\s*(펌핑|스킬|쉬프트|시프트|오라)', seg): continue
        lab = re.search(r'섀도우\s*(?:펌핑|스킬|쉬프트|시프트|오라)?\s*\(([^)○●]*?[가-힣][^)○●]*)\)', seg) or re.search(r'([가-힣]+)\s*\(섀도우', seg)
        heads.append({'pos': pos, 'seg': seg, 'kind': (km.group(1) or '').replace('시프트', '쉬프트'), 'c': c, 'inc': inc,
                      'once': once, 'nr': nr, 'rows': [], 'label': lab.group(1).strip() if lab else ''})
        continue
    # 비용이 다음 구간에 따로 적힌 경우("- 비용 : 자신 속성 2소울", "* 발동비용 : 3속성소울 (연속사용시 …)")
    starts = [h['pos'] for h in heads] + ([hero['pos']] if hero else [])
    for h in heads:
        if h['c']: continue
        nxt = min([p for p in starts if p > h['pos']] + [10 ** 9])
        for pos, seg in segs:
            if h['pos'] < pos < nxt and re.search(r'비용|소울', seg):
                c, inc, once, nr = _cost_text(seg)
                if c: h.update(c=c, inc=h['inc'] or inc, once=h['once'] or once, nr=h['nr'] or nr); break
    if not hero:                                         # 이름만 있고 "(히어로, N카운터)"가 없는 능력: "★ 이름 :" 구간이 효과
        hs = HERO_SKILL.search(eff_text)
        if hs:
            n = hs.group(1)
            at = [pos for pos, seg in segs if re.match(r'\s*' + n + r'\s*:', seg)]
            hero = {'n': n, 'need': HERO_NEED.get(n), 'pos': at[0] if at else 10 ** 9, 'rows': []}
    hero_rows, sh_rows, rest = [], [], []
    for r in rows:
        if re.search(r'히어로|카운터', r['condition']) or (hero and not heads):
            hero_rows.append(r)
        else:
            sh_rows.append(r)
    # 행 → 섀도우: 원문에서 그 구절이 나오는 위치보다 앞에 있는 가장 가까운 섀도우 머리
    cur = None
    for r in sh_rows:
        sp = norm(r['source_span'])
        at = T.find(sp) if sp else -1
        h = None
        if at >= 0 and heads:
            before = [x for x in heads if x['pos'] <= at]
            h = before[-1] if before else None
            if hero and before and hero['pos'] > before[-1]['pos'] and hero['pos'] <= at: h = None   # 히어로 구간 안
        if h is None and at < 0:
            cc, _ = _cost_col(r['cost'])
            if cc is not None:                           # 비용 칸이 있으면 새 섀도우 시작(같은 비용 머리 순서대로)
                cand = [x for x in heads if not x['rows'] and x is not cur]
                h = cand[0] if cand else cur
            else:
                h = cur
        if h is None:
            if hero and at >= 0 and at >= hero['pos']: hero_rows.append(r); continue
            rest.append(r); continue
        h['rows'].append(r); cur = h
    # DB 비용 칸으로 보충·확인 (글에 비용이 없을 때)
    for h in heads:
        for r in h['rows']:
            cc, ci = _cost_col(r['cost'])
            if cc and not h['c']: h['c'] = cc
            if ci and not h['inc']: h['inc'] = ci
            if cc: break
    if hero: hero['rows'] = hero_rows
    else: rest += hero_rows
    sh = [h for h in heads if h['rows']]
    return sh, hero, rest
