# 원문 추출 자동 복구

작업용 컴퓨터가 초기화되어도 이 폴더의 확정된 manifest.json과 batch_*.json에서 완료 카드 ID를 읽어 중복 작업하지 않도록 구성했습니다. 원본 이미지의 Git blob SHA를 대조하며, 기존 DB와 게임에는 연결하지 않습니다.

1. 별도 임시 작업 디렉터리에서 이 폴더의 tools/bootstrap.sh를 가져와 실행합니다. 최신 chatgpt-engine 브랜치에서 기존 OCR 데이터를 복원하고 원본 이미지, 공식 Paddle OCR 모델, CPU 실행 환경을 준비합니다.
2. PYTHONPATH="$PWD/pydeps" OCR_WORKERS=6 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 python -u run_extract.py 600 을 실행합니다. 숫자는 한 번에 이어서 판독할 새 카드 수입니다. 프로세스가 진행 중이면 중복 실행하지 않습니다. 모든 성공 결과를 로컬 ocr_results.jsonl에 기록합니다.
3. python prepare_publish.py 를 실행해 publish_pending/에 새 JSON 파일과 manifest.json을 만듭니다. 기존 shard를 덮어쓰지 않습니다. 새 shard와 새 manifest만 최신 chatgpt-engine head에 추가합니다. GitHub API로 생성한 blob SHA를 로컬 해시와 대조하고 최신 head를 parent로 하는 커밋을 fast-forward 방식으로 적용합니다. main 및 강제 push 금지.
4. 원격 manifest에서 OCR 수와 shard 수/해시를 확인합니다. 확인되면 임시 pending_publish.json 및 publish_pending/을 지우고 repo를 새 branch head로 갱신합니다. 로컬 ocr_results.jsonl은 남겨도 이미 원격에 있는 ID가 중복 처리되지 않습니다.
5. 15,382장 완료 때까지 이어서 진행합니다. OCR 후보와 검수된 문구를 구분하며 판독 불명, 대괄호 인식 불완전, 실행 오류는 각각 별도로 표기합니다. 원문의 내용을 추측하여 채우지 않습니다.

검수 기준: 12장 수동 대조 결과는 verified_text.json에 있습니다. 구형 카드에서는 원본 프레임의 빈 텍스처를 빼는 대체 판독을 추가했고, 현대 카드나 비유닛은 원래 OCR과 국소 대비 개선 결과를 보존합니다. 모든 OCR 결과는 검수 전 후보입니다.
