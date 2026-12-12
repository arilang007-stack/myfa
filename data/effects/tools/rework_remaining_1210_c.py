# 남은 120 ID 재작업 (Opus, 2026-12-10) — 3/3
A = 'all_allies'; E = 'all_enemies'
R = [
# X05084 무정부상태
('X05084','적 필드 특수능력 보유유닛 적 특수능력 보유 유닛 수만큼 AP감소','적 필드 특수능력 보유 유닛',E,'modify_stats','ap=-적 필드 특수능력 보유 유닛 수','n_turns:1','medium',''),
('X05084','혼란공격부여','적 필드 특수능력 보유 유닛',E,'grant_skill','skill=혼란공격','n_turns:1','medium',''),
('X05084','적 일반공격 유닛 일반공격 유닛 수만큼 AP 증가','적 필드 일반공격 유닛',E,'modify_stats','ap=+적 필드 일반공격 유닛 수','n_turns:1','medium',''),
# X05086 스톤스피어
('X05086','적 필드 유닛 1에게 아군 백필드 Lp=1 대지지형수에서 적군 필드 카드수를 뺀 만큼 물리데미지','','enemy_field_unit_1','deal_damage','physical=아군 백필드 LP1 대지지형 수-적 필드 카드 수','instant','high',''),
('X05086','적 필드 유닛 2에게 해당 수치 절반(올림)만큼 물리데미지','','enemy_field_unit_2','deal_damage','physical=ceil(위 수치/2)','instant','high',''),
# X05087 고지점령
('X05087','보유 중인 상태가 1개인 유닛은 AP,DP -3','적 필드 유닛 중 상태 1개',E,'modify_stats','ap=-3;dp=-3','n_turns:1','high',''),
('X05087','2개인 유닛은 AP,DP,HP-3','상태 2개',E,'modify_stats','ap=-3;dp=-3;hp=-3','n_turns:1','high',''),
('X05087','3개인 유닛은 행동불능','상태 3개',E,'apply_status','status=행동불능','n_turns:1','high',''),
# X05088 밀려드는후회
('X05088','적 필드 유닛 1의 AP 절반(올림) 수치로 해당 유닛 제외한 적 필드 유닛 전체 AP,DP 감소','적 필드 유닛1 제외',E,'modify_stats','ap=-ceil(적 필드 유닛1 AP/2);dp=-같은 값','n_turns:1','high',''),
# X05089 신전의기적
('X05089','아군 필드 빛속성 유닛 1,2에게 중급강화','아군 필드에 클레릭·프리스트 소속 1 이상; 아군이 모두 프리스트 소속이 아님',A,'apply_status','status=중급강화(AP/HP+2 DP+1);filter=빛속성 유닛1,2','n_turns:1','medium',''),
('X05089','적 필드 유닛 1,2에게 중급블라인드 상태를 1턴씩 부여','같은 조건','enemy_field_unit_1','apply_status','status=중급블라인드(AP-4)','n_turns:1','high',''),
('X05089','적 필드 유닛 1,2에게 중급블라인드 상태를 1턴씩 부여','같은 조건','enemy_field_unit_2','apply_status','status=중급블라인드(AP-4)','n_turns:1','high',''),
('X05089','아군 필드 빛속성 유닛1,2 중급강화','아군 필드 유닛이 모두 프리스트 소속',A,'apply_status','status=중급강화;filter=빛속성 유닛1,2','n_turns:2','medium',''),
('X05089','적 필드 유닛 전체 천벌, 중급블라인드 상태를 2턴씩 부여','아군 필드 유닛이 모두 프리스트 소속',E,'apply_status','status=천벌(킬수로 공방체 나눔)','n_turns:2','high',''),
('X05089','적 필드 유닛 전체 천벌, 중급블라인드 상태를 2턴씩 부여','아군 필드 유닛이 모두 프리스트 소속',E,'apply_status','status=중급블라인드(AP-4)','n_turns:2','high',''),
# X05090 길들이기
('X05090','속박상태 1턴 부여','적 필드 유닛1이 야수능력이고 레벨 ≤ 아군 남은 빛소울','enemy_field_unit_1','apply_status','status=속박','n_turns:1','high','속박: 매턴 소울코스트시 상대 필드 맨 뒤로 이동'),
('X05090','아군 필드 다음 위치로 이동','같은 조건','next_ally_field_unit','move_card','card=적 필드 유닛1','instant','high',''),
# X05091 회개
('X05091','아군 필드 유닛 1의 이름수와 아군 백필드 창공 수의 합으로 적 필드 맨 뒤 유닛부터 공방체 단계별 데미지','',E,'deal_damage','ap_dp_hp_step=아군 필드 유닛1 이름 글자 수+백필드 창공 수;order=적 필드 맨 뒤부터','instant','high',''),
# X05092 제조성공
('X05092','적 필드 유닛은 중급블라인드, 망각 상태를 2턴간 부여','대상 수 = 아군 핸드·소각장 고스트라운딩 수+1',E,'apply_status','status=중급블라인드(AP-4)','n_turns:2','medium','대상 순서는 앞에서부터로 해석'),
('X05092','적 필드 유닛은 중급블라인드, 망각 상태를 2턴간 부여','같은 대상',E,'apply_status','status=망각(일반공격 부여, C-1)','n_turns:2','medium',''),
# X05093 고스트라운딩
('X05093','2턴간 중급강화상태와 코인증여상태 부여','아군 필드 고스트 종족, 대상 수 = 핸드·소각장 제조성공 수+1',A,'apply_status','status=중급강화(AP/HP+2 DP+1)','n_turns:2','high',''),
('X05093','2턴간 중급강화상태와 코인증여상태 부여','같은 대상',A,'apply_status','status=코인증여(코인 +2)','n_turns:2','high',''),
# X05094 기생체의이탈
('X05094','맨 앞 유닛과 맨 뒤 유닛을 페러사이트윔 유닛 카드로 교체','적군 필드 유닛 3 이상','enemy_field_unit_1','transform_card','card=패러사이트웜','instant','high',''),
('X05094','맨 앞 유닛과 맨 뒤 유닛을 페러사이트윔 유닛 카드로 교체','적군 필드 유닛 3 이상','last_enemy_field_unit','transform_card','card=패러사이트웜','instant','high',''),
('X05094','나머지 적 필드 유닛은 피어상태 3턴간 부여','맨 앞·맨 뒤 제외',E,'apply_status','status=피어(AP←DP, DP←HP, HP←AP)','n_turns:3','high',''),
# X05095 포인트버스트
('X05095','엘레멘탈 종족 유닛1의 이름 수와 공격코인 수의 합으로 공방체 단계별 데미지','적 필드 유닛, 대상 수 = 핸드·소각장 재의의식 수+1',E,'deal_damage','ap_dp_hp_step=아군 엘레멘탈 유닛1 이름 글자 수+공격코인 수','instant','medium','대상 순서는 앞에서부터로 해석'),
# X05096 재의의식
('X05096','하향기호를 영구히 제거','아군 필드 엘레멘탈 종족, 대상 수 = 핸드·소각장 포인트버스트 수+1',A,'remove_symbol','symbol=▼(AP/DP/HP)','permanent','high',''),
('X05096','중급 분노 상태를 3턴간 부여한다','같은 대상',A,'apply_status','status=중급분노(AP+3 DP-2 HP+3)','n_turns:3','high',''),
# X05097 용암고문
('X05097','아군 핸드 빈공간 수에 해당하는 적 필드 슬롯에 위치한 유닛1은 아군 필드 유닛 수×1.5(올림)만큼 HP감소','적 필드 슬롯 번호 = 아군 핸드 빈공간 수',E,'modify_stats','hp=-ceil(아군 필드 유닛 수×1.5)','n_turns:1','medium',''),
# X05098 미스트이미징
('X05098','방체 단계별 데미지(최대7)을 준 후','아군 필드 일루젼 종족 1 이상; 대상 수 = 핸드·소각장 리마인딩·환상의얼음성 수',E,'deal_damage','dp_hp_step=min(아군 일루젼 유닛1 공격코인+핸드 일루젼 유닛 수,7)','instant','medium',''),
('X05098','아군 소각장의 리마인딩 카드를 모두 삭제','','ally_discard_pile','destroy','filter=리마인딩 전부;삭제=게임에서 제외','instant','high',''),
# X05099 리마인딩
('X05099','아군 필드 일루전 유닛에게 상급강화상태를 2턴간 부여한다','대상 수 = 핸드·소각장 미스트이미징 수',A,'apply_status','status=상급강화(공방체+1, 코인+1, 코인확률+10%)','n_turns:2','high',''),
# X05100 얼음결정화
('X05100','적 필드 맨 뒤 유닛1에게 중급빙결상태를 3턴간 부여','','last_enemy_field_unit','apply_status','status=중급빙결(AP-3 DP+3 HP-3)','n_turns:3','high',''),
('X05100','아군 핸드의 10레벨이 아닌 카드1의 레벨을 1 증가시킨다','지형 제외','ally_hand_card_one','modify_level','level=+1;soul=무소울','permanent','high','핸드 카드 변경은 지속(사용자 확인 원칙)'),
# X05227 따분한오후
('X05227','아군 필드의 악화공격능력 유닛 수만큼 AP/DP 감소','적 필드 유닛, 대상 수 = 아군 핸드 빈공간 수',E,'modify_stats','ap=-아군 악화공격 유닛 수;dp=-같은 수','n_turns:1','medium','대상 순서는 앞에서부터로 해석'),
('X05227','노화공격 기술 부여','같은 대상',E,'grant_skill','skill=노화공격','n_turns:1','medium',''),
# X05228 예상밖의습격
('X05228','아군 적군 필드에 존재하는 마법, 유닛, 아이템, 인첸트 카드 수 합만큼 적 필드 유닛1부터 방체 단계별 데미지를 준다','',E,'deal_damage','dp_hp_step=양쪽 필드 마법·유닛·아이템·인첸트 수 합(+아군 필드 유닛 수: 모두 헬시리온 소속이면);order=적 필드 유닛1부터','instant','high',''),
# X05229 추적의결과
('X05229','아군 필드의 Free등급 마법 카드 모두 파괴','아군 필드에 Free 등급 외 마법(추적의결과 제외)이 없음',A,'destroy','filter=Free 등급 마법 전부','instant','high',''),
('X05229','파괴된 카드 x2만큼 적 필드 카드 파괴','같은 조건',E,'destroy','count=파괴한 카드 수×2','instant','medium','대상 순서 미확인'),
# X05230 여신의분노
('X05230','아군 핸드 마법카드 1이 에피소드 4 이하의 카드이면 소각','','ally_hand_card_one','discard_card','filter=마법;episode≤4','instant','high',''),
('X05230','소각된 카드를 절반의 레벨(올림)과 유소울만으로 이루어진 카드로 바꾸어 2장 생성','소각한 슬롯 제외 핸드 빈공간','ally_hand_card_one','create_card','card=소각한 마법;level=ceil(원래 레벨/2);soul=유소울만;count=2','instant','high',''),
# X05231 행복한부부
('X05231','유닛1을 데스상태 2턴을 부여하며 아군 필드 맨 뒤에 소환','아군 필드 유닛이 정확히 2','last_ally_field_unit','create_card','card=아군 필드 유닛1 복사;level=전부 그 유닛 속성 유소울(영구)','instant','high',''),
('X05231','유닛1을 데스상태 2턴을 부여하며','같은 조건','last_ally_field_unit','apply_status','status=데스','n_turns:2','high',''),
# X05232 황금용의탄생
('X05232','아군 핸드 카드 1 소각','','ally_hand_card_one','discard_card','count=1','instant','high',''),
('X05232','"홀리해츨링" 유닛을 아군 필드 다음 위치에 백필드 지형 3장당 1씩 소환한다','','next_ally_field_unit','create_card','card=홀리해츨링;count=floor(백필드 지형 수/3);ap_hp=+ceil(소각 카드 레벨/2)(영구)','instant','high',''),
('X05232','소환 유닛의 AP/HP를 영구히 1 증가시킨다','아군 핸드·필드 유닛이 모두 드래곤','next_ally_field_unit','modify_stats','ap=+1;hp=+1;filter=소환된 홀리해츨링','permanent','high',''),
# X05233 위협불가
('X05233','자신의 등급이 프리면 공체+2, 커먼이면 공체+3, 언커먼이면 공체+4, 스페셜 또는 유니크면 공체+5','아군 필드 에피소드1·2 유닛',A,'modify_stats','free=ap/hp+2;common=+3;uncommon=+4;special·unique=+5','n_turns:1','high',''),
# X05234 목적변경
('X05234','아군 필드 흡혈공격 유닛 전체 공방체+1','아군 필드 흡혈공격 유닛',A,'modify_stats','ap=+1;dp=+1;hp=+1','n_turns:1','high',''),
('X05234','뱀피릭상태 2턴간 부여','같은 대상',A,'apply_status','status=뱀피릭(종족→뱀파이어, 흡혈확산 2턴)','n_turns:2','high',''),
# X05235 마녀의주술
('X05235','적 필드 최고 킬수 유닛 1에게 변이상태를 2턴간 부여','아군 필드 유닛이 모두 위치 소속',E,'apply_status','status=변이;filter=최고 킬수 유닛1(백필드 암흑 순속성이면 +1)','n_turns:2','high',''),
('X05235','아군 필드 위치 소속 유닛 1에게 마녀의모자 상태를 2턴간 부여한다','같은 조건',A,'apply_status','status=마녀의모자;filter=위치 소속 유닛1(백필드 암흑 순속성이면 +1)','n_turns:2','high','마녀의모자: 위치 소속 수만큼 HP 증가, 마녀의저주 공격기술'),
# X05236 스컬컨트롤
('X05236','아군 필드 유닛 수 ×5만큼 아군 소각장 카드를 소각','','ally_discard_pile','discard_card','count=아군 필드 유닛 수×5','instant','high',''),
('X05236','소각된 카드 5장당 해골던지기 마법카드를 아군 핸드 빈공간에 생성','','ally_hand_card_one','create_card','card=해골던지기;count=floor(소각 수/5)','instant','high',''),
('X05236','생성된 해골던지기 카드 수만큼 아군 다음턴 생성 무소울 증가','','own_player','generate_soul','no_soul=+생성된 해골던지기 수;when=다음턴','n_turns:1','high',''),
# X05237 정령각성
('X05237','행동가능상태면 적 필드 유닛1의 공방체를','아군 불속성 필드 유닛1이 행동가능','enemy_field_unit_1','modify_stats','ap/dp/hp=-그 아군 유닛 유지비','n_turns:1','high',''),
('X05237','행동불능상태면 적 필드 유닛1,2의 공방체를 해당 아군 유닛의 유지비만큼 감소','아군 불속성 필드 유닛1이 행동불능','enemy_field_unit_1','modify_stats','ap/dp/hp=-그 아군 유닛 유지비','n_turns:1','high',''),
('X05237','행동불능상태면 적 필드 유닛1,2의 공방체를 해당 아군 유닛의 유지비만큼 감소','아군 불속성 필드 유닛1이 행동불능','enemy_field_unit_2','modify_stats','ap/dp/hp=-그 아군 유닛 유지비','n_turns:1','high',''),
('X05237','해당 아군 유닛을 아군 필드 맨 뒤에 행동가능상태로 이동','','last_ally_field_unit','move_card','card=아군 불속성 필드 유닛1;status=행동가능','instant','high',''),
# X05238 고블린의협박
('X05238','해당 특수능력을 아군 필드 유닛 1에게 영구부여','적 필드 유닛1이 특수능력 보유','ally_field_unit_1','grant_skill','skill=적 필드 유닛1의 특수능력','permanent','high',''),
('X05238','해당된 적 유닛 특수능력 영구히 일반공격 변경','같은 조건','enemy_field_unit_1','replace_skill','skill=일반공격','permanent','high',''),
('X05238','실패시 1레벨 증가하여 아군 핸드 빈 공간 재생성','적 필드 유닛1이 특수능력 없음','ally_hand_card_one','create_card','card=고블린의협박(레벨+1, 불소울)','instant','high',''),
# X05239 카드속임수
('X05239','홀수 레벨 유닛은 공방체에 ×C1 코인을','홀수 레벨 유닛',A,'modify_coin','ap/dp/hp_coin=×C1','n_turns:1','high','아군'),
('X05239','홀수 레벨 유닛은 공방체에 ×C1 코인을','홀수 레벨 유닛',E,'modify_coin','ap/dp/hp_coin=×C1','n_turns:1','high','적군'),
('X05239','짝수 레벨 유닛은 공방체에 ×C2 코인을 부여한다','짝수 레벨 유닛',A,'modify_coin','ap/dp/hp_coin=×C2','n_turns:1','high','아군'),
('X05239','짝수 레벨 유닛은 공방체에 ×C2 코인을 부여한다','짝수 레벨 유닛',E,'modify_coin','ap/dp/hp_coin=×C2','n_turns:1','high','적군'),
# X05240 전령의귀환
('X05240','아군 필드 최고레벨 유닛 1에게 하급빙결 상태를 3턴간 부여','아군 유닛 1 이상',A,'apply_status','status=하급빙결(AP-2 DP+2 HP-2);filter=최고 레벨 유닛1','n_turns:3','high',''),
('X05240','적 필드 맨 앞 유닛 1과 맨 뒤 유닛 1에게 상급빙결 상태를 2턴간 부여','','enemy_field_unit_1','apply_status','status=상급빙결(AP-4 DP+4 HP-4)','n_turns:2','high',''),
('X05240','적 필드 맨 앞 유닛 1과 맨 뒤 유닛 1에게 상급빙결 상태를 2턴간 부여','','last_enemy_field_unit','apply_status','status=상급빙결(AP-4 DP+4 HP-4)','n_turns:2','high',''),
# X05406 근력강화
('X05406','아군 필드 유닛 전체 아군 필드 카드 수만큼 AP가 증가','아군 필드 유닛이 전부 대지 속성 장비 유닛',A,'modify_stats','ap=+아군 필드 카드 수','n_turns:1','high',''),
('X05406','아군필드 카드수×5만큼 코인확률이 증가한다','같은 조건',A,'modify_coin','coin_rate=+(아군 필드 카드 수×5)%','n_turns:1','high',''),
# X05407 이서리얼샷
('X05407','적 필드 유닛에게 카드 수만큼 각각 방체 단계별 데미지를 준 후','아군 필드에 이 마법 외 마법 없음; 대상 수 = 핸드·필드 이서리얼샤 이름 카드 수',E,'deal_damage','dp_hp_step=핸드·필드 이서리얼샤 이름 카드 수','instant','medium',''),
('X05407','적 필드 카드 수만큼의 아군 핸드 카드 이름을 앞에서부터 이서리얼샤으로 변경한다','','ally_hand_all','other','change_name=이서리얼샤;count=데미지 후 적 필드 카드 수;order=앞에서부터','permanent','medium','핸드 카드 변경은 지속(사용자 확인 원칙)'),
# X05408 성스러운일격
('X05408','아군 핸드 카드수가 홀수일 경우 아군 필드 다음 위치에 정당한보상 2장 소환','아군 핸드 카드 수 홀수; 필드 빈공간 필요','next_ally_field_unit','create_card','card=정당한보상;count=2','instant','high',''),
('X05408','짝수일 경우 아군 필드 다음 위치에 매직피스트 2장 소환','아군 핸드 카드 수 짝수; 필드 빈공간 필요','next_ally_field_unit','create_card','card=매직피스트;count=2','instant','high',''),
# X05409 둥지수호
('X05409','아군 적군 필드 빈 공간에 행동가능으로 삼쪽오 유닛을 소환','양쪽 필드 빈공간 합 ≥ 5','ally_empty_slot','create_card','card=삼족오;status=행동가능;count=아군 필드 빈공간 전부','instant','high',''),
('X05409','아군 적군 필드 빈 공간에 행동가능으로 삼쪽오 유닛을 소환','같은 조건','other','create_card','card=삼족오;status=행동가능;count=적군 필드 빈공간 전부','instant','high','적 필드 빈공간'),
('X05409','아군 필드에 소환된 삼쪽오 유닛수+1만큼 다음턴 생성 무소울 감소','같은 조건','own_player','remove_soul','no_soul=-(아군 필드 소환 삼족오 수+1);when=다음턴','n_turns:1','high',''),
# X05410 버려진인형
('X05410','적 필드 유닛1부터 최대2까지 아군 소각장 카드 수만큼 공방체 단계별데미지','아군 핸드 카드 수 > 적 핸드 카드 수',E,'deal_damage','ap_dp_hp_step=아군 소각장 카드 수;order=적 필드 유닛1부터;max_targets=2','instant','high',''),
('X05410','아군 필드 맨뒤 행동 가능으로 마인드돌1 소환','아군 핸드 카드 수 < 적 핸드 카드 수','last_ally_field_unit','create_card','card=마인드돌;status=행동가능','instant','high',''),
# X05411 내려다보기
('X05411','아군 핸드, 소각장 마녀의실험 카드만큼의 적 필드 장비 능력 유닛 호러미글로 교체','적 필드 장비능력 유닛, 대상 수 = 핸드·소각장 마녀의실험 수',E,'transform_card','card=호러이글','instant','medium','원문 표기 호러미글=호러이글'),
('X05411','장비 능력 제외한 유닛 HP 3 데미지','아군 핸드·필드에 메그나포·천리안의마녀·사바스·블랙사바스 존재; 적 필드 장비능력 외 유닛',E,'deal_damage','hp=3','instant','medium','이 경우에도 장비능력 유닛 교체는 동일'),
# X05412 좀비침입
('X05412','아군필드 좀비 종족 유닛에게 자폭공격을 부여','아군 필드 좀비 종족',A,'grant_skill','skill=자폭공격','n_turns:1','high',''),
('X05412','부여된 유닛 수만큼 아군 핸드 빈공간에 좀비 유닛을 소환한다','','ally_hand_unit_one','create_card','card=좀비;count=자폭공격 부여된 유닛 수','instant','high',''),
# X05413 달궈진사슬
('X05413','적 필드 맨 뒤 유닛 1의 HP를 1로 변경','아군 생성 유소울이 모두 불소울','last_enemy_field_unit','set_stats','hp=1','n_turns:1','high',''),
('X05413','변경된 수치만큼 적 필드 유닛 1부터 HP 단계별 데미지','HP 변경 유닛은 제외',E,'deal_damage','hp_step=맨 뒤 유닛 HP 감소량;order=적 필드 유닛1부터','instant','high',''),
# X05414 청홍의불꽃
('X05414','홀짝이 같으면 적 필드 유닛1부터 HP 단계별 6 데미지','아군 핸드·필드 유닛이 모두 뮤턴트; 아군·적군 핸드 카드 수 홀짝 같음',E,'deal_damage','hp_step=6;order=적 필드 유닛1부터','instant','high','아군 필드 유닛 1 이상 필요'),
('X05414','홀짝이 다르면 적 필드 유닛1부터 HP 단계별 8 데미지','같은 종족 조건; 홀짝 다름',E,'deal_damage','hp_step=8;order=적 필드 유닛1부터','instant','high',''),
# X05415 괴력발산
('X05415','아군 필드 유닛 전체 돌연변이상태 3턴 부여','아군 핸드·필드 유닛이 모두 뮤턴트; 핸드 카드 수 홀짝 같음',A,'apply_status','status=돌연변이','n_turns:3','high','돌연변이: 유지턴×2만큼 공체 증가, 해제시 AP-2 DP-2'),
('X05415','아군 필드 유닛 전체 돌연변이 상태 1턴 부여','같은 종족 조건; 홀짝 다름',A,'apply_status','status=돌연변이','n_turns:1','high',''),
# X05416 폭풍의관리자
('X05416','아군 필드 행동 가능 유닛 1을 하급저주가 1턴간 부여된 윈드메이커로 변경','',A,'transform_card','card=윈드메이커;filter=행동가능 유닛1','instant','high',''),
('X05416','아군 필드 행동 가능 유닛 1을 하급저주가 1턴간 부여된 윈드메이커로 변경','',A,'apply_status','status=하급저주;filter=변경된 윈드메이커','n_turns:1','high',''),
('X05416','상대방 남은 무소울이 홀수면 블리자드스톰을','상대 남은 무소울 홀수','next_ally_field_unit','create_card','card=블리자드스톰','instant','high',''),
('X05416','상대방 남은 무소울이 짝수면 폭풍우를 다음 위치에 소환한다','상대 남은 무소울 짝수','next_ally_field_unit','create_card','card=폭풍우','instant','high',''),
# X05417 아이스스피어
('X05417','아군 필드 유닛1의 레벨과 이름수를 더한만큼 적 유닛 1부터 방체 단계별 데미지','아군 핸드·필드 유닛이 전부 위자드 소속; 최대 아군 필드 빈공간 수만큼',E,'deal_damage','dp_hp_step=아군 필드 유닛1 레벨+이름 글자 수;order=적 유닛1부터;max_targets=아군 필드 빈공간 수','instant','high',''),
# X05418 상륙
('X05418','아군 필드 유닛 1과 동일한 유닛으로 아군 필드유닛 2,3 변경','아군 필드 유닛 1,2,3이 물속성 장비 유닛','ally_field_unit_2','transform_card','card=아군 필드 유닛1과 동일(아이템 제외)','instant','high',''),
('X05418','아군 필드 유닛 1과 동일한 유닛으로 아군 필드유닛 2,3 변경','같은 조건','ally_field_unit_3','transform_card','card=아군 필드 유닛1과 동일(아이템 제외)','instant','high',''),
# X05419 변이증식
('X05419','아군 필드 유닛 전체 공체+1','아군 필드 유닛 능력 종류 수 = 1',A,'modify_stats','ap=+1;hp=+1','n_turns:1','high',''),
('X05419','다음 위치 먹이사슬 소환','능력 종류 수 = 2','next_ally_field_unit','create_card','card=먹이사슬','instant','high',''),
('X05419','다음 위치 고대숲메뚜기 소환','능력 종류 수 = 3','next_ally_field_unit','create_card','card=고대숲메뚜기','instant','high',''),
('X05419','아군 전체 공체+1, 적 전체 공체-1','능력 종류 수 = 4',A,'modify_stats','ap=+1;hp=+1','n_turns:1','high',''),
('X05419','아군 전체 공체+1, 적 전체 공체-1','능력 종류 수 = 4',E,'modify_stats','ap=-1;hp=-1','n_turns:1','high',''),
('X05419','아군 핸드1에 재생성','능력 종류 수 = 4','ally_hand_card_one','create_card','card=변이증식(재생성);slot=핸드 빈공간1','instant','high',''),
# X05420 엘프의연주
('X05420','아군 필드 유닛 전체와 적 필드 유닛 1에게 엘븐송 상태를 2턴간 부여한다','아군 필드 유닛이 모두 엘프 종족',A,'apply_status','status=엘븐송','n_turns:2','high','엘븐송: 엘프면 유지턴만큼 공체 증가, 아니면 감소'),
('X05420','아군 필드 유닛 전체와 적 필드 유닛 1에게 엘븐송 상태를 2턴간 부여한다','같은 조건','enemy_field_unit_1','apply_status','status=엘븐송','n_turns:2','high',''),
# X05665 매지컬소드
('X05665','아군 필드 물속성 유닛 수만큼의 적 핸드 마법을 적 필드 빈공간 수만큼 적 필드 맨 앞에 소환','최대 min(아군 물속성 유닛 수, 적 필드 빈공간 수)','enemy_field_unit_1','move_card','card=적 핸드 마법;destination=적 필드 맨 앞','instant','medium',''),
# X05682 청주병훈련
('X05682','턴의 일의자리와 HP가 동일한 적 필드 유닛 1,2를 파괴','적 필드 유닛1 HP = 게임 턴 일의 자리','enemy_field_unit_1','destroy','','instant','high',''),
('X05682','턴의 일의자리와 HP가 동일한 적 필드 유닛 1,2를 파괴','적 필드 유닛2 HP = 게임 턴 일의 자리','enemy_field_unit_2','destroy','','instant','high',''),
('X05682','턴의 십의자리와 AP 또는 HP가 동일한 아군 필드 유닛 1을 파괴','아군 필드 유닛1 AP 또는 HP = 게임 턴 십의 자리','ally_field_unit_1','destroy','','instant','high',''),
# X05704 빙점의기운
('X05704','아군 필드 물속성 유닛 수만큼 적 필드 유닛 1,2 AP/HP 각각 감소','','enemy_field_unit_1','modify_stats','ap=-아군 필드 물속성 유닛 수;hp=-같은 수','n_turns:1','high',''),
('X05704','아군 필드 물속성 유닛 수만큼 적 필드 유닛 1,2 AP/HP 각각 감소','','enemy_field_unit_2','modify_stats','ap=-아군 필드 물속성 유닛 수;hp=-같은 수','n_turns:1','high',''),
# X06263 늑대의영혼
('X06263','아군 필드 맨 뒤에 적 핸드 빈공간 수만큼 상태와 아이템을 제거하며 복사 소환','아군 핸드 유닛1이 덱포인트 15 미만이고 1레벨','last_ally_field_unit','create_card','card=아군 핸드 유닛1 복사(상태·아이템 제거);count=적 핸드 빈공간 수','instant','high',''),
('X06263','소환한 유닛 수가 3이상이면 아군 라이프를 1 감소','소환 수 3 이상; 라이프는 최소 1까지','own_player','modify_life','life=-1','instant','high',''),
# X06351 위험한영역
('X06351','아군 필드 유닛을 모두 소멸시킨 후','아군 필드에 호드 종족 존재',A,'destroy','소멸','instant','high',''),
('X06351','소멸된 아군필드 호드종족 유닛 수만큼의 적 필드 유닛도 함께 소멸','',E,'destroy','소멸;count=소멸된 아군 호드 수','instant','medium','대상 순서 미확인'),
('X06351','"오우거치프" 1을 아군 필드 맨 뒤에 행동가능으로 소환한다','','last_ally_field_unit','create_card','card=오우거치프;status=행동가능','instant','high',''),
('X06351','소멸한 유닛수 합만큼인 유지턴의 광폭화 상태가 부여된','소환된 오우거치프','last_ally_field_unit','apply_status','status=광폭화;turns=소멸 유닛 수 합','variable_turns','high',''),
# X06380 데모닉마스킹
('X06380','스파시즈 상태를 2레벨 이하면 2턴','아군 필드 데몬 종족, 레벨 ≤ 2',A,'apply_status','status=스피시즈','n_turns:2','high','스피시즈: 같은 종족 수에 따라 공방체 증가'),
('X06380','3레벨 이상이면 1턴간 부여','아군 필드 데몬 종족, 레벨 ≥ 3',A,'apply_status','status=스피시즈','n_turns:1','high',''),
('X06380','적 필드 유닛에게 봉인 상태를 영구히 부여','대상 수 = ceil(아군 필드 데몬 수/2)',E,'apply_status','status=봉인','permanent','medium','대상 순서 미확인'),
# X04563 로페츤의축제
('X04563','적 필드 카드 1의 레벨에 따라 적 필드 유닛 전체 공체감소','',E,'modify_stats','lv1~2=ap/hp-1;lv3~5=-2;lv6~7=-3;lv8+=-4(적 필드 카드1 레벨 기준)','n_turns:1','high',''),
# X04569 포티피케이션
('X04569','DP=4','','ally_field_unit_1','set_stats','dp=4','n_turns:1','high',''),
('X04569','DP=3','','ally_field_unit_2','set_stats','dp=3','n_turns:1','high',''),
('X04569','DP=2','','ally_field_unit_3','set_stats','dp=2','n_turns:1','high',''),
('X04569','DP=1','','ally_field_unit_4','set_stats','dp=1','n_turns:1','high',''),
# X04573 정의의기준
('X04573','적 필드 유닛 1,2의 공체를 아군 필드 맨뒤 엔젤종족 유닛의 공체 수치로 변경','','enemy_field_unit_1','set_stats','ap=아군 맨 뒤 엔젤 유닛 AP;hp=같은 유닛 HP','n_turns:1','high',''),
('X04573','적 필드 유닛 1,2의 공체를 아군 필드 맨뒤 엔젤종족 유닛의 공체 수치로 변경','','enemy_field_unit_2','set_stats','ap=아군 맨 뒤 엔젤 유닛 AP;hp=같은 유닛 HP','n_turns:1','high',''),
('X04573','공체에 ▼기호 부여','','enemy_field_unit_1','set_symbol','ap=▼;hp=▼','n_turns:1','high',''),
('X04573','공체에 ▼기호 부여','','enemy_field_unit_2','set_symbol','ap=▼;hp=▼','n_turns:1','high',''),
# X04574 의도적접근
('X04574','공방체합을 가진 적 필드유닛은 적 핸드 빈 공간으로 이동','적 필드 유닛 공방체합 ≤ 아군 필드 유닛 1,2,3 코인 수 합',E,'move_card','destination=적 핸드 빈공간','instant','high',''),
# X04576 블러드피어
('X04576','뱀파이어종족 유닛 1,2에게 속박공격기술을 부여한다','아군 필드 뱀파이어 종족 유닛1,2',A,'grant_skill','skill=속박공격;filter=뱀파이어 종족 유닛1,2','n_turns:1','high','속박공격: 공격시 상대에게 속박 1턴'),
# X04691 미흡한사령술
('X04691','아군필드 유닛 1에게 패러사이트 기술 부여','','ally_field_unit_1','grant_skill','skill=패러사이트','n_turns:1','high','패러사이트: 자신 파괴시 레벨에 따라 패러사이트웜 1~3 소환'),
]
