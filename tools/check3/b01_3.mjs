import {M,F,R,E,P,id,end,mk,cards,act} from './T.mjs';
const u='U ㄱ 3/0/20', x=(n,s='3/0/20',r='')=>`U ${n} ${s} ${r}`;
const C=await import((process.env.ROOT)+'/tools/check2/core.mjs');
const big=()=>({a:{불:50,물:50,대지:50,숲:50,빛:50,암흑:50,금속:50},t:500});
const sum=(i,o={})=>(S)=>{const Q=S.players[0];Q.hand[0]={id:i,k:777};S.phase='atk';Q.soul=big();act(S,{t:'summon',h:0,slot:o.slot??1});};
const Z=x('적','0/0/30');
const drop=S=>{S.phase='atk';act(S,{t:'burn',h:0})};
const burnW=(i)=>R(i,'버리기 무소울',{a:[u],aH:[i],soul:{a:{},t:2}},drop,{aH:[],aG:[cards[i].n],aS:'{"t":3}'});
const hitA=(i,tag,hit,o={},extra={})=>F(i,tag,{a:[i],e:[Z],...o},{hit,skip:['a1.s','a1.act','e1.s','a1.k','e1.act','hit_'],u:{},...extra});
// 광분
hitA('U00281','광분',['a1>e1:2','e1>a1:0']);
F('U00281','방어땐 안씀',{atk:1,a:['U00281'],e:[x('적','0/0/30')]},{skip:['a1.act','e1.act','a1.s','e1.s'],u:{}});
hitA('U01136','광분',['a1>e1:5','e1>a1:0']); burnW('U01136');
hitA('U02265','광분',['a1>e1:6','e1>a1:0']); 
hitA('U04962','광분',['a1>e1:7','e1>a1:0']);
// 솔생성
for(const [i,at] of [['U00329','빛'],['U08067','숲'],['U05453','물']]){ F(i,'솔생성',{a:[i],e:[Z],xo:{st:'2 / 0 / 9'}},{aN:JSON.stringify({[at]:1,t:1}),skip:['a1.s','a1.act','e1.s','a1.k','e1.act'],u:{}}); F(i,'AP0',{a:[i],e:[Z],xo:{st:'0 / 0 / 9'}},{skip:['a1.act','e1.act'],u:{}}); }
F('U00302','솔생성',{a:['U00302'],e:[Z],xo:{st:'2 / 0 / 9'}},{aN:'{"숲":1,"t":1}',skip:['a1.s','a1.act','e1.s','a1.k','e1.act'],u:{}});
F('U00302','AP0',{a:['U00302'],e:[Z],xo:{st:'0 / 0 / 9'}},{skip:['a1.act','e1.act'],u:{}});
R('U00302','소환 행운',{e:[u]},sum('U00302'),{a:['+포레스스플릿'],aS:s=>true,skip:['aH','aS'],u:{'+포레스스플릿':{st:'하급행운1',rate:.2}}});
// 파괴
const die={atk:1,e:[x('킬','30/0/30')]};
const dk=(i,exp,o={})=>F(i,'파괴',{...die,a:[i],...o},{skip:['e1.act','e1.s','e1.k','a1.act','hit','aL','aG'],...exp});
dk('U00390',{a:['+데스애쉬'],u:{}});
F('U00390','생존',{a:['U00390'],e:[x('적','0/0/30')],atk:1},{skip:['e1.act','a1.act'],u:{}});
dk('U00393',{a:[],aH:['꽃밭'],u:{}});
dk('U00395',{a:[],u:{},elp:1,skip:['e1.act','e1.s','e1.k','aG','aL']},{elp:2});
F('U00395','LP0',{...die,a:['U00395']},{a:[],skip:['e1.act','e1.s','e1.k','aG','aL'],u:{}});
F('U00943','파괴 앞면5',{atk:1,coin:true,a:['U00943'],e:[x('킬','30/0/30'),x('나','0/0/20'),x('다','0/0/20')],prep:S=>{S.opt.coinRate=1}},{a:[],skip:['e1.act','e1.s','e1.k','aG','aL','e2.act','e3.act'],u:{e2:{s:'0/0/15'},e3:{s:'0/0/15'}}});
// 디버프류
F('U00904','약화',{a:['U00904'],e:[x('적','5/3/30')]},{skip:['a1.s','a1.act','e1.act','a1.k','a','aG','e1.k','aL'],u:{e1:{s:'4/2/30'}}});
F('U00904','AP0',{a:['U00904'],e:[x('적','5/3/30')],xo:{st:'0 / 0 / 9'}},{skip:['a1.s','a1.act','e1.act'],u:{}});
burnW('U01325');
// 용맹
F('U01292','같은레벨',{a:['U01292'],e:[x('가','0/0/30','lv=6')]},{hit:['a1>e1:8','e1>a1:0'],skip:['a1.s','a1.act','e1.act','e1.s'],u:{}});
F('U01292','낮은레벨',{a:['U01292'],e:[x('가','0/0/30','lv=5')]},{hit:['a1>e1:7','e1>a1:0'],skip:['a1.s','a1.act','e1.act','e1.s'],u:{}});
const pair=(i,j,w1,w2,tag='상성')=>R(i,tag,{a:[i,j],e:[u]},()=>{}, {skip:['aS','a2.coin','a1.coin','a2.rate','a1.rate','a1.st','a2.st','a1.sym','a2.sym','a1.sk','a2.sk','a1.up','a2.up'],u:{a1:w1,a2:w2}});
const stp=(i,d)=>{const b=cards[i].st.split('/').map(v=>parseInt(String(v).replace(/[^\d-]/g,'')));return b.map((v,k)=>v+(d[k]||0)).join('/')};
const sameAsBase=(i,d)=>({s:stp(i,d)});
const smith=id('대장장이','U'); R('U01292','상성',{a:['U01292'],e:[u]},S=>sum(smith)(S),{a:['a1','+대장장이'],skip:['aS','aH','+대장장이.*'],u:{a1:sameAsBase('U01292',[1,0,1]),'+대장장이':'any'}});
// 치명
hitA('U01333','치명',['a1>e1:2','e1>a1:0'],{},{e:[],eG:['적'],skip:['a1.s','a1.act','a1.k'],hit:undefined});
F('U01333','AP0',{a:['U01333'],e:[Z],xo:{st:'0 / 1 / 6'}},{skip:['a1.act','e1.act'],u:{}}); burnW('U01333');
F('U01813','치명',{a:['U01813'],e:[Z]},{e:[],eG:['적'],skip:['a1.s','a1.act','a1.k'],u:{}});
F('U01813','AP0',{a:['U01813'],e:[Z],xo:{st:'0 / 0 / 7'}},{skip:['a1.act','e1.act'],u:{}});
const soulAfter=(cid)=>{const S=C.scene({F:[[{id:cid}],[]]});C.turn(S);C.turn(S);return S.players[0].soul;};
const dcard='Z'+'9'.repeat(5); cards[dcard]={...cards.U01813,n:'대조',sk:'일반공격'}; 
for(const [i,at] of [['U01813','숲'],['U02265','불']]) R(i,'2차강화 소울',{a:[u]},()=>{},{f:()=>{cards[dcard]={...cards[i],n:'대조',sk:'일반공격',rk:'',up:cards[i].up};const E0=(C.effects[dcard]=[]);const a=soulAfter(i),b=soulAfter(dcard);const d=a.t-b.t, c=(a.a[at]||0)-(b.a[at]||0);return d!==1||c!==1?`차이 t${d} ${at}${c}`:''}});
// 공체력화 등
F('U01883','공체력화',{a:['U01883'],e:[Z]},{hit:['a1>e1:0','e1>a1:0'],skip:['a1.act','e1.act','a1.s'],u:{}});
F('U01883','HP',{a:['U01883'],e:[Z]},{skip:['a1.act','e1.act'],u:{a1:{s:v=>['0/1/3','0/1/4'].includes(v)}}});
F('U01974','조롱',{a:['U01974'],e:[Z]},{e:[],eG:['적'],skip:['a1.s','a1.act','a1.k'],u:{}});
F('U01974','AP0',{a:['U01974'],e:[Z],xo:{st:'0 / 3 / 3'}},{skip:['a1.act','e1.act'],u:{}});
F('U02042','방어무시',{a:['U02042'],e:[x('적','0/5/30')]},{hit:['a1>e1:1','e1>a1:0'],skip:['a1.act','e1.act','e1.s'],u:{}});
F('U02092','혼란',{a:['U02092'],e:[x('적','2/0/30')]},{hit:['a1>e1:1','e1>a1:27'],skip:['a1.act','e1.act','a1.s','e1.k','a','aG'],u:{e1:{s:'30/0/1'}}});
F('U02092','AP0',{a:['U02092'],e:[x('적','2/0/30')],xo:{st:'0 / 0 / 5'}},{skip:['a1.act','e1.act','a1.s'],u:{}});
const star=id('스타시커','U','A'); pair('U02105',star,{s:stp('U02105',[0,0,1])},{s:stp(star,[0,0,1])});
F('U02233','방패파괴',{a:['U02233'],e:[x('적','0/5/30')]},{hit:['a1>e1:2','e1>a1:0'],skip:['a1.act','e1.act','e1.s'],u:{}});
F('U02233','음수DP',{a:['U02233'],e:[x('적','0/0/30')],prep:S=>{S.players[1].field[0].mods.push({s:'dp',d:-3,until:'perm'})}},{hit:['a1>e1:5','e1>a1:0'],skip:['a1.act','e1.act','e1.s'],u:{}});
for(const i of ['U02248','U06704']){ const ap=+cards[i].st.split('/')[0]; F(i,'매료 막힘',{a:[i],e:[x('적',`9/${ap}/30`)]},{hit:['a1>e1:0','e1>a1:0'],skip:['a1.act','e1.act','a1.s','e1.s'],u:{}}); F(i,'매료 뚫음',{a:[i],e:[x('적',`9/${ap-1}/30`)]},{skip:['a1.act','e1.act','a1.s','a','aG','e1.k'],u:{e1:{s:v=>v.startsWith('9/')}}}); }
F('U02546','방어이용',{a:['U02546'],e:[x('적','0/5/30')]},{hit:['a1>e1:7','e1>a1:0'],skip:['a1.act','e1.act','a1.s','e1.s'],u:{}});
F('U02546','AP0',{a:['U02546'],e:[x('적','0/5/30')],xo:{st:'0 / 0 / 2'}},{hit:['a1>e1:0','e1>a1:0'],skip:['a1.act','e1.act'],u:{}});
F('U03547','초음파',{a:['U03547'],e:[x('가','0/0/30'),x('행불','5/5/20'),x('셋','5/5/20')],prep:S=>{S.players[1].field[1].acted=true}},{skip:['a1.act','e1.act','e1.s','a1.s','e3.act'],u:{e3:{s:'2/2/20'}}});
F('U03547','AP0',{a:['U03547'],e:[x('가','0/0/30'),x('셋','5/5/20')],xo:{st:'0 / 1 / 6'}},{skip:['a1.act','e1.act'],u:{}});
F('U03999','흡혈1',{a:['U03999'],e:[Z]},{hit:['a1>e1:1','e1>a1:0'],skip:['a1.act','e1.act','e1.s'],u:{a1:{s:'1/2/6'}}});
F('U03999','흡혈5',{a:['U03999'],e:[Z],xo:{st:'5 / 0 / 5'}},{skip:['a1.act','e1.act','e1.s'],u:{a1:{s:'5/0/8'}}});
const 승=id('일격의승부사','U');
F('U04092','상태',{a:['U04092'],e:[x('적','4/2/30')],prep:S=>{S.players[1].field[0].st=[{name:'중급강화',left:3,n:0,total:3}]}},{hit:['a1>e1:2','e1>a1:0'],skip:['a1.act','e1.act','e1.s','a1.s'],u:{}});
F('U04092','상태없음',{a:['U04092'],e:[x('적','4/2/30')]},{hit:['a1>e1:0','e1>a1:4'],skip:['a1.act','e1.act','a1.s','a','aG','e1.k'],u:{}});
R('U04092','상성',{a:['U04092'],e:[u]},sum(승),{a:['a1','+일격의승부사'],skip:['aS','aH','+일격의승부사.*'],u:{a1:sameAsBase('U04092',[1,0,1]),'+일격의승부사':'any'}});
for(const i of ['U04717','U06256']){ F(i,'봉쇄',{a:[i],e:[x('적','0/0/30','sk=관통공격')],xo:{st:'2 / 0 / 9'}},{skip:['a1.act','e1.act','a1.s','e1.s'],u:{e1:{sk:'일반공격'}}}); F(i,'AP0',{a:[i],e:[x('적','0/0/30','sk=관통공격')],xo:{st:'0 / 0 / 9'}},{skip:['a1.act','e1.act'],u:{}}); }
R('U04717','소환 S랭크',{e:[u]},sum('U04717'),{a:['+커시드아이'],skip:['aH','aS'],u:{'+커시드아이':{st:'트랜스랭크5'}}});
const boar=id('루나틱보어','U'); R('U04962','상성',{a:['U04962'],e:[u]},sum(boar),{a:['a1','+루나틱보어'],skip:['aS','aH','a1.coin','+루나틱보어.*'],u:{a1:sameAsBase('U04962',[0,0,1]),'+루나틱보어':'any'}});
R('U05453','소환 중독',{e:[u]},sum('U05453'),{a:['+스피릿서머너'],skip:['aH','aS'],u:{'+스피릿서머너':{st:'하급중독4',s:'1/0/1'}}});
R('U05810','소환 3턴',{turn:3,e:[u]},sum('U05810'),{a:['+어린펭귄기사'],skip:['aH','aS'],u:{'+어린펭귄기사':{item:'차가운단검',rate:.1}}});
R('U05810','소환 2턴',{turn:2,e:[u]},sum('U05810'),{a:['+어린펭귄기사'],skip:['aH','aS'],u:{'+어린펭귄기사':{item:''}}});
const chef=id('펭귄조리장','U'); pair('U05810',chef,{s:stp('U05810',[2,0,2]),item:'차가운단검'},{s:stp(chef,[2,0,2])});
F('U06028','흡혈',{a:['U06028'],e:[Z]},{hit:['a1>e1:4','e1>a1:0'],skip:['a1.act','e1.act','e1.s'],u:{a1:{s:'4/1/4'}}});
const cnt=id('카운트','U'); pair('U06028',cnt,{s:stp('U06028',[1,0,0])},{s:stp(cnt,[1,0,1])});
F('U06305','흡혈',{a:['U06305'],e:[Z]},{hit:['a1>e1:3','e1>a1:0'],skip:['a1.act','e1.act','e1.s'],u:{a1:{s:'3/0/8'}}});
R('U06305','소환 회복',{e:[u]},sum('U06305'),{a:['+웨어배트'],skip:['aH','aS'],u:{'+웨어배트':{st:'중급생명회복1',s:'3/0/6'}}});
F('U06399','관통',{a:['U06399'],e:[x('적','0/3/30')]},{hit:['a1>e1:3','e1>a1:0'],skip:['a1.act','e1.act','e1.s','a1.s'],u:{}});
const mask=id('가면의배우','U'); pair('U06399',mask,{s:stp('U06399',[1,0,1])},{s:stp(mask,[2,0,2])});
F('U06781','석화',{a:['U06781'],e:[x('적','5/1/30')],xo:{st:'2 / 0 / 5'}},{hit:['a1>e1:0','e1>a1:0'],skip:['a1.act','e1.act'],u:{e1:{s:'0/2/30'}}});
F('U06781','AP0',{a:['U06781'],e:[x('적','5/1/30')]},{skip:['a1.act','e1.act','a1.s','a','aG'],u:{e1:{s:'5/1/30'}}});
F('U06969','약탈 코인차3',{coin:true,a:['U06969'],e:[x('적','0/0/30','coin=+C1/0/0')]},{hit:['a1>e1:4','e1>a1:0'],skip:['a1.act','e1.act','e1.s','a1.s'],u:{}});
F('U06969','코인차0',{coin:true,a:['U06969'],e:[x('적','0/0/30','coin=+C4/0/0')]},{hit:['a1>e1:1','e1>a1:0'],skip:['a1.act','e1.act','e1.s','a1.s'],u:{}});
const ab=(n)=>x(n,'0/0/20','sk=연합공격');
F('U08462','연합2',{a:['U08462',ab('가'),ab('나'),x('다','0/0/20')],e:[x('적','0/0/30'),x('ㄴ','0/0/30'),x('ㄷ','0/0/30'),x('ㄹ','0/0/30')]},{skip:['a1.act','e1.act','e2.act','e3.act','e4.act','a1.s','a2.act','a3.act','a4.act','e1.s'],f:(s,h)=>h[0]!=='a1>e1:4'?'타격 '+h[0]:''});
F('U08462','연합0',{a:['U08462'],e:[Z]},{hit:['a1>e1:2','e1>a1:0'],skip:['a1.act','e1.act','e1.s','a1.s'],u:{}});
F('U08462','헌신',{atk:1,a:['U08462',x('뒤','0/0/20')],e:[x('킬','30/0/30')]},{skip:['e1.act','e1.s','e1.k','aL','aG','a2.act'],a:['a2'],u:{a2:{s:'1/1/21'}}});
end();
