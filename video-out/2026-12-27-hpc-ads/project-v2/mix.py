import subprocess,numpy as np,re
from scipy.io import wavfile
SR=44100;END=36.3;N=int(END*SR)
def rd(args):return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*args,'-ar','44100','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
src=open('cut.py').read();ns={}
exec(src.split('END=')[0],{'subprocess':None,'sys':None,'json':None,'T':None},ns);S=ns['S'];st=[s[2] for s in S]+[END]
nat=np.zeros(N,np.float32)
for i,(f,ss,t0,k) in enumerate(S):
    if f.endswith('.jpg'):continue
    d=st[i+1]-t0;a=rd(['-ss',str(ss),'-t',str(d),'-i',f])
    if len(a)<2000:continue
    r=np.sqrt((a**2).mean())+1e-6;a=a*min(.02/r,6);n=int(.04*SR);a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
    p=int(t0*SR);a=a[:N-p];nat[p:p+len(a)]+=a
v=rd(['-i','v.mp3']);vo=np.zeros(N,np.float32);p=int(.25*SR);vo[p:p+len(v)]=v[:N-p]
mu=np.concatenate([np.zeros(int(.7*SR),np.float32),rd(['-i','m.wav'])])[:N];mu=np.pad(mu,(0,N-len(mu)));mu=mu/(np.abs(mu).max()+1e-6)
t=np.arange(N)/SR;g=np.where(t<30.5,.16,.16+(np.clip((t-30.5)/1.0,0,1))*.22);g*=np.clip(t/.6,0,1)*np.clip((END-t)/1.2,0,1)
vr=np.sqrt((v[np.abs(v)>.01]**2).mean());vo*= .11/vr
wavfile.write('mix.wav',SR,np.clip(vo+nat*.5+mu*g,-1,1));wavfile.write('vo.wav',SR,vo)
