# 원본 카드 문구 추출 (웹 표시 보류)

원본 이미지의 대괄호 안에 인쇄된 카드 고유 문구를 별도 추출한 결과입니다. 기존 게임 데이터와 엔진은 변경하지 않습니다.

- `manifest.json`: 대상 15,382장, 원본 Git 커밋, 처리 수·검수 상태·진행 상황
- `batch_NNNN.json`: 카드 ID별 OCR 원문(body), 대괄호 문구 후보, 신뢰도, 원본 이미지 blob SHA 및 검수 상태. 이미지 하단의 인쇄된 줄바꿈을 보존합니다.
- `verified_text.json`: 원본 이미지에서 직접 대조한 문구. 보기 편하게 줄바꿈만 자연스럽게 연결했습니다.
- `review_status`: manually_verified만 직접 확인한 문구입니다. ocr_review는 대괄호 문구 후보, missing_delimiter_review는 종료 기호 누락, unsegmented_review는 문구 시작 위치 미확정, unreadable_review는 판독 미확정입니다. **OCR 신뢰도가 높아도 정확한 원문으로 확정하지 않습니다.**
- OCR: 원본 카드 템플릿별 인쇄 줄 간격 분리, 공식 PaddlePaddle korean_PP-OCRv5_mobile_rec 인식, 저신뢰 줄 대비 개선 재인식. 대체 후보를 보존하고 임의 문구 생성/보완은 하지 않습니다.

실제 UI는 승인 후 검수 상태를 기준으로 별도 연결해야 합니다.
