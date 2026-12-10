#!/usr/bin/env python3
"""효과 DB 재검수 주문서(REVIEW_NNN.md) 생성기.

사용법: python3 gen_review.py            (P1 = 확신도 전부 high 이고 원문 60자 이상인 ID)
출력:   data/effects/review/orders/REVIEW_NNN.md
        data/effects/review/source/REVIEW_NNN_source.csv  (검사용 원문)
        data/effects/review/REVIEW_INDEX.md
"""
import csv, os, re, collections, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
UNIQ = os.path.join(ROOT, 'effects_unique.csv')
MASTER = os.path.join(ROOT, 'effects_master.csv')
OUT = os.path.join(ROOT, 'review')
MAX_IDS = 100         # 주문서 하나에 넣는 ID 수 상한 (12-11: 35 → 100)
MAX_CHARS = 40000    # 주문서 하나의 원문+현재 줄 글자 수 상한 (12-11: 15000 → 40000)
DONE = 3             # 이미 챗GPT가 끝낸 주문서 REVIEW_001~003은 다시 만들지 않는다(번호·결과 유지)
CANARY = ['X06506', 'X07494', 'X07854', 'X02828', 'X00841', 'X02792', 'X08620', 'X06601', 'X02682']
TYPE_ORDER = ['지형', '인첸트', '아이템', '마법', '유닛']
HDR = 'effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')


