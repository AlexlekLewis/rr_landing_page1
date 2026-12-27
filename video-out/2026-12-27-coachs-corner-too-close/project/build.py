import json,subprocess,numpy as np,sys
from scipy.io import wavfile
from concurrent.futures import ThreadPoolExecutor as T
SRC='../cc/i3460/v.bin';FPS=24
SEG=[(71.30,77.65,0),(4.50,8.30,2),(9.30,10.60,2),(13.05,17.70,2),(33.33,36.25,0),(36.70,40.98,1),(43.00,48.50,0),(50.70,54.18,1),(55.15,57.90,0),(58.05,61.40,1)]  # last = end card bed
F=[round((b-a)*FPS) for a,b,_ in SEG];st=np.cumsum([0]+F)/FPS
def cut(i):
    a,b,z=SEG[i]
    v={0:'',1:'crop=1964:3491:118:150,',2:'crop=1300:2311:860:700,'}[z]
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-threads','2','-ss',str(a),'-i',SRC,'-frames:v',str(F[i]),'-an','-vf',v+'scale=1080:1920:flags=lanczos,eq=contrast=1.05:saturation=1.08,setsar=1,format=yuv420p','-r','24','-c:v','libx264','-crf','14','-preset','veryfast',f'seg/{i}.mp4'],check=True)
if 'v' in sys.argv:
    list(T(3).map(cut,range(len(SEG))))
    open('c.txt','w').write(''.join(f'file seg/{i}.mp4\n' for i in range(len(SEG))))
    subprocess.run('ffmpeg -nostdin -v error -y -f concat -safe 0 -i c.txt -c copy bg.mp4',shell=True)
END=float(st[-1]);E0=float(st[-2]);SR=44100;N=int(END*SR)
def rd(args):return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*args,'-ar','44100','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
src=rd(['-i','src.mp3']);vo=np.zeros(N,np.float32)
for i,(a,b,_) in enumerate(SEG[:-1]):
    x=src[int(a*SR):int(a*SR)+int(F[i]/FPS*SR)].copy();n=int(.03*SR);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);p=int(st[i]*SR);vo[p:p+len(x)]=x
vo*=.1/np.sqrt((vo[np.abs(vo)>.01]**2).mean())
mu=rd(['-i','m.wav'])[:N];mu=np.pad(mu,(0,N-len(mu)));mu/=np.abs(mu).max()+1e-6
t=np.arange(N)/SR;g=np.where(t<E0-.3,.05,.05+np.clip((t-E0+.3)/.8,0,1)*.28)*np.clip(t/.5,0,1)*np.clip((END-t)/1.0,0,1)
wavfile.write('mix.wav',SR,np.clip(vo+mu*g,-1,1))
# captions
W=json.load(open('src.mp3.json'))['w'];caps=[]
fix={'-off':None,'-off,':None,'-off.':None}
for i,(a,b,_) in enumerate(SEG[:-1]):
    ws=[w for w in W if w[1]>=a-.05 and w[2]<=b+.15];m=[]
    for w in ws:
        if w[0].startswith('-off') and m: m[-1]=(m[-1][0]+w[0],m[-1][1])
        else: m.append((w[0],w[1]))
    cur=[];t0=None
    def flush(tn):
        global cur,t0
        if cur: caps.append([round(float(st[i])+t0-a,2),round(tn,2),' '.join(cur).upper()])
        cur=[];t0=None
    for k,(wd,ws_) in enumerate(m):
        if cur and (len(' '.join(cur+[wd]))>20 or cur[-1][-1] in '.?,'): flush(float(st[i])+ws_-a)
        if not cur:t0=ws_
        cur.append(wd)
    flush(float(st[i+1]))
json.dump({'caps':caps,'E0':E0,'END':END,'cuts':[float(x) for x in st]},open('web/caps.json','w'))
print(round(END,2),int(st[-1]*FPS),len(caps));[print(c) for c in caps]
