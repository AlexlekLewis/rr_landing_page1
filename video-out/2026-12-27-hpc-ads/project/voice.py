import sys;sys.path.insert(0,'../el')
import os;os.chdir('/tmp/claude-0/s/787425637512/scratchpad/a6')
import numpy as np,json,subprocess
from scipy.io import wavfile
SR=44100
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','../el/'+f,'-ar','44100','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
def trim(a):
    e=np.where(np.abs(a)>.012)[0]; a=a[max(0,e[0]-int(.04*SR)):e[-1]+int(.12*SR)].copy()
    n=int(.01*SR); a[:n]*=np.linspace(0,1,n); n=int(.05*SR); a[-n:]*=np.linspace(1,0,n); return a
T=[1,2,1,1,1,1,1,2,1,1]; gap=[.35,.22,.45,.22,.45,.25,.3,.4,.3,0]
t=.15;st=[];TOT=41.0;o=np.zeros(int(TOT*SR),np.float32)
for i in range(10):
    a=trim(rd(f'a6_{i:02d}_{T[i]}.mp3')); a=a*(.09/np.sqrt((a[np.abs(a)>.01]**2).mean())); k=int(t*SR); o[k:k+len(a)]+=a; st.append((round(t,2),round(t+len(a)/SR,2))); t+=len(a)/SR+gap[i]
wavfile.write('voice.wav',SR,o); json.dump(st,open('st.json','w')); print(st)
