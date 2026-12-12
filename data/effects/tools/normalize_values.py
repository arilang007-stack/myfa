"""병합 직전 값 표기 일괄 통일(의미 변경 없음). merge_review.py가 호출한다.
규칙은 review/deferred_fixes.md 의 '병합 전 일괄 정리' 항목과 같다. 완전히 일치하는 형태만 바꾸고, 애매한 값은 그대로 둔다."""
import re, collections
ST = re.compile(r'(AP|DP|HP)', re.I)
OPP = ('opponent', 'all_enemies', 'enemy_field_unit', 'next_enemy_field_unit', 'last_enemy_field_unit', 'enemy_hand')
def _lowkeys(v):
    return re.sub(r'(^|;)\s*(AP|DP|HP)\s*=', lambda m: m.group(1) + m.group(2).lower() + '=', v)
def _pure_stats(v):
    """'AP+1' 'AP+1,HP+1' 'AP-1;DP-1' 'AP=+1;HP=+1' -> 'ap=+1;hp=+1'. 순수 능력치 값만."""
    s = v.replace(' ', '')
    segs = [x for x in re.split(r'[;,]', s) if x]
    out = []
    for x in segs:
        m = re.fullmatch(r'(AP|DP|HP|ap|dp|hp)(=?)([+-]\d+|=?0|\d+)', x)
        if not m: return None
        k = m.group(1).lower(); val = m.group(3)
        if m.group(2) == '' and not val[0] in '+-': return None
        out.append('%s=%s' % (k, val.lstrip('=')))
    return ';'.join(out) if out else None
SYM = {'all': 'symbol=▼,★,▲', '▲ 제거': 'symbol=▲', 'AP/DP의 ▲ 제거': 'symbol=▲;filter=AP/DP', 'HP의 ★/▲ 기호 제거': 'symbol=★,▲;filter=HP',
       '하향·고정 기호': 'symbol=▼,★', '상대가 보유한 모든 기호': 'symbol=▼,★,▲', '고정 기호 전체': 'symbol=★', 'AP ▲': 'symbol=▲;filter=AP',
       'DP 고정': 'symbol=★;filter=DP', 'AP 상향기호(▲) 영구 부여': 'symbol=▲;filter=AP', 'AP·DP·HP 하향기호 부여': 'symbol=▼;filter=AP/DP/HP'}
