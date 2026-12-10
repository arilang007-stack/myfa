# 남은 120 ID 재작업 (Opus, 2026-12-10) — 1/3
# 형식: (effect_id, source_span, condition, target, operation, value, duration, confidence, note)
# trigger는 전부 activated(마법), cost는 빈칸. effect_no는 ID 안에서 순서대로 매김.
A = 'all_allies'; E = 'all_enemies'
R = [
# X03189 반복되는형상
('X03189','레벨만큼 AP 증가 후 행동가능이 되고','아군 필드 유닛 중 레벨 ≤ 아군 핸드 카드 수',A,'modify_stats','ap=+자신의 레벨','n_turns:1','high',''),
('X03189','레벨만큼 AP 증가 후 행동가능이 되고','아군 필드 유닛 중 레벨 ≤ 아군 핸드 카드 수',A,'remove_status','status=행동불능(행동가능으로)','instant','medium',''),
('X03189','그 외 아군 유닛은 행동불능이 된다','레벨 > 아군 핸드 카드 수인 아군 유닛',A,'apply_status','status=행동불능','n_turns:1','high',''),
# X03209 슈팅파이어
('X03209','아군장비 lv1유닛은 파이어에로우','아군 필드 장비능력 1레벨 유닛(행동불능 유닛 포함)',A,'transform_card','card=파이어애로우(마법)','instant','medium','해당 유닛은 소멸하고 마법으로 바뀜'),
('X03209','lv2유닛은 파이어볼이 되고','아군 필드 장비능력 2레벨 유닛(행동불능 유닛 포함)',A,'transform_card','card=파이어볼(마법)','instant','medium','해당 유닛은 소멸하고 마법으로 바뀜'),
('X03209','파이어애로우 : 적 1,2 HP 2 데미지','생성된 파이어애로우 발동','enemy_field_unit_1','deal_damage','hp=2','instant','medium','파이어애로우 효과(적 1,2)'),
('X03209','파이어애로우 : 적 1,2 HP 2 데미지','생성된 파이어애로우 발동','enemy_field_unit_2','deal_damage','hp=2','instant','medium',''),
('X03209','파이어볼 : 적 1,2,3 HP 2 데미지','생성된 파이어볼 발동','enemy_field_unit_1','deal_damage','hp=2','instant','medium','파이어볼 효과(적 1,2,3)'),
('X03209','파이어볼 : 적 1,2,3 HP 2 데미지','생성된 파이어볼 발동','enemy_field_unit_2','deal_damage','hp=2','instant','medium',''),
('X03209','파이어볼 : 적 1,2,3 HP 2 데미지','생성된 파이어볼 발동','enemy_field_unit_3','deal_damage','hp=2','instant','medium',''),
# X03211 마법봉인
('X03211','아군 필드유닛 1의 레벨 이하인 적필드마법 1을 적 핸드 빈공간으로 이동시킨다','아군 백필드 생성 유소울이 모두 물소울; 적 필드 마법1 레벨 ≤ 아군 필드 유닛1 레벨','enemy_field_unit_1','move_card','card=적 필드 마법1;destination=적 핸드 빈공간','instant','medium','대상은 적 필드의 첫 번째 마법 카드'),
# X03242 버닝스크롤
('X03242','적필드 마법1을 "파이어볼"로 교체한다','아군 백필드 생성 유소울이 모두 불소울; 적 필드 마법1 레벨 ≤ 아군 필드 유닛1 AP','enemy_field_unit_1','transform_card','card=적 필드 마법1→파이어볼','instant','medium','대상은 적 필드의 첫 번째 마법 카드'),
# X03245 솔믹싱
('X03245','그 수만큼 각자 전투턴 빛소울 보유','','own_player','generate_soul','light_soul=아군·적군 남은 무소울 합;timing=전투턴','instant','medium',''),
('X03245','그 수만큼 각자 전투턴 빛소울 보유','','enemy_player','generate_soul','light_soul=아군·적군 남은 무소울 합;timing=전투턴','instant','medium',''),
# X04564 페어리레이지
('X04564','아군 다음턴 LP증가','','own_player','modify_lp','lp=+아군 필드 킬 있는 페어리 종족 유닛 수;when=다음턴','n_turns:1','medium','다음턴에 적용'),
('X04564','적군 다음턴 무소울 감소','','enemy_player','remove_soul','no_soul=-아군 필드 킬 있는 페어리 종족 유닛 수;when=다음턴','n_turns:1','medium','다음턴에 적용'),
# X04681 치열한혈투
('X04681','공격코인기호를 ×C1으로 변경','',A,'modify_coin','attack_coin_symbol=×C1','n_turns:1','high','아군 필드 유닛 전체'),
('X04681','공격코인기호를 ×C1으로 변경','',E,'modify_coin','attack_coin_symbol=×C1','n_turns:1','high','적군 필드 유닛 전체'),
('X04681','방어무시기술 부여','',A,'grant_skill','skill=방어무시','n_turns:1','high',''),
('X04681','방어무시기술 부여','',E,'grant_skill','skill=방어무시','n_turns:1','high',''),
# X04683 공성전략수립
('X04683','유닛 1에게 투석기 장착','아군 필드 유닛 중 레벨 = 아군 백필드 요새 지형 수인 유닛1',A,'equip_card','item=투석기;count=1','while_equipped','medium',''),
('X04683','백필드 요새 1 파괴','조건 유닛이 없어도 파괴','ally_backfield_terrain','destroy','terrain=요새;count=1','instant','high',''),
# X04684 검문
('X04684','적 필드 유닛1을 농민으로 교체','적 필드 유닛1 유지비 > 아군 필드 노블 소속 유닛1 유지비','enemy_field_unit_1','transform_card','card=농민','instant','medium',''),
('X04684','노블소속 유닛1의 킬수만큼 유지턴을 지닌 하급분노상태 부여','위 교체가 일어난 경우','enemy_field_unit_1','apply_status','status=하급분노;turns=아군 노블 소속 유닛1 킬수','variable_turns','medium','유지턴이 킬수로 정해짐'),
# X04686 이오포획
('X04686','자신 코인수만큼 DP가 감소','',A,'modify_stats','dp=-각 유닛 자신의 코인 수','n_turns:1','high',''),
('X04686','DP가 감소한 유닛수만큼의 적 필드 유닛에게 방어이용기술을 부여','',E,'grant_skill','skill=방어이용;count=DP가 감소한 아군 유닛 수;order=적 필드 유닛1부터','n_turns:1','medium',''),
# X04693 좀비생산
('X04693','레벨 차이만큼 적 필드 유닛 1부터 좀비로 교체','',E,'transform_card','card=좀비;count=|좀비생산 레벨-적 필드 마법1 레벨|;order=적 필드 유닛1부터','instant','medium',''),
# X04696 솔깃한제안
('X04696','아군 핸드 유닛 1의 유지비로 적 핸드 유닛 전체 HP감소','','enemy_hand_all','modify_stats','hp=-아군 핸드 유닛1 유지비;filter=유닛','hand_then_1turn','medium','핸드 유닛 스탯 변경'),
('X04696','적 핸드 유닛 1의 유지비로 아군 핸드 유닛 전체 AP감소','','ally_hand_all','modify_stats','ap=-적 핸드 유닛1 유지비;filter=유닛','hand_then_1turn','medium','핸드 유닛 스탯 변경'),
# X04697 첩보원의귀환
('X04697','적핸드 첩보원의귀환 이름카드 1을 아군 필드 맨 뒤에 행동불능 이동','적 핸드에 첩보원의귀환 이름 카드 존재','last_ally_field_unit','move_card','card=적 핸드 첩보원의귀환 이름 카드1;status=행동불능','instant','high',''),
('X04697','적핸드 유닛/마법 중 최고레벨 카드 1의 이름을 첩보원의귀환으로 변경','위 이동 실패시','enemy_hand_card_one','other','change_name=첩보원의귀환;card=적 핸드 유닛·마법 중 최고 레벨 1','permanent','medium','핸드 카드 변경은 지속(사용자 확인 원칙)'),
# X04700 사냥감포착
('X04700','아군 필드 유닛 수와 같은 슬롯의 적 필드 유닛을 행동불능 상태인 사냥감포착 카드로 교체','',E,'transform_card','card=사냥감포착;slot=아군 필드 유닛 수;status=행동불능','instant','medium','대상 슬롯 번호 = 아군 필드 유닛 수'),
# X04701 페어리소환
('X04701','아군 남은 숲소울수만큼 아군 필드 페어리 종족 유닛 전체 AP/HP 증가','아군 필드 페어리 종족 유닛',A,'modify_stats','ap=+아군 남은 숲소울 수;hp=+아군 남은 숲소울 수','n_turns:1','high',''),
# X04702 숲의선택
('X04702','무소울이 없는 유닛의 AP=0','무소울이 없는 유닛',A,'set_stats','ap=0','n_turns:1','high','아군'),
('X04702','무소울이 없는 유닛의 AP=0','무소울이 없는 유닛',E,'set_stats','ap=0','n_turns:1','high','적군'),
('X04702','유소울이 없는 유닛의 HP=0','유소울이 없는 유닛',A,'set_stats','hp=0','n_turns:1','high','아군'),
('X04702','유소울이 없는 유닛의 HP=0','유소울이 없는 유닛',E,'set_stats','hp=0','n_turns:1','high','적군'),
# X04703 기사단돌격
('X04703','적필드 유닛 1부터 방체 단계별 3데미지','',E,'deal_damage','dp_hp_step=3;order=적 필드 유닛1부터','instant','medium','데미지가 소진될 때까지 앞에서부터'),
('X04703','아군 남은 금속소울만큼 필드 빈공간에 기사단돌격 행동불능으로 소환','','ally_empty_slot','create_card','card=기사단돌격;count=min(아군 남은 금속소울, 필드 빈공간);status=행동불능','instant','medium',''),
('X04703','남은 금속소울은 모두 소각','소환 후','own_player','remove_soul','soul=금속(남은 전부)','instant','high',''),
('X04703','소환된 수만큼 아군 덱 맨위 카드 삭제','','own_player','destroy','card=아군 덱 맨 위;count=소환된 수;삭제=게임에서 제외','instant','high','삭제 카드는 소각장에 가지 않음'),
# X04704 기사단심문
('X04704','적필드 유닛수보다 많으면 적필드카드1 파괴','아군 길단 소속 유닛 수 > 적 필드 유닛 수','enemy_field_unit_1','destroy','card=적 필드 카드1','instant','medium','아군 필드 길단 소속 1 이상 필요'),
('X04704','같으면 아군필드 길단소속 유닛은 그 수만큼 각각 공체 증가','아군 길단 소속 유닛 수 = 적 필드 유닛 수',A,'modify_stats','ap=+길단 소속 유닛 수;hp=+길단 소속 유닛 수;filter=길단 소속','n_turns:1','medium',''),
('X04704','적으면 적 핸드카드1 파괴','아군 길단 소속 유닛 수 < 적 필드 유닛 수','enemy_hand_card_one','destroy','card=적 핸드 카드1','instant','medium',''),
# X04707 유사인종군단
('X04707','1부터 순서대로 훈련상태를 2턴간 부여한다','아군 필드 자이언트·놀·고블린 종족 유닛',A,'apply_status','status=훈련;order=필드 유닛1부터','n_turns:2','high','훈련: 필드 훈련 상태 유닛 수만큼 공방체 증가(순서 효과)'),
# X04708 시련의전날
('X04708','공방체가 +1이 되고','아군 필드 일반공격 유닛',A,'modify_stats','ap=+1;dp=+1;hp=+1','n_turns:1','high',''),
('X04708','코인확률이 +10%가 된다','아군 필드 일반공격 유닛',A,'modify_coin','coin_rate=+10%','n_turns:1','high',''),
# X04709 깜짝시험
('X04709','깜짝시험을 제외한 맨 위 마법 1을 상대 필드 맨 뒤에 행동불능으로 소환','아군 소각장 맨 위 마법1(깜짝시험 제외)','last_enemy_field_unit','create_card','card=아군 소각장 맨 위 마법1;status=행동불능','instant','medium','아군 소각장 → 적 필드 맨 뒤'),
('X04709','깜짝시험을 제외한 맨 위 마법 1을 상대 필드 맨 뒤에 행동불능으로 소환','적군 소각장 맨 위 마법1(깜짝시험 제외)','last_ally_field_unit','create_card','card=적군 소각장 맨 위 마법1;status=행동불능','instant','medium','적군 소각장 → 아군 필드 맨 뒤'),
('X04709','마법이 소환된 슬롯 번호만큼 다음턴 무소울 감소','마법 효과와 상관없이 발동시','own_player','remove_soul','no_soul=-아군 소각장 마법이 소환된 슬롯 번호;when=다음턴','n_turns:1','medium',''),
('X04709','마법이 소환된 슬롯 번호만큼 다음턴 무소울 감소','마법 효과와 상관없이 발동시','enemy_player','remove_soul','no_soul=-적군 소각장 마법이 소환된 슬롯 번호;when=다음턴','n_turns:1','medium',''),
# X04710 유급
('X04710','자신의 유소울 수로 AP가 감소','',A,'modify_stats','ap=-각 유닛 자신의 유소울 수','n_turns:1','high','아군'),
('X04710','자신의 유소울 수로 AP가 감소','',E,'modify_stats','ap=-각 유닛 자신의 유소울 수','n_turns:1','high','적군'),
('X04710','무소울 수로 HP가 감소한다','',A,'modify_stats','hp=-각 유닛 자신의 무소울 수','n_turns:1','high','아군'),
('X04710','무소울 수로 HP가 감소한다','',E,'modify_stats','hp=-각 유닛 자신의 무소울 수','n_turns:1','high','적군'),
# X04711 마법따라하기
('X04711','아군 핸드 빛속성 마법 1을 적 필드 맨 위로 이동','','enemy_field_unit_1','move_card','card=아군 핸드 빛속성 마법1;destination=적 필드 맨 앞','instant','medium','"맨 위"=적 필드 1번 위치로 해석'),
('X04711','적필드 카드를 앞에서부터 이동시킨 빛속성 마법으로 교체','',E,'transform_card','card=이동시킨 빛속성 마법;count=min(아군 필드 마법학교 소속 유닛 수,2);order=앞에서부터','instant','medium',''),
# X04712 일족의유지
('X04712','아군 필드 뱀파이어종족 유닛 1의 AP/HP에 아군 핸드 뱀파이어종족 유닛 수를 곱한다','아군 핸드 뱀파이어 종족 유닛 1 이상',A,'modify_stats','ap=×아군 핸드 뱀파이어 유닛 수;hp=×같은 수;filter=뱀파이어 종족 유닛1','n_turns:1','medium',''),
('X04712','필드 뱀파이어종족 유닛 1이 파괴','아군 핸드 뱀파이어 종족 유닛 없음',A,'destroy','filter=아군 필드 뱀파이어 종족 유닛1','instant','high',''),
# X04713 영혼거래
('X04713','앞 슬롯에 위치하는 아군 유닛 전체는 호러네크리스를 장착','아군 필드 네크로멘서 소속 유닛1보다 앞 슬롯',A,'equip_card','item=호러네크리스','while_equipped','high',''),
('X04713','뒷슬롯에 위치하는 아군 유닛 전체는 네크로로아 장착','아군 필드 네크로멘서 소속 유닛1보다 뒷 슬롯',A,'equip_card','item=네크로로아','while_equipped','high',''),
# X04714 악마의유혹
('X04714','자신 킬수별로 지정된 데몬 종족 유닛으로 교체','적 필드 유닛, 대상 수 = 아군 필드 데몬 종족 수 절반(올림)',E,'transform_card','kill0~2=기월락;kill3+=데몬;count=ceil(아군 데몬 수/2)','instant','medium',''),
('X04714','소각장 스페셜 데몬마법1 소각후 대상1증가','아군 필드가 모두 데몬 종족','ally_discard_pile','discard_card','card=스페셜 데몬 마법1;effect=교체 대상 +1','instant','medium',''),
# X04717 리자드군양성
('X04717','리자드종족 유닛 1의 AP로 적 필드 유닛1 HP데미지','','enemy_field_unit_1','deal_damage','hp=아군 필드 리자드 유닛1 AP','instant','high',''),
('X04717','리자드 유닛 2의 AP로 적 필드 유닛 2 방체 단계별 데미지','','enemy_field_unit_2','deal_damage','dp_hp_step=아군 필드 리자드 유닛2 AP','instant','high',''),
('X04717','리자드 유닛 3의 AP로 적 필드 유닛 3 공방체 단계별 데미지','','enemy_field_unit_3','deal_damage','ap_dp_hp_step=아군 필드 리자드 유닛3 AP','instant','high',''),
# X04718 엘프의심판
('X04718','엘프 종족 유닛 수와 같은 슬롯의 적 필드 유닛 행동불능','배틀 필드의 적 유닛은 제외',E,'apply_status','status=행동불능;slot=아군 필드 엘프 종족 유닛 수','n_turns:1','medium',''),
('X04718','해당 유닛 레벨만큼 아군 필드 엘프 종족 유닛 AP증가','아군 필드 엘프 종족 유닛',A,'modify_stats','ap=+행동불능된 적 유닛 레벨','n_turns:1','medium',''),
# X04720 치열한백병전
('X04720','솔져 소속 유닛 수로 적 필드 유닛 전체 방체 단계별 데미지','',E,'deal_damage','dp_hp_step=아군 필드 솔져 소속 유닛 수','instant','high',''),
('X04720','아군 핸드 솔져 소속 유닛 수로 적 필드 유닛 전체 AP 감소','',E,'modify_stats','ap=-아군 핸드 솔져 소속 유닛 수','n_turns:1','high',''),
# X04721 궁병양성
('X04721','아군 필드 2레벨 이하 휴먼종족 유닛 전체에게 크로스보우 장착','아군 필드 2레벨 이하 휴먼 종족 유닛',A,'equip_card','item=크로스보우','while_equipped','high',''),
# X04723 놀의집단성
('X04723','아군 필드 놀종족 유닛수만큼 공체 코인수가 증가','아군 필드 놀 종족 유닛',A,'modify_coin','ap_coin=+아군 필드 놀 수;hp_coin=+아군 필드 놀 수','n_turns:1','medium',''),
('X04723','아군 필드 놀종족 유닛이 2이상이면 적 필드 유닛 전체 공방체 -1','아군 필드 놀 종족 2 이상',E,'modify_stats','ap=-1;dp=-1;hp=-1','n_turns:1','high',''),
]
