const key='myfa.workshop.v1';
export function validDeck(d,cards){
  if(!d || !['무제한','천포'].includes(d.rule)||!Array.isArray(d.cards)||d.cards.length>50)return false;
  let n=0,p=0;
  const seen=new Set();
  for(const pair of d.cards){
    if(!Array.isArray(pair)||pair.length!==2)return false;
    const [id,q]=pair,c=cards[id];
    if(typeof id!=='string'||!Object.hasOwn(cards,id)||seen.has(id)||!Number.isInteger(q)||q<1||q>c.dl)return false;
    seen.add(id);n+=q;p+=q*c.dp;
  }
  return n===50&&(d.rule==='무제한'||p<=1000);
}
export function attachWorkshop({decks,cards,textMap,effects,gradeOf,skillNames,noteLines,coinFormulas,effectLabel,cardWords}){
  const el=id=>document.getElementById(id),btn=el('edit-deck');
  if(!btn)return;
  const read=()=>{
    const rows=JSON.parse(localStorage.getItem(key)||'[]');
    if(!Array.isArray(rows))throw Error();
    return rows;
  };
  function register(d){
    if(!validDeck(d,cards)||!/^local-[0-9a-f-]+$/.test(d.no)||typeof d.name!=='string')return;
    const i=decks.findIndex(x=>x.no===d.no);
    if(i<0)decks.push(d);else decks[i]=d;
    for(const id of ['deck','opponent']){
      const s=el(id),o=[...s.options].find(x=>x.value===d.no)||new Option('',d.no);
      o.textContent='['+d.rule+'] '+d.name;
      if(!o.parentNode)s.add(o);
    }
  }
  try{read().forEach(register)}catch{}
  btn.disabled=false;
  btn.onclick=()=>{
    const src=decks.find(x=>String(x.no)===el('deck').value);
    const frame=document.createElement('iframe');
    frame.title='덱 편집실';
    frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:none;background:#111b15;z-index:2147483647';
    function close(){frame.remove();btn.focus()}
    frame.workshop={cards,textMap,effects,gradeOf,skillNames,noteLines,coinFormulas,effectLabel,cardWords,src,close,save(d){
      if(!validDeck(d,cards))return false;
      const rows=read().filter(x=>x?.no!==d.no);
      localStorage.setItem(key,JSON.stringify([...rows,d]));
      register(d);el('deck').value=d.no;el('deck').dispatchEvent(new Event('change',{bubbles:true}));return true;
    }};
    frame.src='./deck-editor.html?v=20270102-original-wording';
    document.body.append(frame);
  };
}


