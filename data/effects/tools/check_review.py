#!/usr/bin/env python3
"""재검수 결과 검사.
사용법: python3 check_review.py REVIEW_NNN
  입력:  data/effects/review/source/REVIEW_NNN_source.csv
         data/effects/review/results/REVIEW_NNN_verdict.csv
         data/effects/review/results/REVIEW_NNN_fixrows.csv
FAIL이 하나라도 있으면 exit 1.
"""
import csv, os, re, subprocess, sys, tempfile, collections

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
REV = os.path.join(ROOT, 'review')
CODES = {'MISSING', 'COND', 'TRIGGER', 'TARGET', 'VALUE', 'DURATION', 'SPLIT', 'INVENT', 'OTHER'}
VH = ['effect_id', 'verdict', 'clause_map', 'problem_codes', 'detail']
FH = 'effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')


def read(path):
    with open(path, encoding='utf-8-sig', newline='') as f:
        return list(csv.reader(l for l in f if not l.startswith('#')))


def main(name):
    src = os.path.join(REV, 'source', name + '_source.csv')
    vp = os.path.join(REV, 'results', name + '_verdict.csv')
    fp = os.path.join(REV, 'results', name + '_fixrows.csv')
    res = []

    def rec(label, ok, detail=''):
        res.append((label, ok, detail))
    with open(src, encoding='utf-8-sig', newline='') as f:
        srcrows = list(csv.DictReader(f))
    ids = [r['effect_id'] for r in srcrows]
    vr = read(vp)
    rec('1 verdict 헤더', vr[0] == VH, str(vr[0]))
    bad = [r for r in vr[1:] if len(r) != 5]
    rec('1 verdict 모든 행 5열', not bad, str(bad[:3]))
    vrows = [dict(zip(VH, r)) for r in vr[1:] if len(r) == 5]
    vid = [r['effect_id'] for r in vrows]
    rec('2 ID 누락 없음', set(ids) <= set(vid), '누락: ' + ','.join(sorted(set(ids) - set(vid))[:20]))
    rec('2 범위 밖 ID 없음', set(vid) <= set(ids), '범위밖: ' + ','.join(sorted(set(vid) - set(ids))[:20]))
    dup = [e for e, c in collections.Counter(vid).items() if c > 1]
    rec('2 중복 ID 없음', not dup, str(dup[:10]))
    badv = [(r['effect_id'], r['verdict']) for r in vrows if r['verdict'] not in ('OK', 'FIX', 'ASK')]
    rec('3 verdict 값', not badv, str(badv[:5]))
    nomap = [r['effect_id'] for r in vrows if r['verdict'] == 'OK' and not r['clause_map'].strip()]
    rec('4 OK는 clause_map 있음', not nomap, str(nomap[:10]))
    badfix = [r['effect_id'] for r in vrows if r['verdict'] == 'FIX' and (not r['problem_codes'].strip() or not r['detail'].strip())]
    rec('4 FIX는 problem_codes·detail 있음', not badfix, str(badfix[:10]))
    badcode = [(r['effect_id'], r['problem_codes']) for r in vrows if r['problem_codes'].strip() and not set(c.strip() for c in r['problem_codes'].split(';')) <= CODES]
    rec('4 problem_codes 허용 값', not badcode, str(badcode[:5]))
    badask = [r['effect_id'] for r in vrows if r['verdict'] == 'ASK' and not r['detail'].strip()]
    rec('4 ASK는 detail 있음', not badask, str(badask[:10]))
    fixids = {r['effect_id'] for r in vrows if r['verdict'] == 'FIX'}
    # fixrows
    if os.path.exists(fp):
        fr = read(fp)
        rec('5 fixrows 헤더', fr[0] == FH, str(fr[0]))
        fids = {r[0] for r in fr[1:] if r}
    else:
        fr, fids = [FH], set()
        rec('5 fixrows 파일 있음', not fixids, 'FIX가 있는데 파일이 없음')
    rec('5 fixrows ID == FIX ID', fids == fixids, '차이: ' + ','.join(sorted(fids ^ fixids)[:20]))
    # fixrows를 check_order.py로 검사 (FIX ID만 담은 임시 원문)
    if fixids and os.path.exists(fp):
        with tempfile.TemporaryDirectory() as td:
            tmp = os.path.join(td, 'src.csv')
            with open(tmp, 'w', encoding='utf-8-sig', newline='') as f:
                w = csv.DictWriter(f, fieldnames=list(srcrows[0].keys()), lineterminator='\n')
                w.writeheader()
                for r in srcrows:
                    if r['effect_id'] in fixids:
                        w.writerow(r)
            p = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'check_order.py'), tmp, fp], capture_output=True, text=True)
            out = p.stdout.strip().splitlines()
            fails = [l for l in out if l.startswith('FAIL')]
            rec('6 fixrows가 check_order.py 통과', not fails, ' / '.join(fails[:5]) or p.stderr[-200:])
    n = collections.Counter(r['verdict'] for r in vrows)
    fail = 0
    for label, ok, detail in res:
        print(('PASS ' if ok else 'FAIL ') + label + ('' if ok else '  -> ' + detail))
        fail += not ok
    print('ID %d/%d, OK %d / FIX %d / ASK %d' % (len(set(vid) & set(ids)), len(ids), n['OK'], n['FIX'], n['ASK']))
    print('전체 통과' if not fail else 'FAIL %d개' % fail)
    return 1 if fail else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
