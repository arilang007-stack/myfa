# 영상 소리에서 원작 효과음 찾기: 로그 스펙트로그램 정규화 상관
import os,glob,json,numpy as np
from scipy.io import wavfile
from scipy.signal import stft,fftconvolve
def spec(x):
    f,t,Z=stft(x.astype(np.float32)/32768,fs=16000,nperseg=512,noverlap=352)  # hop 160 = 10ms
    S=np.log1p(np.abs(Z)*50)[8:200]  # 250Hz~6.2kHz
    return S
vids={os.path.basename(p)[:-4]:spec(wavfile.read(p)[1]) for p in sorted(glob.glob('aud/*.wav'))}
res={}
for p in sorted(glob.glob('sfx16/*.wav')):
    name=os.path.basename(p)[:-4]; x=wavfile.read(p)[1]
    if x.ndim>1: x=x[:,0]
    S=spec(x); e=S.sum(0); act=np.where(e>e.max()*0.15)[0]
    if len(act)<3: continue
    S=S[:,act[0]:act[0]+80]  # 최대 0.8초
    L=S.shape[1]; S=S-S.mean(); Sn=np.linalg.norm(S)
    hits=[]
    for v,V in vids.items():
        if V.shape[1]<L: continue
        num=sum(fftconvolve(V[i],S[i][::-1],mode='valid') for i in range(V.shape[0]))
        # 패치 평균 빼기 보정
        cs=np.cumsum(np.pad(V.sum(0),(1,0))); cs2=np.cumsum(np.pad((V**2).sum(0),(1,0)))
        n=V.shape[0]*L; sm=cs[L:]-cs[:-L]; sq=cs2[L:]-cs2[:-L]
        var=np.maximum(sq-sm**2/n,1e-6)
        sc=num/(Sn*np.sqrt(var))
        i=0
        idx=np.argsort(-sc)
        taken=[]
        for j in idx[:400]:
            if sc[j]<0.55: break
            if all(abs(j-k)>50 for k in taken): taken.append(j); hits.append((v,round(j/100,2),round(float(sc[j]),3)))
    res[name]=sorted(hits,key=lambda h:-h[2])[:40]
json.dump(res,open('sfx_hits.json','w'),ensure_ascii=False)
for k,v in sorted(res.items(),key=lambda kv:-len(kv[1])):
    print(k,len(v),v[:3])
