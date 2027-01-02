import sys,json,glob,hashlib,os
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps,ImageEnhance
root=Path("repo/gpt/app/card_original_text")
target=("unreadable_review","unsegmented_review","missing_delimiter_review","ocr_review")
data={}
for p in sorted(root.glob("batch_*.json")):
 for cid,r in json.loads(p.read_text()).items():
  if r["review_status"] in target:
   data[cid]=r
reviewed=set()
for p in (root/"direct_review").glob("review_*.json"):
 reviewed.update(json.loads(p.read_text()))
if Path("review_pending.json").exists():
 reviewed.update(json.loads(Path("review_pending.json").read_text()))
ids=sorted((i for i in data if i not in reviewed), key=lambda i:(target.index(data[i]["review_status"]),i))
n=int(sys.argv[1]) if len(sys.argv)>1 else 8
chosen=ids[:n] if len(sys.argv)<3 else sys.argv[2:]
font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",22)
width=520; height=370; cols=4
out=Image.new("RGB",(width*cols,height*((len(chosen)+cols-1)//cols)), "#181818")
draw=ImageDraw.Draw(out)
for k,cid in enumerate(chosen):
 r=data[cid]; file=Path("repo/assets/cards")/(cid+".webp")
 b=file.read_bytes(); sha=hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()
 assert sha==r["image_blob_sha"],(cid,sha)
 img=Image.open(file).convert("RGB")
 # Show entire lower text region (including borders) at 2x native, with contrast normalization.
 # Original image available on demand, no generative enhancement.
 w,h=img.size
 x,y=((k%cols)*width,(k//cols)*height)
 c=img.crop((int(w*.075),int(h*.60),int(w*.96),h-5))
 c=ImageOps.autocontrast(c,cutoff=.3)
 c=c.resize((width-12,height-42),Image.Resampling.LANCZOS)
 out.paste(c,(x+6,y+30))
 draw.text((x+8,y+2),f"{cid} | {r['review_status'].replace('_review','')}",font=font,fill="white")
 print(cid,r["name"],r["source_template"],repr(r["raw_body_ocr"]),repr(r.get("original_text_candidate")))
out.save("review_sheet.png")
Path("sheet_ids.json").write_text(json.dumps(chosen))
