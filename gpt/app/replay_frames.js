// Public event presentation only. No use of hidden hands/decks, RNG or rule calculations.
const phaseLabels={enchant:'인챈트 준비',battle:'전투 시작',battleEnd:'전투 종료',soulCost:'소울코스트'};
const who=p=>p===0?'나':p===1?'상대':'';
const cardPair=e=>[e.source,e.target].filter(Boolean);
const same=(a,b)=>a&&b&&a.p===b.p&&a.slot===b.slot&&a.id===b.id;
export function replayFrames(events,definitions) {
  const output=[];let previousPair=[];
  for(const e of events){
    let title,info='',cards=[],ms=420,kind=e.e;
    switch(e.e){
      case 'phase':
        if(!phaseLabels[e.phase])continue;
        title=phaseLabels[e.phase];kind='phase-'+e.phase;previousPair=[];break;
      case 'coin':
        cards=[e.a,e.d].filter(Boolean);
        title=cards.some(v=>v.rolled!==false)?'코인 판정':'전투 대치';
        info=cards.some(v=>v.rolled===false)?'이미 판정한 코인은 이번 턴 유지':'';
        ms=cards.some(v=>v.rolled!==false&&v.f?.length)?1300:650;
        previousPair=cards;break;
      case 'hit':
        title=e.kind==='counter'?'반격':'공격';
        info=who(e.p)+' HP 피해 '+e.dmg;ms=850;
        cards=cardPair(e).map((v,i)=>{
          const before=previousPair.find(x=>same(x,v));
          return {...v,action:i===0?'strike':'impact',previous:before?.stats};
        });
        previousPair=cards;break;
      case 'direct':
        title='직접 공격';info=who(e.p)+' LIFE '+e.life;ms=730;
        cards=e.source?[{...e.source,action:'strike'}]:[];previousPair=[];break;
      case 'magic':
        title='마법 발동';info=who(e.p)+' · '+(definitions[e.id]?.n||'마법');
        cards=[{p:e.p,slot:e.slot,id:e.id,action:'cast'}];ms=1000;previousPair=[];break;
      case 'enchant':
        title='인챈트 발동';info=who(e.field)+' '+(e.slot+1)+'번 칸';
        cards=[{p:e.owner,id:e.id,action:'cast'}];ms=1000;previousPair=[];break;
      case 'destroy':
        title=e.why==='exile'||e.why==='removed'?'카드 제거':'카드 파괴';info=who(e.p)+' '+(e.slot+1)+'번 칸';
        // A face-down enemy card can be destroyed without ever being revealed.
        cards=[{p:e.p,slot:e.slot,id:e.p===0||definitions[e.id]?.t==='U'?e.id:null,hidden:true,action:'destroy'}];
        ms=780;previousPair=[];break;
      case 'status':
        title='상태 부여';info=who(e.p)+' '+(e.slot+1)+'번 · '+e.name+(e.turns>0?' ('+e.turns+'턴)':'');ms=560;break;
      case 'statusGone':
        title='상태 해제';info=who(e.p)+' '+(e.slot+1)+'번 · '+e.name;ms=440;break;
      case 'upkeep':
        title='소울 비용';info=who(e.p)+' 유지비 '+e.up+' · 지불 '+e.paid+' · LIFE '+e.life;break;
      case 'draw':
        title='핸드 보충';info=who(e.p)+' '+e.n+'장 · LIFE '+e.life;break;
      case 'end':
        title=e.winner===0?'승리':e.winner===1?'패배':'무승부';kind='end';ms=650;break;
      default:continue;
    }
    output.push({title,info,cards,ms,kind});
  }
  return output;
}
