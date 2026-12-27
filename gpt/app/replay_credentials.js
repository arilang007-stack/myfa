// Credential storage is scoped to this browser origin. The key is non-extractable
// and the token is encrypted; trusted scripts on the same origin can still use it.
const DB='myfa-replay-credentials-v1',STORE='credentials',ID='github';
function indexedRecords(indexedDB){
  const open=()=>new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB,1);let blocked=false;
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};
    req.onsuccess=()=>{if(blocked)req.result.close();else resolve(req.result);};
    req.onerror=()=>reject(Error('credential database unavailable'));
    req.onblocked=()=>{blocked=true;reject(Error('credential database blocked'));};
  });
  async function use(mode,op){
    const db=await open();
    try{return await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,mode),r=op(tx.objectStore(STORE));let result;
      r.onsuccess=()=>{result=r.result;};
      tx.oncomplete=()=>resolve(result);
      tx.onerror=tx.onabort=()=>reject(Error('credential transaction failed'));
    });}finally{db.close();}
  }
  return {get:()=>use('readonly',s=>s.get(ID)),set:v=>use('readwrite',s=>s.put(v,ID)),clear:()=>use('readwrite',s=>s.delete(ID))};
}
export function createReplayCredentials({crypto=globalThis.crypto,indexedDB=globalThis.indexedDB,records=null}={}){
  if(!crypto?.subtle||!crypto?.getRandomValues||(!indexedDB&&!records))return null;
  const db=records||indexedRecords(indexedDB),subtle=crypto.subtle;
  const aad=new TextEncoder().encode('myfa-replay:github:v1');
  async function load(){
    const r=await db.get();if(!r)return '';
    if(r.v!==1||!r.key||!r.iv||!r.ciphertext)throw Error('credential data invalid');
    const bytes=await subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData:aad},r.key,r.ciphertext);
    return new TextDecoder().decode(bytes);
  }
  return {
    load,
    async save(token){
      const key=await subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const ciphertext=await subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,new TextEncoder().encode(token));
      await db.set({v:1,key,iv,ciphertext});
      // Verify the committed record can actually be read and decrypted from storage.
      if(await load()!==token)throw Error('credential read-back failed');
    },
    async clear(){await db.clear();}
  };
}
