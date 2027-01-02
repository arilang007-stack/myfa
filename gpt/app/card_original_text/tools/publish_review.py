import json,hashlib,sys,datetime
from pathlib import Path
root=Path("repo/gpt/app/card_original_text")
target=("unreadable_review","unsegmented_review","missing_delimiter_review","ocr_review")
records={}
for p in sorted(root.glob("batch_*.json")):
 for cid,r in json.loads(p.read_text()).items():
  if r["review_status"] in target: records[cid]=r
base_manifest=json.loads((root/'manifest.json').read_text())
prior_verified=base_manifest['manual_verified_count']
total=base_manifest['total_source_cards']
assert len(records)+prior_verified==total,(len(records),prior_verified,total)
assert prior_verified==12,prior_verified
out=root/"direct_review";out.mkdir(exist_ok=True)
old=set()
for p in out.glob("review_*.json"): old.update(json.loads(p.read_text()))
pending=json.loads(Path("review_pending.json").read_text())
assert not (set(pending)&old)
assert set(pending)<=set(records)
for cid,r in pending.items():
 src=records[cid]
 assert r.get("verified_original_text") or r.get("review_result") in ("no_printed_lore","still_unclear")
 b=(Path("repo/assets/cards")/(cid+".webp")).read_bytes()
 sha=hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()
 assert sha==src["image_blob_sha"]
 r.update({"name":src["name"],"image_blob_sha":sha,"prior_status":src["review_status"],"review_method":"direct_visual_source_image","review_result":r.get("review_result","verified")})
index=max([int(p.stem.split("_")[-1]) for p in out.glob("review_*.json")]+[0])+1
dest=out/f"review_{index:04}.json"
dest.write_text(json.dumps(pending,ensure_ascii=False,indent=2)+"\n")
all_records={}
for p in sorted(out.glob("review_*.json")):
 d=json.loads(p.read_text()); assert not(set(d)&set(all_records)); all_records.update(d)
from collections import Counter
counts=Counter(r["review_result"] for r in all_records.values())
counts["verified"]+=prior_verified
manifest={"target":total,"checked":len(all_records)+prior_verified,"remaining":total-len(all_records)-prior_verified,"prior_manually_verified":prior_verified,"new_direct_review_count":len(all_records),"review_result_counts":dict(counts),"by_original_status":dict(Counter(r["prior_status"] for r in all_records.values())),"source_commit":"9aa0f98950b8f261e29dedd281415e89ee354518","method":"Direct visual review of exact card image; OCR candidates unchanged. Only review_result=verified is confirmed text. Credits separate. No game application."}
(out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
print(dest,manifest)
