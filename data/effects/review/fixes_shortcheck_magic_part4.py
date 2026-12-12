# 짧은 원문 눈 대조: 마법 306~365번째 (X03276~X03354) 정정 기록
F=[
('X03293','1',7,'modify_lp'),('X03293','1',8,'lp=0;when=전투턴'),('X03293','2',7,'modify_lp'),('X03293','2',8,'lp=+(상대 LP 감소량)'),
('X03296','2',7,'modify_lp'),('X03296','2',8,'lp=+소각된 지형 수'),
('X03318','2',7,'modify_lp'),('X03318','2',8,'lp=-2'),
('X03305','1',7,'modify_lp'),('X03305','1',8,'lp=-(아군 장비능력 유닛 수);min=0;when=전투턴'),
('X03340','1',6,'own_player'),('X03340','1',7,'modify_lp'),('X03340','1',8,'lp=+2'),
('X03300','3',8,'type=유소울;count=이동 유닛의 유소울 수'),
('X03312','1',7,'change_race'),('X03312','1',8,'race=야수능력'),
('X03316','1',8,'staged=턴 수 일의 자리 숫자;stats=AP,DP'),
('X03342','1',8,'staged=적군 유닛1 카드 이름 글자 수'),
('X03353','1',8,'staged=적군 유닛1 HP;stat=HP;order=적군 맨 뒤부터'),
('X03329','1',7,'set_symbol'),('X03329','1',8,'symbol=-;filter=DP'),
('X03329','2',7,'set_symbol'),('X03329','2',8,'symbol=▼;filter=HP'),
('X03330','3',6,'own_player'),('X03330','3',7,'remove_soul'),('X03330','3',8,'type=무소울;count=-(이동 유닛 레벨);when=next_turn'),
]
DEL=[]  # 처음 적용 때 X03293 1번 행(조건 문구뿐인 행)을 지우고 2·3번을 1·2번으로 당김
ADD=[
('X03340',['아군 적군 LP + 2','activated','','','enemy_player','modify_lp','lp=+2','instant','high','눈대조 추가: 적군 쪽']),
('X03330',['적군 증가','turn_start','','','enemy_player','generate_soul','type=무소울;count=+(이동 유닛 레벨);when=next_turn','instant','medium','눈대조 추가: 적군 무소울 증가']),
]
