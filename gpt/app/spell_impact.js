// UI-only target extraction. The engine's selected targets and public replay
// snapshots are authoritative; an opposing combatant is not a spell target.
const fields=(b,p)=>b?.[p]?.field||[];
const at=(b,p,slot)=>fields(b,p).find(u=>u?.engineSlot===slot);
const instance=(b,p,u)=>u?.key!=null?fields(b,p).find(v=>v?.key===u.key&&v.id===u.id):at(b,p,u?.engineSlot);
const signature=u=>JSON.stringify([u?.view?.stats?.map(s=>s.value),u?.view?.statuses,u?.view?.skills,u?.view?.changes,u?.view?.souls,u?.souls,u?.item,u?.itemSouls]);
const boundary=e=>['magic','enchant','coin','hit','direct','phase','turn','end','enchantEnd','enchantIdle'].includes(e.e);
const targetedEvent=e=>['destroy','magicGone','transform','status','statusGone','level','equip'].includes(e.e);
const destructive=e=>['destroy','magicGone','transform'].includes(e.e);
const noCardTarget=new Set(['create_card','shuffle','draw_card','modify_life','generate_soul','remove_soul','modify_lp','modify_hero_point']);
export function spellImpactTargets(events,index){
  const cast=events[index];
  if(!cast||cast.hidden||!['magic','enchant'].includes(cast.e)||!cast.board)return [];
  const base=cast.board,targets=new Map();
  const sourceP=cast.p,sourceSlot=cast.slot;
  function add(p,u){
    if(![0,1].includes(p)||!u||!['U','M','hidden'].includes(u.kind))return;
    if(cast.e==='magic'&&p===sourceP&&u.engineSlot===sourceSlot)return;
    const initial=instance(base,p,u);
    if(!initial)return; // not present at cast time (e.g. a newly summoned card)
    if(u.kind==='hidden'){
      if(initial.kind!=='hidden'||initial.engineSlot!==u.engineSlot)return;
      targets.set(p+':hidden:'+initial.engineSlot,{p,slot:initial.engineSlot,hidden:true});
    }else if(initial.id&&initial.key!=null){
      targets.set(p+':'+initial.key,{p,slot:initial.engineSlot,id:initial.id,key:initial.key});
    }
  }
  let before=base,group=[];
  for(let i=index+1;i<events.length;i++){
    const e=events[i];
    if(boundary(e))break;
    if(e.e!=='effect'){group.push(e);continue;}
    // Each effect completion is a boundary. Never attribute other cards' effects.
    if(e.id===cast.id&&e.n>0&&e.cond!==false&&e.board){
      for(const pair of e.targets||[]){
        if(!Array.isArray(pair)||pair.length!==2)continue;
        const [p,slot]=pair;
        // Slot indices are the engine's physical indices, not compacted display indices.
        add(p,at(before,p,slot));
      }
      // A real target list outranks incidental aura/stat changes. Custom rows
      // without one can use explicit events or changed public instances, but
      // pure creation/player/hand operations do not imply a target card.
      if(!e.targets?.length&&!noCardTarget.has(e.op)){
      for(const event of group){
        if(!targetedEvent(event)||event.e==='equip'&&event.by!=='effect')continue;
        const old=at(before,event.p,event.slot);
        if(old&&(destructive(event)||old.kind==='U'))add(event.p,old);
      }
      for(const p of [0,1])for(const u of fields(before,p)){
        if(!u||u.kind!=='U'||u.key==null)continue;
        const after=instance(e.board,p,u);
        if(after&&signature(u)!==signature(after))add(p,u);
      }
      }
    }
    before=e.board||before;group=[];
  }
  return [...targets.values()];
}
