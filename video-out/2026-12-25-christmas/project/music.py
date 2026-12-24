import mido, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; B=0.375; T0=4.5
def render(tracks,name,gain=.6):
    m=mido.MidiFile(ticks_per_beat=480); tr=mido.MidiTrack(); m.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo',tempo=500000)); ev=[]   # 1 beat = .5 s => 960 ticks/s
    for ch,prog,vol,pan,notes in tracks:
        ev.append((0,0,mido.Message('program_change',channel=ch,program=prog)));ev.append((0,0,mido.Message('control_change',channel=ch,control=7,value=vol)));ev.append((0,0,mido.Message('control_change',channel=ch,control=10,value=pan)))
        for t,d,p,v in notes:
            ev.append((t+.01,2,mido.Message('note_on',channel=ch,note=p,velocity=min(127,int(v)))));ev.append((t+.01+d,1,mido.Message('note_off',channel=ch,note=p,velocity=0)))
    ev.sort(key=lambda e:(e[0],e[1])); last=0
    for t,_,msg in ev:
        k=round(t*960); tr.append(msg.copy(time=k-last)); last=k
    m.save(name+'.mid'); subprocess.run(['fluidsynth','-ni','-g',str(gain),'-r',str(SR),'-F',name+'.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',name+'.mid'],check=True,capture_output=True)
    r,a=wavfile.read(name+'.wav'); a=a.astype(np.float32)/32768; N=int(29.6*SR); a=a[:N]; return np.pad(a,((0,N-len(a)),(0,0)))
C,D,E,F,G,A,Bn,c,d,e,f,g=60,62,64,65,67,69,71,72,74,76,77,79
# melody (beat, dur, pitch)
ph1=[(0,1,e),(1,1,e),(2,2,e),(4,1,e),(5,1,e),(6,2,e),(8,1,e),(9,1,g),(10,1.5,c),(11.5,.5,d),(12,4,e)]
ph2=[(16,1,f),(17,1,f),(18,1.5,f),(19.5,.5,f),(20,1,f),(21,1,e),(22,1,e),(23,.5,e),(23.5,.5,e),(24,1,e),(25,1,d),(26,1,d),(27,1,e),(28,2,d),(30,2,g)]
mel=[(T0+b*B,l*B*.9,p) for b,l,p in ph1+ph2]
R=T0+36*B        # 18.0
end=[(24,1,g),(25,1,g),(26,1,f),(27,1,d),(28,6,c)]
mel2=[(R+b*B,l*B*.92,p) for b,l,p in ph1]+[(R+(b-8)*B,l*B*.95,p) for b,l,p in end]
prog=[('C',0),('C',1),('C',2),('C',3),('F',4),('C',5),('D',6),('G',7),('G',8)]
prog2=[('C',12-0),('C',13),('C',14),('C',15),('G',16),('C',17)]
ch={'C':(48,[60,64,67]),'F':(53,[60,65,69]),'D':(50,[62,66,69]),'G':(43,[59,62,67])}
ch['G']=(55-12,[59,62,65,67])
allp=prog+[(n,k-3) for n,k in prog2]   # bars 9..14
harm=[(t,l,{e:c,g:e,f:d,d:71,c:G}.get(p,p-4)) for t,l,p in mel+mel2]
bass=[];stab=[];pad=[];kit=[]
for n,b in allp:
    t=T0+b*4*B; root,tri=ch[n]; last=(b==14)
    if last:
        bass.append((t,2.2,root-12,112));[pad.append((t,2.3,p,80)) for p in tri+[tri[0]+12]];[stab.append((t,.5,p+12,105)) for p in tri]
        kit+=[(t,1,49,115),(t,.5,36,122),(t,.5,57,100)]; kit+=[(t+i*.0625,.1,54,max(20,80-3*i)) for i in range(20)]; continue
    soft=(9<=b<=10)
    for q in range(4):
        tt=t+q*B; bass.append((tt,.17,root-12 if q%2==0 else root-5 if n!='G' else root+2,112)); bass.append((tt+B/2,.13,root,92))
        [stab.append((tt+B/2,.12,p+12,88)) for p in tri]
        kit.append((tt,.1,36,122 if not soft else 95))
        if q%2==1 : kit+=[(tt,.1,38,112 if not soft else 0),(tt,.1,39,110)]
        for h in range(2): kit.append((tt+h*B/2,.1,54,96 if h==0 else 66))
        kit.append((tt+B/2,.1,46 if not soft else 42,72))
    [pad.append((t,4*B*.97,p,62)) for p in tri]
