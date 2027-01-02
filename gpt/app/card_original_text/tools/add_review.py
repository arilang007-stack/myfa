import sys,json
from pathlib import Path
p=Path("review_pending.json");j=json.loads(p.read_text()) if p.exists() else {}
d=json.load(sys.stdin)
assert set(d)==set(json.loads(Path("sheet_ids.json").read_text())), (set(d)^set(json.loads(Path("sheet_ids.json").read_text())))
for k,v in d.items():
 assert k not in j,k
 j[k]={"verified_original_text":v} if isinstance(v,str) else v
p.write_text(json.dumps(j,ensure_ascii=False,indent=2))
