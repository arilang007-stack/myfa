# 인첸트 효과 분류 공통 약어 (Opus, 2026-12-10)
# 행 형식: (effect_id, source_span, condition, target, operation, value, duration, confidence, note[, trigger])
# trigger 생략 = on_enchant (Enchant Start 공개·발동). 유지턴 0턴 발동 = on_enchant_expire.
# confidence: h=high, m=medium, l=low
SU='slot_unit'; SC='slot_card'; SE='slot_enchant'
E1,E2,E3,E4,E5=[f'enemy_field_unit_{i}' for i in range(1,6)]
A1,A2,A3,A4,A5=[f'ally_field_unit_{i}' for i in range(1,6)]
EA='all_enemies'; AA='all_allies'; ME='own_player'; OP='enemy_player'; G='game'
AH='ally_hand_all'; EH='enemy_hand_all'; AHU='ally_hand_unit_one'; EHU='enemy_hand_unit_one'
AHC='ally_hand_card_one'; EHC='enemy_hand_card_one'; ABF='ally_backfield_terrain'; EBF='enemy_backfield_terrain'
ADP='ally_discard_pile'; EDP='enemy_discard_pile'; LA='last_ally_field_unit'; LE='last_enemy_field_unit'
NA='next_ally_field_unit'; NE='next_enemy_field_unit'; AES='ally_empty_slot'; O='other'
N1='n_turns:1'; I='instant'; P='permanent'; PS='persistent'
def nt(k): return f'n_turns:{k}'
X='on_enchant_expire'
