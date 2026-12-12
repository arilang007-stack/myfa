import csv,re,sys,collections,shutil,os
B='/home/claude/myfa/data/effects/'
H='effect_id,effect_no,source_span,trigger,condition,cost,target,operation,value,duration,confidence,note'.split(',')
U={r['effect_id']:r for r in csv.DictReader(open(B+'effects_unique.csv',encoding='utf-8-sig'))}
SRC={i:' '.join([r['효과문'],r['능력_규칙설명'],r['특수기술']]) for i,r in U.items()}
TYP={i:r['card_types'] for i,r in U.items()}
ONE={'transform_card','create_card','discard_card','destroy','deal_damage','modify_hero_point','generate_soul','convert_soul','modify_lp','modify_game_turn','equip_card','move_card','remove_soul','modify_life','reset_kill_count','remove_status','remove_symbol','remove_hero_counter'}
ONGO=re.compile(r'매턴|매 턴|다음턴 ?부터|턴마다|턴 시작시')
ITEM={('X01622','4'):'n_turns:1',('X01798','4'):'permanent',('X02116','7'):'while_equipped',('X02567','4'):'while_equipped'}
cnt=collections.Counter()
def tag(r,t):
    r['note']=(r['note']+'; ' if r['note'] else '')+'기간정리1210:'+t
def fix(r):
    """한 행에 규칙 적용. 변경하면 규칙명을 세고 True."""
    e=r['effect_id'];s=SRC.get(e,'');t=TYP.get(e,'');d=r['duration'];op=r['operation']
    if e=='X03018' and op=='modify_level':
        r['value']='level=1';r['duration']='n_turns:1';tag(r,'Q3 난쟁이축제 레벨1·그 턴만(사용자 확인; 카드원문 10)');cnt['Q3-난쟁이축제']+=1;return
    if d=='' and op=='none':
        r['duration']='instant';tag(r,'R4b');cnt['R4b']+=1;return
    if d=='while_on_field' and t=='마법':
        r['duration']='n_turns:1';tag(r,'R3');cnt['R3']+=1;return
    if d not in('permanent','persistent'):return
    if d=='permanent' and '영구' in s:return
    if d=='persistent' and '무한' in s:return
    if d=='permanent' and '무한' in s:
        r['duration']='persistent';tag(r,'R0');cnt['R0']+=1;return
    if d=='persistent' and '영구' in s:
        r['duration']='permanent';tag(r,'R0');cnt['R0']+=1;return
    k=(e,r['effect_no'])
    if t=='아이템' and k in ITEM:
        r['duration']=ITEM[k];tag(r,'Q2');cnt['Q2']+=1;return
    if op in ONE:
        if op=='generate_soul' and ONGO.search(s): r['duration']='while_on_field';tag(r,'R1b');cnt['R1b']+=1
        else: r['duration']='instant';tag(r,'R1');cnt['R1']+=1
        return
    if t=='마법':
        r['duration']='n_turns:1';tag(r,'R2/Q3');cnt['R2+Q3']+=1;return
    if t in('유닛','지형'):
        r['duration']='n_turns:1';tag(r,'Q1');cnt['Q1']+=1;return
    cnt['미처리:'+t+':'+op]+=1;print('미처리',e,r['effect_no'],t,op,d)
def load(p):
    return [dict(zip(H,r)) for r in list(csv.reader(open(p,encoding='utf-8-sig')))[1:] if r]
def save(p,rows,cols=H):
    rows=sorted(rows,key=lambda r:(r['effect_id'],int(r['effect_no'])))
    with open(p,'w',newline='',encoding='utf-8') as f:
        w=csv.writer(f,lineterminator='\n');w.writerow(cols)
        for r in rows:w.writerow([r[c] for c in cols])
if __name__=='__main__':
    master=load(B+'effects_master.csv')
    shutil.copy(B+'effects_master.csv','/home/claude/out/effects_master_before.csv')
    for r in master:fix(r)
    save(B+'effects_master.csv',master)
    print(len(master),dict(cnt))
