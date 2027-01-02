// Presentation-only picker. Native selects remain the authoritative inputs.
export const deckAttributes=['불','물','숲','대지','금속','빛','암흑','듀얼','무속성'];
const colors={불:'#f87958',물:'#72bdff',숲:'#76da8d',대지:'#e3ac76',금속:'#c5d3dd',빛:'#ffdd82',암흑:'#b695fb',듀얼:'#dcb4ff',무속성:'#b3c3d4'};
export function deckAttribute(d,cards){
  const declared=/^\[([^\]]+)\]/.exec(d.name||'')?.[1];
  if(!String(d.no).startsWith('local-')&&deckAttributes.includes(declared))return declared;
  if(!String(d.no).startsWith('local-')&&/무속성/.test(d.name||''))return '무속성';
  const counts=new Map();
  for(const [id,n] of d.cards||[]){
    const c=cards[id];if(!c||c.t==='L')continue;
    const at=deckAttributes.includes(c.at)?c.at:'무속성';
    counts.set(at,(counts.get(at)||0)+n);
  }
  const rows=[...counts].sort((a,b)=>b[1]-a[1]),sum=rows.reduce((n,r)=>n+r[1],0);
  if(!sum)return '무속성';
  return rows[0][1]/sum>=.8?rows[0][0]:'듀얼';
}
export function representativeCard(d,cards){
  const norm=s=>String(s||'').replace(/\s/g,'').toLowerCase(),title=norm(d.name);
  const all=(d.cards||[]).filter(([id])=>cards[id]);
  const units=all.filter(([id])=>cards[id].t==='U'),pool=units.length?units:all;
  return [...pool].sort(([a,an],[b,bn])=>{
    const A=cards[a],B=cards[b],am=norm(A.n),bm=norm(B.n);
    const score=(s)=>s&&title.includes(s)?s.length:0;
    return score(bm)-score(am)||bn-an||(B.dp||0)-(A.dp||0)||a.localeCompare(b);
  })[0]?.[0]||null;
}
const make=(tag,cl,txt)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt!=null)e.textContent=txt;return e;};
export function attachLobbyDeckPicker({decks,cards,asset,cardArtId}){
  const get=id=>document.getElementById(id),dialog=get('deck-picker');
  if(!dialog||!get('deck-open')||!get('opponent-open'))return;
  const search=get('deck-picker-search'),filters=get('deck-picker-filters'),list=get('deck-picker-list');
  let target='deck',attr='전체',query='';
  function badge(at){const a=make('span','deck-picker-attribute',at);a.style.setProperty('--deck-color',colors[at]||colors.무속성);return a;}
  function contents(d){
    const id=representativeCard(d,cards),at=deckAttribute(d,cards),wrap=make('span','deck-picker-info');
    const art=make('span','deck-picker-art');
    if(id){const im=make('img');im.alt=cards[id].n;im.loading='lazy';const ref=cardArtId(cards,id);if(ref)im.src=asset('cards/'+ref+'.webp');im.addEventListener('error',()=>im.remove(),{once:true});art.append(im);}
    const text=make('span','deck-picker-description');
    const title=make('strong','',String(d.name||'').replace(/^\[[^\]]+\]\s*/,''));title.title=d.name;
    const meta=make('span','deck-picker-meta');meta.append(badge(at),make('span','',d.rule+' · '+(d.cards||[]).reduce((n,r)=>n+r[1],0)+'장'));
    text.append(title,meta);wrap.append(art,text);return wrap;
  }
  function sync(){
    for(const k of ['deck','opponent']){
      const select=get(k),button=get(k+'-open'),d=decks.find(x=>String(x.no)===select.value);
      if(d){button.replaceChildren(contents(d),make('span','deck-picker-arrow','▾'));button.disabled=select.disabled;button.hidden=false;button.setAttribute('aria-label',(k==='deck'?'내 덱 선택: ':'상대 덱 선택: ')+d.name);select.dataset.pickerReady='1';select.tabIndex=-1;select.setAttribute('aria-hidden','true');}
    }
  }
  function render(){
    const q=query.trim().toLocaleLowerCase(),rows=decks.filter(d=>(attr==='전체'||deckAttribute(d,cards)===attr)&&(!q||[d.name,d.no,d.rule,deckAttribute(d,cards)].join(' ').toLocaleLowerCase().includes(q)));
    for(const el of filters.children)el.setAttribute('aria-pressed',String(el.dataset.attr===attr));
    list.replaceChildren();
    for(const d of rows){
      const b=make('button','deck-picker-option');b.type='button';b.dataset.deckNo=String(d.no);
      const chosen=String(d.no)===get(target).value;b.setAttribute('aria-pressed',String(chosen));b.append(contents(d),make('span','deck-picker-check',chosen?'✓':''));
      b.onclick=()=>{get(target).value=String(d.no);get(target).dispatchEvent(new Event('change',{bubbles:true}));dialog.close();get(target+'-open').focus();};
      list.append(b);
    }
    if(!rows.length)list.append(make('p','deck-picker-empty','조건에 맞는 덱이 없습니다.'));
    get('deck-picker-total').textContent=rows.length+'개 덱';
  }
  for(const at of ['전체',...deckAttributes]){
    const b=make('button','deck-filter');b.type='button';b.dataset.attr=at;
    b.append(at==='전체'?make('span','','전체'):badge(at));b.onclick=()=>{attr=at;render();};filters.append(b);
  }
  for(const k of ['deck','opponent']){
    const select=get(k);get(k+'-open').onclick=()=>{
      target=k;attr='전체';query='';search.value='';
      get('deck-picker-title').textContent=k==='deck'?'내 덱 선택':'상대 덱 선택';
      render();dialog.showModal();list.scrollTop=0;
    };
    select.addEventListener('change',sync);
    if(globalThis.MutationObserver)new MutationObserver(sync).observe(select,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
  }
  search.addEventListener('input',()=>{query=search.value;render();list.scrollTop=0;});
  get('deck-picker-close').onclick=()=>dialog.close();sync();
}
