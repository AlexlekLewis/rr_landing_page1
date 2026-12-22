import sys,subprocess,numpy as np,soundfile as sf
f=sys.argv[1]
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
m=a.mean(1); w=2400
r=np.array([20*np.log10(np.sqrt((m[i:i+w]**2).mean())+1e-9) for i in range(0,len(m)-w,w)])
print('50ms rms per 0.5s:',' '.join(f'{r[i]:.0f}' for i in range(0,len(r),10)))
jumps=[(i*0.05,r[i]-r[i-1]) for i in range(1,len(r)) if abs(r[i]-r[i-1])>9 and i*0.05<22.9]
print('jumps >9dB in 50ms:',[(round(x,2),round(y,1)) for x,y in jumps])
print('min 50ms level before 22.9s:',round(r[:int(22.9/0.05)].min(),1),'at',round(r[:int(22.9/0.05)].argmin()*0.05,2))
def band(x,lo,hi):
    X=np.abs(np.fft.rfft(x))**2; fq=np.fft.rfftfreq(len(x),1/48000); return 10*np.log10(X[(fq>=lo)&(fq<hi)].sum()+1e-9)
print('bands 20-80 / 80-250 / 250-2k / 2k-8k:',[round(band(m,*b)-band(m,250,2000),1) for b in ((20,80),(80,250),(250,2000),(2000,8000))])
print('side/mid dB:',round(20*np.log10(np.sqrt(((a[:,0]-a[:,1])**2).mean())/np.sqrt(((a[:,0]+a[:,1])**2).mean())),1))
