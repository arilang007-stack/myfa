// Diagnostic archive. The optional credential store is separate from replay records.
const ROOT='https://api.github.com/repos/arilang007-stack/myfa/contents/gpt/replays/';
export const replayDirectory='https://github.com/arilang007-stack/myfa/tree/chatgpt-engine/gpt/replays';
const BRANCH='chatgpt-engine', PREFIX='myfa.replay.v1.', LAST=PREFIX+'last', HISTORY='myfa.matchSummary.v1', HISTORY_LIMIT=300;
const encode=s=>{
  const bytes=new TextEncoder().encode(s);
  let binary='';
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary);
};
const json=x=>JSON.parse(JSON.stringify(x));
const stamp=(S)=>({turn:S.turn,phase:S.phase,winner:S.winner,players:S.players.map(p=>({
  life:p.life,lp:p.lp,soul:p.soul,deck:p.deck.length,hand:p.hand.map(c=>c?.id||null),
  field:p.field.map(u=>u?{id:u.card?.id,kind:u.kind,lv:u.lv,acted:u.acted}:null),
  grave:p.grave.length
}))});
// Browser-local result summaries are not the diagnostic upload queue.
export function matchSummary(r,uploaded=false){
  if(r?.schema!==1||typeof r.id!=='string'||!['complete','abandoned','interrupted','error'].includes(r.status))return null;
  const final=r.final||r.actions?.at(-1)?.after||r.initial;
  const result=r.status==='complete'?(final?.winner===0?'win':final?.winner===1?'loss':'draw'):'interrupted';
  return {id:r.id,createdAt:r.createdAt||'',endedAt:r.endedAt||r.createdAt||'',status:r.status,result,
    deckNumbers:(r.deckNumbers||[]).slice(0,2).map(String),level:r.level||'',
    turn:Number.isFinite(final?.turn)?final.turn:null,life:final?.players?.slice(0,2).map(p=>p.life)||[],
    uploaded:!!uploaded};
}
export function createReplayArchive({storage,fetchImpl=globalThis.fetch,now=()=>new Date(),makeId=()=>globalThis.crypto.randomUUID?.()||Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('-'),onChange=()=>{},credentialStore=null,revision='20261227-archive29'}={}){
  let token='',current=null,sending=false,last='',message='',storageError=false;
  let credentialStatus=credentialStore?'loading':'unsupported',generation=0,credentialQueue=Promise.resolve();
  const records=new Map(),summaries=new Map();
  let restoringLast=null;
  function safe(op){try{return op();}catch{storageError=true;return undefined;}}
  function history(){return [...summaries.values()].sort((a,b)=>String(b.endedAt).localeCompare(String(a.endedAt))||b.id.localeCompare(a.id)).map(json);}
  function remember(r,uploaded=false){
    const v=matchSummary(r,uploaded);if(!v)return;
    v.uploaded=v.uploaded||summaries.get(v.id)?.uploaded===true;
    summaries.set(v.id,v);
    const rows=history().slice(0,HISTORY_LIMIT);
    summaries.clear();for(const row of rows)summaries.set(row.id,row);
    safe(()=>storage.setItem(HISTORY,JSON.stringify(rows)));
  }
  safe(()=>{
    const stored=JSON.parse(storage.getItem(HISTORY)||'[]');
    if(Array.isArray(stored))for(const r of stored.slice(0,HISTORY_LIMIT)){if(r&&typeof r.id==='string'&&['win','loss','draw','interrupted'].includes(r.result))summaries.set(r.id,r);}
  });
  safe(()=>{
    last=storage.getItem(LAST)||'';
    for(let i=0;i<storage.length;i++){
      const key=storage.key(i);
      if(!key?.startsWith(PREFIX)||key===LAST)continue;
      const r=JSON.parse(storage.getItem(key));
      if(r?.schema!==1||typeof r.id!=='string'||!Array.isArray(r.actions))continue;
      // A previous game left open across a refresh can still be diagnosed.
      if(r.status==='playing'){r.status='interrupted';r.endedAt=now().toISOString();storage.setItem(key,JSON.stringify(r));}
      records.set(r.id,r);remember(r);
    }
  });
  const state=()=>({connected:!!token,sending,pending:[...records.values()].filter(r=>r.status!=='playing').length,last,message,storageError,credentialStatus});
  function notify(){onChange(state());}
  const write=r=>{records.set(r.id,r);safe(()=>storage.setItem(PREFIX+r.id,JSON.stringify(r)));remember(r);notify();};
  const remove=r=>{remember(r,true);records.delete(r.id);safe(()=>storage.removeItem(PREFIX+r.id));last=r.id;safe(()=>storage.setItem(LAST,last));notify();};
  // Older releases retained only the ID of the most recently uploaded match.
  // Restore that one known local ID, never enumerate or import other players.
  async function restoreLast(load){
    const id=last;if(!id||summaries.has(id)||!/^[a-zA-Z0-9-]+$/.test(id)||typeof load!=='function')return;
    if(restoringLast)return restoringLast;
    restoringLast=Promise.resolve().then(()=>load(id)).then(r=>{if(r?.id===id)remember(r,true);}).catch(()=>{}).finally(()=>{restoringLast=null;});
    return restoringLast;
  }
  function finish(status='abandoned',S=null){
    if(!current)return;
    current.status=status;current.endedAt=now().toISOString();
    if(S)current.final=json(stamp(S));
    const r=current;current=null;write(r);void flush();
  }
  function begin(meta,S){
    finish('abandoned');
    const id=now().toISOString().replace(/[^0-9]/g,'')+'-'+makeId().replace(/[^a-zA-Z0-9-]/g,'');
    current={schema:1,id,createdAt:now().toISOString(),revision,status:'playing',...json(meta),
      initial:json(stamp(S)),opening:json(S.log),actions:[]};
    write(current);
  }
  function record(S,side,action,before,problem=null){
    if(!current)return;
    current.actions.push(json({side,action,events:S.log.slice(before),after:stamp(S),...(problem?{error:String(problem).slice(0,300)}:{})}));
    write(current);
    if(problem)finish('error',S);else if(S.phase==='over')finish('complete',S);
  }
  function request(url,auth,options={}){
    return fetchImpl(url,{...options,credentials:'omit',redirect:'error',headers:{
      Accept:'application/vnd.github+json',Authorization:'Bearer '+auth,'X-GitHub-Api-Version':'2022-11-28',
      ...(options.headers||{})
    }});
  }
  async function flush(){
    if(!token||sending)return;
    sending=true;message='GitHub 저장 중';notify();
    let failed=false;
    try{
      for(const r of [...records.values()].filter(x=>x.status!=='playing').sort((a,b)=>a.createdAt.localeCompare(b.createdAt))){
        if(!token)break;
        const auth=token;
        const url=ROOT+encodeURIComponent(r.id)+'.json';
        const content=encode(JSON.stringify(r,null,2)+'\n');
        // Unique names mean there is never a need to replace another game.
        const res=await request(url,auth,{method:'PUT',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({message:'대전 기록 '+r.id,branch:BRANCH,content})});
        if(res.ok){remove(r);continue;}
        if(res.status===409||res.status===422){
          // A lost success response may be retried. Only accept an identical file.
          const found=await request(url+'?ref='+BRANCH,auth);
          if(found.ok){
            const data=await found.json();
            if(data.encoding==='base64'&&data.content?.replace(/\s/g,'')===content){remove(r);continue;}
          }
        }
        if(res.status===401){if(token===auth){token='';forgetCredential();}failed=true;message='GitHub 토큰이 만료되었거나 인증에 실패했습니다. 다시 연결해 주세요.';break;}
        if(res.status===403){failed=true;message='GitHub 권한 또는 요청 제한 오류 (HTTP 403). 권한 확인 후 다시 보내세요.';break;}
        failed=true;message='GitHub 저장 실패 (HTTP '+res.status+'). 재연결 후 다시 시도하세요.';break;
      }
      if(![...records.values()].some(r=>r.status!=='playing'))message=last?'최근 대전 GitHub 저장 완료':'연결 준비 완료';
    }catch{failed=true;message=storageError?'네트워크 오류. 기기 저장도 실패해 이 탭에만 기록이 남아 있습니다.':'네트워크 오류. 대전 기록은 기기에 보관됩니다.';}
    finally{sending=false;notify();if(!failed&&token&&[...records.values()].some(r=>r.status!=='playing'))void flush();}
  }
  // Serialize changes so a disconnect cannot leave an earlier save behind.
  function changeCredential(status,op,success){
    const g=++generation;
    credentialStatus=status;notify();
    credentialQueue=credentialQueue.catch(()=>{}).then(op).then(()=>{
      if(g!==generation)return;
      credentialStatus=success;notify();
    },()=>{
      if(g!==generation)return;
      credentialStatus=status==='saving'?'save-error':'clear-error';notify();
    });
    return credentialQueue;
  }
  function forgetCredential(){
    if(credentialStore)return changeCredential('clearing',()=>credentialStore.clear(),'none');
    generation++;credentialStatus='none';notify();return Promise.resolve();
  }
  function connect(value){
    const key=String(value||'').trim();
    if(!key.startsWith('github_pat_')){message='Fine-grained 토큰을 입력해 주세요.';notify();return;}
    token=key;message='자동 저장 연결 준비 완료';
    let persisted;
    if(credentialStore)persisted=changeCredential('saving',()=>credentialStore.save(key),'saved');
    else {generation++;credentialStatus='unsupported';notify();}
    void flush();
    return persisted;
  }
  function disconnect(){
    token='';message='GitHub 연결 해제. 대전은 기기에 계속 기록됩니다.';
    void forgetCredential();
  }
  const ready=(async()=>{
    if(!credentialStore)return;
    const g=generation;
    try{
      const saved=await credentialStore.load();
      if(g!==generation)return;
      if(saved&&typeof saved==='string'&&saved.startsWith('github_pat_')){
        token=saved;credentialStatus='saved';message='저장된 인증으로 자동 연결';notify();void flush();
      }else{credentialStatus='none';notify();}
    }catch{
      if(g===generation){credentialStatus='restore-error';notify();}
    }
  })();
  return {begin,record,finish,connect,disconnect,flush,state,ready,history,restoreLast};
}
