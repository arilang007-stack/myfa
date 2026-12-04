import csv, re, sys, collections
src, dst = sys.argv[1], sys.argv[2]
rows = list(csv.DictReader(open(src, encoding="utf-8-sig")))
F = ("효과문", "능력_규칙설명", "특수기술")
norm = lambda s: re.sub(r"[\s/]+", "", s or "")
groups = collections.OrderedDict()
for r in rows:
    if not any((r[f] or "").strip() for f in F):
        continue
    groups.setdefault(tuple(norm(r[f]) for f in F), []).append(r)
order = sorted(groups.values(), key=lambda g: (-len(g), g[0]["카드ID"]))
with open(dst, "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(["effect_id", "card_count", "card_types", "sample_card_id", "sample_name", "효과문", "능력_규칙설명", "특수기술", "card_ids"])
    for i, g in enumerate(order, 1):
        s = g[0]
        types = "/".join(sorted({r["종류"] for r in g}))
        w.writerow([f"X{i:05d}", len(g), types, s["카드ID"], s["이름"]] + [(s[k] or "").strip() for k in F] + [";".join(r["카드ID"] for r in g)])
print(len(rows), "cards ->", len(order), "unique effects")
print("top counts", [len(g) for g in order[:10]])