def load():
    uniq = {}
    with open(UNIQ, encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            uniq[r['effect_id']] = r
    rows = collections.defaultdict(list)
    with open(MASTER, encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            rows[r['effect_id']].append(r)
    return uniq, rows


def alltext(u):
    return ' '.join(x for x in (u['효과문'], u['능력_규칙설명'], u['특수기술']) if x)


def cell(s):
    s = (s or '').replace('\n', ' ').replace('|', '¦')
    return s if s else '∅'


def render(e, u, rws):
    out = [f"### {e} | {u['sample_name']} | {u['card_types']} | 카드 {u['card_count']}장"]
    out.append(f"- 효과문: {u['효과문'] or '∅'}")
    out.append(f"- 능력_규칙설명: {u['능력_규칙설명'] or '∅'}")
    out.append(f"- 특수기술: {u['특수기술'] or '∅'}")
    out.append('- 현재 줄(검토 대상):')
    for r in sorted(rws, key=lambda x: int(x['effect_no'])):
        out.append('  - r%s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s' % (
            r['effect_no'], cell(r['source_span']), cell(r['trigger']), cell(r['condition']), cell(r['cost']),
            cell(r['target']), cell(r['operation']), cell(r['value']), cell(r['duration']),
            cell(r['confidence']), cell(r['note'])))
    return '\n'.join(out) + '\n'


HEAD = """# {name} — 효과 {n}개 재검수 ({first} ~ {last}, 종류: {types})

이 작업은 **이미 만들어진 효과 표를 원문과 다시 대조해 틀린 곳을 찾는 일**이다. 새로 분류하는 일이 아니다. 이전 맥락은 없다고 생각하고 아래 순서를 **번호대로** 따른다.

## 순서
1. **`data/effects/review/REVIEW_RULES.md`를 끝까지 읽는다.** 판정 기준·오류 유형·출력 형식이 거기 있다. (읽지 않고 시작하면 결과를 쓸 수 없다.)
2. **`data/effects/orders/LITE_RULES.md`를 끝까지 읽는다.** 허용 값(trigger/target/operation/duration)과 확정 규칙이 거기 있다.
3. 이 파일 아래의 ID 블록을 **위에서부터 하나씩** 읽는다. 블록마다 REVIEW_RULES 3장의 순서(원문 조각 나누기 → 조각마다 대응 줄 찾기 → 줄 점검 → 판정)를 **실제로 수행**한다. 코드·키워드 검색으로 자동 판정하지 않는다.
4. ID마다 판정 한 줄을 `{verdict}`에 쓴다 (OK / FIX / ASK).
5. FIX인 ID는 **그 ID의 줄 전체를 고친 버전**으로 `{fixrows}`에 쓴다 (12열 표준 형식, REVIEW_RULES 6장).
6. 제출 전에 REVIEW_RULES 8장의 자체 점검을 한다.
7. `data/effects/PROGRESS.md` 맨 아래에 한 줄 추가하고, 작업 브랜치 `chatgpt-workspace`에만 저장한다(`main`은 읽기 전용). 그다음 **멈추고** 보고한다. 다음 주문서는 사용자가 지시할 때만 시작한다.

- 결과 파일 1: `{verdict}`
- 결과 파일 2: `{fixrows}` (FIX가 하나도 없으면 헤더만 있는 파일)
- 보고 형식(한 줄): `{name} 완료. ID {n}/{n}, OK a / FIX b / ASK c, 불확실: X0….`
- 이 파일에 있는 ID만 다룬다. 다른 ID·다른 파일의 내용을 가져와 섞지 않는다.

## 줄 표기법
현재 줄은 `r번호 | source_span | trigger | condition | cost | target | operation | value | duration | confidence | note` 순서다. `∅`는 빈칸이다. 원문의 `/`는 카드 위 줄바꿈 자리이므로 문장을 이어서 읽는다.

---

"""


def main():
    uniq, rows = load()
    p1 = [e for e in uniq if len(alltext(uniq[e])) >= 60 and rows[e] and all(r['confidence'] == 'high' for r in rows[e])]
    # 오류를 이미 알고 있는 ID(정답지)를 첫 주문서들에 섞어 넣어 GPT 검출력을 잰다
    # 이미 끝낸 주문서(REVIEW_001~DONE)의 ID는 제외하고, 정답지(canary)는 001에 이미 들어 있다
    done_ids, done_info = set(), []
    for i in range(1, DONE + 1):
        sp = os.path.join(OUT, 'source', 'REVIEW_%03d_source.csv' % i)
        with open(sp, encoding='utf-8-sig', newline='') as f:
            rs = list(csv.DictReader(f))
        ids_i = sorted(r['effect_id'] for r in rs)
        done_ids.update(ids_i)
        done_info.append((i, len(rs), ids_i[0], ids_i[-1], '/'.join(sorted({r['card_types'] for r in rs}))))
    canary = []
    pool = [e for e in p1 if e not in done_ids]

    def key(e):
        t = uniq[e]['card_types'].split(';')[0].split(',')[0].strip()
        return (TYPE_ORDER.index(t) if t in TYPE_ORDER else 99, e)
    pool.sort(key=key)
    # 종류가 바뀔 때 주문서를 끊는다
    batches, cur, chars, curtype = [], [], 0, None
    for e in pool:
        t = key(e)[0]
        size = len(render(e, uniq[e], rows[e]))
        if cur and (t != curtype or len(cur) >= MAX_IDS or chars + size > MAX_CHARS):
            batches.append(cur); cur, chars = [], 0
        cur.append(e); chars += size; curtype = t
    if cur:
        batches.append(cur)
    os.makedirs(os.path.join(OUT, 'orders'), exist_ok=True)
    os.makedirs(os.path.join(OUT, 'source'), exist_ok=True)
    os.makedirs(os.path.join(OUT, 'results'), exist_ok=True)
    index = ['# 재검수 주문서 목록 (P1: 확신도 전부 high, 원문 60자 이상)', '',
             '- 사용법: `review/GPT_PROMPT.md`를 챗GPT에 붙여 넣고 주문서 번호만 바꾼다. 규칙은 `review/REVIEW_RULES.md`.',
             '- REVIEW_001에는 이미 오류를 아는 ID 9개(정답지)가 섞여 있다. 챗GPT가 이걸 잡는지로 검출력을 잰다.',
             '- P2(확신도에 medium/low가 섞인 ID 약 4,761개)와 짧은 원문(60자 미만)은 P1 결과를 본 뒤 결정한다.',
             '',
             '| 주문서 | ID 수 | 범위 | 종류 | 상태 |', '| --- | --- | --- | --- | --- |']
    for (i, n_i, f_i, l_i, t_i) in done_info:
        index.append('| REVIEW_%03d | %d | %s ~ %s | %s | 완료 |' % (i, n_i, f_i, l_i, t_i))
    for i, b in enumerate(batches, DONE + 1):
        name = 'REVIEW_%03d' % i
        ids = sorted(b)
        types = sorted({uniq[e]['card_types'] for e in b})
        body = HEAD.format(name=name, n=len(b), first=ids[0], last=ids[-1], types='/'.join(types),
                           verdict='data/effects/review/results/%s_verdict.csv' % name,
                           fixrows='data/effects/review/results/%s_fixrows.csv' % name)
        body += '\n'.join(render(e, uniq[e], rows[e]) for e in ids)
        with open(os.path.join(OUT, 'orders', name + '.md'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(body)
        with open(os.path.join(OUT, 'source', name + '_source.csv'), 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.DictWriter(f, fieldnames=list(uniq[ids[0]].keys()), lineterminator='\n')
            w.writeheader()
            for e in ids:
                w.writerow(uniq[e])
        index.append('| %s | %d | %s ~ %s | %s | 대기 |' % (name, len(b), ids[0], ids[-1], '/'.join(types)))
    with open(os.path.join(OUT, 'REVIEW_INDEX.md'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(index) + '\n')
    print('P1 IDs', len(p1), 'batches', len(batches), 'canary', canary)


if __name__ == '__main__':
    main()
