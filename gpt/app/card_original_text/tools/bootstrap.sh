#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -d repo/.git ]; then
  git clone --depth=1 --filter=blob:none --sparse -b chatgpt-engine https://github.com/arilang007-stack/myfa.git repo
  git -C repo sparse-checkout set gpt/app/card_original_text engine/data assets/cards
else
  git -C repo fetch --depth=1 origin chatgpt-engine
  git -C repo checkout --detach FETCH_HEAD
fi
for f in run_extract.py prepare_publish.py; do cp "repo/gpt/app/card_original_text/tools/$f" "$f"; done
mkdir -p models/korean_ppocrv5 models/atlases
for f in inference.json inference.pdiparams inference.yml; do
  if [ ! -s "models/korean_ppocrv5/$f" ]; then curl -fsSL --retry 2 --max-time 180 "https://huggingface.co/PaddlePaddle/korean_PP-OCRv5_mobile_rec/resolve/main/$f" -o "models/korean_ppocrv5/$f"; fi
done
for f in 030_2850x810.webp 033_2850x810.webp; do
  if [ ! -s "models/atlases/$f" ]; then git -C repo show "HEAD:assets/ui/Global/$f" > "models/atlases/$f"; fi
done
if [ ! -d pydeps/paddle ]; then python -m pip install --no-cache-dir --target "$PWD/pydeps" paddlepaddle==3.2.2 opencv-python-headless pyyaml; fi
echo "Ready. Run the checkpointed extractor with 600-1000 cards per batch:"
echo 'PYTHONPATH="$PWD/pydeps" OCR_WORKERS=6 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 python -u run_extract.py 600'
