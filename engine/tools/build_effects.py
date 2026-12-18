# effects_unique.csv + effects_master.csv -> engine/data/effects.json  {카드ID: [[trigger, condition, target, operation, value, duration], ...]}
import csv, json, collections
U = csv.DictReader(open('data/effects/effects_unique.csv', encoding='utf-8-sig'))
M = collections.defaultdict(list)
for r in csv.DictReader(open('data/effects/effects_master.csv', encoding='utf-8')):
    M[r['effect_id']].append(r)
out = collections.defaultdict(list)
for u in U:
    rows = sorted(M[u['effect_id']], key=lambda r: int(r['effect_no'] or 0))
    for c in u['card_ids'].split(';'):
        c = c.strip()
        for r in rows:
            if r['operation'] in ('none', 'cosmetic'): continue
            out[c].append([r['trigger'], r['condition'], r['target'], r['operation'], r['value'], r['duration'], r['effect_id']])
json.dump(out, open('engine/data/effects.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'cards', sum(map(len, out.values())), 'rows')
