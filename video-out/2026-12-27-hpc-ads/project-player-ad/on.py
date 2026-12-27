import json,sys,glob,numpy as np
from f0 import rd
def lines(f):
    w=json.load(open(f+'.json'))['w'];a=rd(f);sr=16000;h=160
    e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]);th=max(.006,e.max()*.04);sp=e>th
    # speech runs separated by >=0.35s silence
    runs=[];s=None;gap=0
    for i,v in enumerate(sp):
        if v:
            if s is None:s=i
            gap=0
        elif s is not None:
            gap+=1
            if gap>35: runs.append((s*.01,(i-gap+1)*.01));s=None
    if s is not None: runs.append((s*.01,len(sp)*.01))
    out=[]
    for rs,re in runs:
        ws=[x for x in w if rs-.15<=(x[1]+x[2])/2<=re+.15]
        if not ws: continue
        first=ws[0];d1=first[2]-rs   # true duration of first word: energy onset -> whisper end
        out.append((' '.join(x[0] for x in ws),round(re-rs,2),round(d1,2),[round(x[2]-x[1],2) for x in ws[1:]]))
    return out
if __name__=='__main__':
    for f in sys.argv[1:]:
        print(f)
        for l in lines(f): print('   %-52s dur %.2f first %.2f rest %s'%l)
