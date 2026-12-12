F=[
('X07156',1,'operation','modify_coin'),('X07156',1,'value','ap_coin=+1'),('X07156',1,'confidence','medium'),
('X07156',1,'condition','상성카드=미어캣선생'),('X07156',2,'condition','상성카드=미어캣선생'),
('X07178',1,'condition','상성카드=와일드엘프'),('X07178',2,'condition','상성카드=와일드엘프'),
('X07183',2,'condition','상성카드=하실바'),('X07185',2,'condition','상성카드=다크캣'),
('X07246',1,'condition','상성카드=치와'),('X07247',1,'condition','상성카드=알파'),('X07248',3,'condition','상성카드=민티카'),
('X07239',1,'operation','add_bonus_damage'),('X07239',1,'value','damage=+(자신 DP만큼 AP에 더해 공격);filter=피해량 가산'),
('X07529',1,'condition','상성카드=라의분신'),('X07529',2,'operation','modify_coin'),('X07529',2,'value','coin=+1'),('X07529',2,'confidence','medium'),
('X07681',2,'condition','상성카드=부패한버섯'),('X07681',3,'condition','상성카드=부패한버섯'),
('X07373',1,'duration','this_attack'),
('X07374',1,'operation','modify_stats'),('X07374',1,'value','ap=+1'),
('X07880',1,'value','자신을 파괴한 적 유닛 파괴'),('X07880',2,'value','아군 백필드 지형 1 파괴'),
('X06845',1,'value','자신을 파괴시킨 적군 유닛 1 파괴'),('X06845',2,'value','아군 백필드 지형 1 파괴'),
('X06750',1,'trigger','on_attack'),('X06750',1,'target','opponent'),('X06750',1,'value','to=아군 필드 다음 위치'),
('X06750',1,'condition','상대가 야수;상대 레벨 ≥ 자신 레벨;공격 피해 발생'),
]
ADD=[
('X07375',1,{'operation':'modify_stats','value':'ap=+1','condition':'상성카드=미니샌드웜','duration':'while_on_field','source_span':'AP+1','confidence':'low','trigger':'passive','target':'self'}),
('X07375',1,{'operation':'modify_coin','value':'coin_rate=+10%','condition':'상성카드=미니샌드웜','duration':'while_on_field','source_span':'10%','confidence':'low','trigger':'passive','target':'self'}),
]
F+=[
('X07898',1,'value','type=무소울;count=+2;when=next_turn'),
('X07903',2,'value','HP 직접 공격'),
('X08119',1,'operation','modify_stats'),('X08119',1,'value','ap=+1'),
('X08137',1,'value','(상대 공격 유닛 킬 수)'),
('X08138',1,'target','self'),('X08138',1,'condition','상성유닛=루와타'),
('X08227',2,'value','자신을 파괴시킨 상대 유닛 1 파괴'),
('X08249',2,'value','적 백필드 지형 중 유소울을 생성하지 않는 지형 1 파괴'),
('X08928',1,'value','적 백필드 지형 중 유소울을 생성하지 않는 지형 1 파괴'),
('X00059',1,'value','hp=+(파괴한 적 유닛의 HP)'),('X00059',1,'duration','this_attack'),
('X08854',1,'value','hp=+(파괴한 적 유닛의 HP)'),('X08854',1,'duration','this_attack'),
('X08988',1,'duration','this_attack'),
('X09017',1,'target','all_allies'),('X09017',1,'value','ap=+1;hp=+1'),('X09017',1,'condition','상성유닛=제물탐색자인 아군 유닛에게만 적용'),
]
F+=[('X09049',1,'target','opponent'),('X09050',1,'operation','modify_stats'),('X09050',1,'value','ap=+1'),('X09152',1,'value','skill=일반공격')]
