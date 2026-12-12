# 짧은 원문 눈 대조: 마법 176~240번째 (X03101~X03183) 정정 기록
F=[
('X03102','1',6,'all_allies'),('X03102','1',8,'status=행동불능'),
('X03104','1',8,'physical_damage=아군 유닛 1 AP'),
('X03116','1',8,'physical_damage=자신의 AP'),
('X03132','1',6,'all_allies'),('X03132','1',8,'symbol=coin_sign'),
('X03136','1',6,'enemy_field_unit_2'),('X03136','1',8,'hp=3'),('X03136','1',4,'필드 슬롯 번호 2번'),
('X03159','1',8,'card=순수한영혼'),
('X03165','1',6,'enemy_field_unit_1'),('X03165','1',8,'hp=-(아군 LP)'),
('X03173','1',7,'modify_lp'),('X03173','1',8,'lp=+아군 프론트 필드 남은 공간 수'),
('X03178','1',7,'set_stats'),('X03178','1',8,'dp=아군 유닛1 코인 수'),
]
DEL=[('X03169','2')]
ADD=[
('X03102',['아군적군 유니트 전체는 행동불능상태가 된다','activated','','','all_enemies','apply_status','status=행동불능','instant','high','눈대조 추가: 적군 쪽']),
('X03116',['적군 유닛 1,2는 자신의 AP로 물리데미지를 받는다','activated','','','enemy_field_unit_2','deal_damage','physical_damage=자신의 AP','instant','medium','눈대조 추가: 유닛 2 누락']),
('X03132',['아군과 적군의 모든 유니트는 코인기호가 반대로 변환된다','activated','','','all_enemies','flip_symbol','symbol=coin_sign','n_turns:1','high','눈대조 추가: 적군 쪽']),
('X03136',['필드번호가 2, 4번인 적군 유닛의 HP를 3 감소','activated','필드 슬롯 번호 4번','','enemy_field_unit_4','deal_damage','hp=3','instant','high','눈대조 추가: 4번 슬롯']),
('X03165',['적유닛 1,2의 HP- 아군 LP','activated','','','enemy_field_unit_2','modify_stats','hp=-(아군 LP)','n_turns:1','medium','눈대조 추가: 유닛 2']),
('X03178',['아군유닛1 ▼DP','activated','','','ally_field_unit_1','set_symbol','symbol=▼;filter=DP','n_turns:1','high','눈대조 추가: ▼ 기호']),
]
