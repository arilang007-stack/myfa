# 짧은 원문 눈 대조: 마법 241~305번째 (X03184~X03275) 정정 기록
F=[
('X03197','1',7,'modify_lp'),('X03197','1',8,'lp=-1'),('X03197','2',7,'modify_lp'),('X03197','2',8,'lp=-1'),
('X03203','3',8,'type=무소울;count=+1;when=next_turn'),
('X03219','1',6,'game'),('X03219','1',7,'modify_game_turn'),('X03219','1',8,'turn=+4;when=next_turn'),
('X03239','2',6,'game'),('X03239','2',7,'modify_game_turn'),('X03239','2',8,'turn=-1'),
('X03220','1',7,'set_symbol'),
('X03224','1',8,'physical_damage=적군 최고 AP'),('X03224','2',8,'physical_damage=적군 최고 AP'),
('X03199','3',8,'physical_damage=2'),
('X03233','1',8,'staged=아군 야수1 코인 수'),('X03233','2',8,'staged=아군 야수1 코인 수'),
('X03250','2',8,'hp=소각된 유닛 수'),
('X03244','1',6,'ally_field_unit_3'),('X03244','2',6,'enemy_field_unit_3'),
('X03269','1',6,'enemy_field_unit_1'),('X03269','1',8,'ap=0;dp=0'),
('X03269','2',6,'enemy_field_unit_1'),('X03269','2',8,'hp=+(감소한 AP+DP 합)'),
('X03192','1',8,'type=무소울;count=남은 무소울;when=next_turn'),
]
DEL=[]
ADD=[
('X03269',['적군 유닛 1,2,3 AP DP =0','activated','','','enemy_field_unit_2','set_stats','ap=0;dp=0','n_turns:1','high','눈대조 추가: 유닛 2']),
('X03269',['적군 유닛 1,2,3 AP DP =0','activated','','','enemy_field_unit_3','set_stats','ap=0;dp=0','n_turns:1','high','눈대조 추가: 유닛 3']),
('X03269',['AP DP 감소수치만큼 HP가 증가','activated','','','enemy_field_unit_2','modify_stats','hp=+(감소한 AP+DP 합)','n_turns:1','medium','눈대조 추가: 유닛 2']),
('X03269',['AP DP 감소수치만큼 HP가 증가','activated','','','enemy_field_unit_3','modify_stats','hp=+(감소한 AP+DP 합)','n_turns:1','medium','눈대조 추가: 유닛 3']),
('X03192',['무소울수 이하 남은 유소울을 아군 다음턴에 더한다','activated','','','own_player','generate_soul','type=유소울;count=남은 유소울(남은 무소울 수 이하까지);when=next_turn','instant','medium','눈대조 추가: 유소울 몫']),
]
