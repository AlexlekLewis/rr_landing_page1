import numpy as np
from scipy.io import wavfile
SR,m=wavfile.read('music.wav'); m=m.astype(np.float64); _,a=wavfile.read('appeal.wav'); a=a/32768
N=len(m); i=int(15.75*SR); s=a[int(1.5*SR):int((1.5+2.6)*SR)].copy(); n=len(s)
s[:int(.02*SR)]*=np.linspace(0,1,int(.02*SR))[:,None]; f=int(.9*SR); s[-f:]*=(np.linspace(1,0,f)**1.5)[:,None]
s*=.2/np.sqrt((s[:SR]**2).mean()); s=np.tanh(s*1.2)
d=np.ones(N); k=int(.06*SR); e=i+int(2.0*SR); d[i:i+k]=np.linspace(1,.6,k); d[i+k:e]=.6; d[e:e+int(.25*SR)]=np.linspace(.6,1,int(.25*SR))
m*=d[:,None]; m[i:i+n]+=s; fo=int(.7*SR); end=int(29.6*SR); m[end-fo:end]*=np.linspace(1,0,fo)[:,None]
wavfile.write('mix.wav',SR,(m[:end]/max(1,np.abs(m).max())).astype(np.float32))