kit=[k for k in kit if k[3]>0]
kit+=[(T0,1,49,120),(T0+16*B,1,49,100),(R,1,49,118),(R+16*B,1,57,105)]
# fills
kit+=[(3.0+i*B/2,.1,38,44+i*9) for i in range(8)]+[(3.0,.1,36,100),(3.0,1,49,80)]
kit+=[(T0+32*B+i*B/2,.1,[38,38,48,48,47,45,43,41][i],100+i*2) for i in range(8)]
# music box: Dashing through the snow
mb=[(0,1.2,G+12),(.75,1.2,e+12),(1.5,1.2,d+12),(2.25,1.2,c+12),(3.0,1.4,G+12)]
box=[(t,l,p,100) for t,l,p in mb]+[(t,1.4,p,60) for t,p in [(0,72),(.375,76),(1.125,79),(1.5,72),(1.875,77),(2.625,81),(3,71)]]
intropad=[(0,1.45,p,42) for p in (48,60,64)]+[(1.5,1.45,p,44) for p in (53,60,65)]+[(3,1.45,p,58) for p in (43,59,62,65)]
hd=9
lead=render([(0,61,112,58,[(t,l,p,112) for t,l,p in mel+mel2]),(1,61,84,76,[(t,l,p,96) for t,l,p in harm]),(2,48,92,50,[(t,l,p+0,96) for t,l,p in mel+mel2]),
 (3,9,104,80,[(t,l,p+12,108) for t,l,p in mel+mel2]),(4,14,70,40,[(t,l,p,90) for t,l,p in mel2])],'lead')
rhy=render([(0,33,112,64,bass),(1,0,86,44,stab),(2,48,74,84,pad+intropad),(3,10,122,64,box)],'rhy')
dr=render([(9,0,118,64,kit)],'dr',.7)
# modern low end: sine kick under each kick
N=len(dr); sub=np.zeros(N,np.float32); n=int(.22*SR); tt=np.arange(n)/SR; k=np.sin(2*np.pi*(48*tt+ (110/30)*(1-np.exp(-30*tt))))*np.exp(-tt*14)
for t,_,p,v in kit:
    if p==36:
        i=int(t*SR); s=min(n,N-i); sub[i:i+s]+=k[:s]*(v/122)*.42
# duck music on kick
env=np.ones(N,np.float32); dn=int(.18*SR); dd=.35*np.linspace(1,0,dn)**1.5
for t,_,p,v in kit:
    if p==36: i=int(t*SR); s=min(dn,N-i); env[i:i+s]=np.minimum(env[i:i+s],1-dd[:s])
rng=np.random.default_rng(3); ir=rng.normal(size=(int(1.3*SR),2))*np.exp(-np.arange(int(1.3*SR))/SR*5.2)[:,None]; ir=sosfilt(butter(2,[250,7000],'band',fs=SR,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
mus=lead*1.05+rhy*.95
wet=np.stack([fftconvolve(mus[:,i]*.9+dr[:,i]*.25,ir[:,i])[:N] for i in (0,1)],1)
mix=(mus+wet*.20)*env[:,None]+dr*.95+sub[:,None]
mix=np.tanh(mix/np.abs(mix).max()*2.0)*.7
wavfile.write('music.wav',SR,mix.astype(np.float32))
for a in range(0,29): print(a, round(20*np.log10(np.sqrt((mix[a*SR:(a+1)*SR]**2).mean())+1e-9),1),end=' | ')