def norm(rows, log):
    cnt = collections.Counter()
    def ch(k, r, field, new):
        if r[field] != new: r[field] = new; cnt[k] += 1
    for r in rows:
        op, v = r['operation'], r['value']
        if v.endswith(';'): ch('끝;제거', r, 'value', v.rstrip(';')); v = r['value']
        if 'coin_probability=' in v: ch('coin_rate키', r, 'value', v.replace('coin_probability=', 'coin_rate=')); v = r['value']
        if op in ('modify_stats', 'set_stats'):
            p = _pure_stats(v)
            if p is not None: ch('능력치표기', r, 'value', p); v = r['value']
            elif re.match(r'(AP|DP|HP)=', v): ch('능력치키소문자', r, 'value', _lowkeys(v)); v = r['value']
        if op == 'modify_coin':
            m = re.fullmatch(r'(AC|HC|DC)([+-]\d+)', v)
            if m: ch('코인표기', r, 'value', '%s_coin=%s' % ({'AC': 'ap', 'HC': 'hp', 'DC': 'dp'}[m.group(1)], m.group(2))); v = r['value']
            m = re.fullmatch(r'coin=([+-]\d+%)', v)
            if m: ch('코인표기', r, 'value', 'coin_rate=' + m.group(1)); v = r['value']
        if op == 'other':
            m = re.fullmatch(r'(?:percent=)?([+-]\d+%)', v)
            if m: r['operation'] = 'modify_coin'; r['value'] = 'coin_rate=' + m.group(1); cnt['other→coin_rate'] += 1; op = 'modify_coin'; v = r['value']
        if op == 'modify_hero_point' and v.startswith('아군 다음 턴 생성 무소울 증가량='):
            r['operation'] = 'generate_soul'; r['value'] = 'type=무소울;count=+(%s);when=next_turn' % v.split('=', 1)[1]; r['duration'] = 'instant'; cnt['hero→generate_soul'] += 1; op = 'generate_soul'; v = r['value']
        if op == 'modify_stats' and r['duration'] == 'instant':
            d = 'permanent' if '영구' in r['source_span'] else ('hand_then_1turn' if 'hand' in r['target'] else 'n_turns:1')
            ch('stats_instant', r, 'duration', d)
        if op in ('modify_stats', 'set_stats', 'swap_stats', 'replace_skill') and r['duration'] == 'this_attack' and r['target'].startswith(OPP):
            ch('상대대상_this_attack→n_turns:1', r, 'duration', 'n_turns:1')
        if op == 'reduce_damage_taken':
            m = re.fullmatch(r'damage=-?(\d+)', v) or re.fullmatch(r'(?:받는 데미지 |피해 )-?(\d+)(?: 감소)?', v) or re.fullmatch(r'(\d+)', v)
            if m: ch('reduce숫자', r, 'value', m.group(1))
            else:
                m = re.fullmatch(r'damage=-\((.+)\)', v)
                if m: ch('reduce식', r, 'value', '(' + m.group(1) + ')')
                elif re.search(r'[가-힣]', v) and not v.startswith('(') and '=' not in v and '감소' not in v and '분담' not in v: ch('reduce식', r, 'value', '(' + v + ')')
        if op == 'grant_skill' and re.fullmatch(r'[가-힣A-Za-z0-9]+', v): ch('grant_skill키', r, 'value', 'skill=' + v)
        if op == 'replace_skill':
            m = re.fullmatch(r'(?:기술|replacement|special_skill|skill)=(.+)', v)
            if m: ch('replace_skill키', r, 'value', 'skill=' + ('일반공격' if m.group(1) == '일반기술' else m.group(1)))
            elif v in ('일반기술', '특수기술을 일반기술로 변경', '자신 특수기술을 일반공격으로 변경', '상대 특수기술을 일반공격으로 변경'): ch('replace_skill키', r, 'value', 'skill=일반공격')
        if op in ('remove_symbol', 'set_symbol') and v in SYM: ch('기호표기', r, 'value', SYM[v]); v = r['value']
        if op == 'modify_stats':
            m = re.fullmatch(r'(AP|DP|HP)\+([가-힣][^;=]*)', v)
            if m: ch('능력치식', r, 'value', '%s=+(%s)' % (m.group(1).lower(), m.group(2))); v = r['value']
        if op in ('remove_symbol', 'set_symbol'):
            m = re.fullmatch(r'symbols?=하향[·,;]고정(;permanent=true)?', v)
            if m: ch('기호표기', r, 'value', 'symbol=▼,★')
            elif v in ('모든 기호', '▲ 기호 전체 삭제'): ch('기호표기', r, 'value', 'symbol=▼,★,▲')
            else:
                m = re.fullmatch(r'(?:(AP|DP|HP|ap|dp|hp)(?:_symbol)?=|AP/DP=)([▲▼★])', v)
                if m: ch('기호표기', r, 'value', 'symbol=%s;filter=%s' % (m.group(2) if len(m.groups())>1 else m.group(1), (m.group(1) or 'AP/DP').upper()))
        if op == 'add_bonus_damage':
            if not v.startswith('damage='):
                m = re.fullmatch(r'\+?(\d+)', v)
                nv = 'damage=+%s;filter=피해량 가산' % m.group(1) if m else ('damage=+(%s);filter=피해량 가산' % v if re.search(r'[가-힣A-Za-z]', v) and '=' not in v else None)
                if nv: ch('bonus값', r, 'value', nv)
            if r['target'] in ('opponent', 'enemy_field_unit_1', 'all_enemies'): ch('bonus_target→self', r, 'target', 'self')
        if op == 'apply_status':
            m = re.fullmatch(r'status=(.+)', v)
            if m:
                body = m.group(1); nm = body.split(';')[0]; rest = body[len(nm):]
                n2 = re.sub(r'\s+', '', nm)
                if n2.endswith('상태') and len(n2) > 2: n2 = n2[:-2]
                m2 = re.fullmatch(r'(.+?)(\d+)턴', n2)
                if m2 and 'turns=' not in rest: n2, rest = m2.group(1), ';turns=' + m2.group(2)
                ch('상태이름', r, 'value', 'status=' + n2 + rest)
            elif re.fullmatch(r'[가-힣]+', v) or re.fullmatch(r'[가-힣]+상태', v):
                nm = v[:-2] if v.endswith('상태') and len(v) > 2 else v
                d = r['duration']; t = re.match(r'n_turns:(\d+)', d)
                t = t.group(1) if t else ('무한턴' if d == 'persistent' else ('1' if d == 'instant' else None))
                if t: ch('상태값', r, 'value', 'status=%s;turns=%s' % (nm, t))
    for r in rows:
        if r['target'] == 'other':
            c = r['condition']
            m = re.fullmatch(r'상성(?:카드|유닛)=([^;,]+)', c) or re.fullmatch(r'상성: .+? → ([^;,]+)', c) or re.fullmatch(r'상성효과; .+?→([^;,]+)', c)
            if m:
                r['target'] = 'all_allies'; r['condition'] = '상성유닛=%s인 아군 유닛에게만 적용' % m.group(1).strip(); cnt['파트너 other→all_allies'] += 1
    for r in rows:
        m = re.fullmatch(r'상성유닛=(.+)인 아군 유닛에게만 적용', r['condition'])
        if m and r['target'] == 'all_allies' and r['duration'] == 'while_equipped':
            r['target'] = 'equipped_unit'; r['condition'] = '상성카드=' + m.group(1); cnt['아이템 파트너→장착 유닛'] += 1
    for r in rows:
        op, v = r['operation'], r['value']
        keys = re.findall(r'(?:^|;)([A-Za-z_가-힣]+)=', v)
        if not keys: continue
        nv = v
        def ren(old, new, nv):
            if old in keys and new not in keys:
                return re.sub(r'(^|;)' + old + '=', lambda m: m.group(1) + new + '=', nv, count=1)
            return nv
        if op in ('move_card', 'create_card', 'summon_rule', 'transform_card'):
            nv = ren('destination', 'to', nv); nv = ren('source', 'from', nv)
        if op == 'deal_damage':
            if 'hp_damage' in keys and 'damage' not in keys:
                nv = ren('hp_damage', 'damage', nv)
                if 'order' not in keys and 'method' not in keys: nv += ';order=HP'
            if 'ap_hp_damage' in keys and 'damage' not in keys:
                nv = ren('ap_hp_damage', 'damage', nv)
                if 'order' not in keys and 'method' not in keys: nv += ';order=AP→HP'
            if 'method' in keys and 'order' not in keys: nv = ren('method', 'order', nv)
        if op == 'generate_soul' and 'no_soul' in keys and 'type' not in keys and 'count' not in keys:
            nv = ren('no_soul', 'count', nv); nv = 'type=무소울;' + nv.replace('when=다음턴', 'when=next_turn')
        if op == 'modify_coin': nv = ren('coin_count', 'coin', nv)
        if nv != v: r['value'] = nv; cnt['구키→표준키'] += 1
    # 아이템 능력치 칸의 ▲N/▼N = 기호 부여(사용자 확정 12-11): 능력치 변화와 기호 부여를 분리
    res = []
    KEY = {'ap': 'AP', 'dp': 'DP', 'hp': 'HP'}
    for r in rows:
        v = r['value']
        if r['target'] == 'equipped_unit' and r['operation'] in ('modify_stats', 'set_stats', 'set_symbol') and r['duration'] == 'while_equipped' and re.search(r'[▲▼]', v) and re.fullmatch(r'(?:(?:ap|dp|hp)=[^;]+;?)+', v):
            segs = [x for x in v.split(';') if x]
            syms = [(KEY[x.split('=')[0]], x.split('=')[1]) for x in segs if re.fullmatch(r'(ap|dp|hp)=[▲▼]\d+', x)]
            rest = [x for x in segs if not re.fullmatch(r'(ap|dp|hp)=[▲▼]\d+', x)]
            if syms and len(syms) + len(rest) == len(segs):
                if r['operation'] != 'set_symbol':
                    keep = [x for x in rest if not re.fullmatch(r'(ap|dp|hp)=\+?0', x)]
                    if keep:
                        a = dict(r); a['value'] = ';'.join(keep); res.append(a)
                for st, sv in syms:
                    b = dict(r); b['operation'] = 'set_symbol'; b['value'] = 'symbol=%s;filter=%s;amount=%s' % (sv[0], st, sv[1:]); res.append(b)
                cnt['아이템 ▲▼→기호부여'] += 1; continue
        if r['effect_id'] in ('X06692', 'X06693') and r['operation'] == 'modify_stats' and v == 'ap=-1;dp=-1;hp=-1' and '▼1 / ▼1 / ▼1' in r['source_span']:
            r['operation'] = 'set_symbol'; r['value'] = 'symbol=▼;filter=AP/DP/HP;amount=1'; cnt['아이템 ▲▼→기호부여'] += 1
        res.append(r)
    rows = res
    for k, n in sorted(cnt.items()): log('  %s %d' % (k, n))
    return rows
