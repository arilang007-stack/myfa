# (effect_id, effect_no, column, new_value[, expected_old])
F=[
('X00031',1,'target','opponent'),
('X00054',1,'target','self'),
('X00029',1,'target','opponent'),
('X00107',2,'value','ap=+(감소한 HP);hp=+(감소한 HP)'),
('X00130',1,'value','ap=+(레벨 차이);hp=+(레벨 차이)'),
('X00137',1,'condition','AP≥1; 자신과 같은 소속; 자신 제외'),
('X00137',2,'condition','AP≥1; 자신과 같은 소속; 자신 제외'),
('X00041',1,'operation','set_attack_power'),
('X00041',1,'value','AP+DP+HP 합계'),
('X00378',3,'target','self'),
]
F+=[
('X00449',1,'target','self'),
('X06706',1,'value','DP 무시, HP 직접 공격'),
('X06721',1,'value','상대 DP도 감소'),
('X06725',1,'value','자신 제외 아군 전체 능력치 원상복구'),
('X06775',1,'value','적 유닛 파괴'),
('X06718',1,'operation','set_stats'),
('X06718',1,'value','ap=0'),
('X06743',1,'operation','add_bonus_damage'),
('X06743',1,'value','damage=+(자신 DP만큼 AP에 더해 공격);filter=피해량 가산'),
('X00468',2,'target','self'),
]
# 신규 행: (effect_id, 기존행 복제 기준 effect_no, 필드 덮어쓰기)
ADD=[
('X06714',1,{'trigger':'passive','target':'self','operation':'modify_stats','value':'hp=+1','condition':'상성카드=거대새의알','duration':'while_on_field','source_span':'상성카드 : 거대새의알(HP+1)','confidence':'medium'}),
('X06714',1,{'trigger':'passive','target':'self','operation':'modify_stats','value':'ap=+1;hp=+1','condition':'상성카드=재생의열매','duration':'while_on_field','source_span':'재생의열매(AP+1,HP+1)','confidence':'medium'}),
]
F+=[('X06716',1,'operation','modify_stats'),('X06716',1,'value','hp=+1'),('X06716',1,'confidence','medium'),('X06716',1,'note','')]
ADD+=[('X06716',1,{'operation':'modify_coin','value':'coin_rate=+10%','source_span':'+10%','confidence':'medium','note':'% = 코인률(사용자 확정 12-12)'})]
F+=[
('X06793',1,'operation','set_stats'),('X06793',1,'value','ap=0'),
('X06794',1,'target','all_allies'),('X06794',1,'condition','상성유닛=산타걸인 아군 유닛에게만 적용'),('X06794',2,'condition','상성유닛=산타걸'),
('X06828',1,'condition','상성유닛=악령의군주'),('X06828',2,'target','all_allies'),('X06828',2,'condition','상성유닛=악령의군주인 아군 유닛에게만 적용'),
('X06929',1,'condition','상성유닛=스타시커A'),
('X06929',2,'target','all_allies'),('X06929',2,'condition','상성유닛=스타시커A인 아군 유닛에게만 적용'),
('X06929',3,'target','all_allies'),('X06929',3,'condition','상성유닛=스타시커A인 아군 유닛에게만 적용'),
('X07071',1,'operation','modify_stats'),('X07071',1,'value','ap=+1'),
('X07073',1,'operation','modify_stats'),('X07073',1,'value','ap=+1'),
('X07082',1,'condition','상성카드=지니스'),
('X07083',1,'condition','상성카드=크루세이더'),
]
ADD+=[
('X06986',1,{'operation':'modify_coin','value':'ap_coin=+1','source_span':'AC+1','confidence':'medium'}),
('X07003',1,{'operation':'modify_coin','value':'ap_coin=+2','source_span':'AC+2','confidence':'medium'}),
]
