import json,subprocess,numpy as np,sys
from scipy.io import wavfile
from concurrent.futures import ThreadPoolExecutor as T
SRC='../cc/i3460/v.bin';FPS=24
CR={0:'',1:'crop=1964:3491:118:150,',2:'crop=1300:2311:860:300,'}
TL=[('v',71.30,77.65,0,'hook'),('f',74.0,2.0,0,'title'),
('v',4.50,8.30,2,'1'),('v',9.30,10.60,2,'1'),('v',13.05,15.22,2,'1'),('f',14.8,2.8,2,'fzA'),('v',15.55,17.70,2,'1'),
('v',33.33,36.25,0,'2'),('v',36.70,38.72,1,'2'),('f',38.2,2.6,1,'fzB'),('v',38.92,40.98,1,'d1'),('f',40.9,1.8,1,'d1h'),
('v',43.00,46.20,0,'3'),('v',46.95,48.42,1,'3'),('f',48.1,2.6,1,'fzC'),('v',50.70,54.18,0,'3'),('f',53.4,2.6,0,'fzD'),('v',55.15,57.90,1,'3'),('f',57.8,3.0,1,'d2'),
('v',58.90,60.50,0,'4'),('v',61.40,64.75,0,'4'),('v',65.05,69.95,0,'4'),
('v',76.05,77.50,0,'out'),('f',77.4,4.6,0,'end')]
F=[round(((x[2]-x[1]) if x[0]=='v' else x[2])*FPS) for x in TL];st=np.cumsum([0]+F)/FPS
G="scale=1080:1920:flags=lanczos,eq=contrast=1.05:saturation=1.08,setsar=1,format=yuv420p"
def cut(i):
    x=TL[i];e=['-c:v','libx264','-crf','14','-preset','veryfast','-r','24',f's2/{i}.mp4']
    if x[0]=='v':subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-threads','2','-ss',str(x[1]),'-i',SRC,'-frames:v',str(F[i]),'-an','-vf',CR[x[3]]+G]+e,check=True)
    else:
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(x[1]),'-i',SRC,'-frames:v','1','-vf',CR[x[3]]+G,f's2/{i}.png'],check=True)
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-loop','1','-framerate','24','-i',f's2/{i}.png','-frames:v',str(F[i]),'-vf','format=yuv420p']+e,check=True)
if 'v' in sys.argv:
    list(T(3).map(cut,range(len(TL))))
    open('c2.txt','w').write(''.join(f'file s2/{i}.mp4\n' for i in range(len(TL))))
    subprocess.run('ffmpeg -nostdin -v error -y -f concat -safe 0 -i c2.txt -c copy bg2.mp4',shell=True)
END=float(st[-1]);E0=float(st[-2]);SR=44100;N=int(END*SR)
def rd(a):return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*a,'-ar','44100','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
src=rd(['-i','src.mp3']);vo=np.zeros(N,np.float32);env=np.zeros(N,np.float32)
for i,x in enumerate(TL):
    if x[0]!='v':continue
    y=src[int(x[1]*SR):int(x[1]*SR)+int(F[i]/FPS*SR)].copy();n=int(.03*SR);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);p=int(st[i]*SR);vo[p:p+len(y)]=y;env[p:p+len(y)]=1
vo*=.1/np.sqrt((vo[np.abs(vo)>.01]**2).mean())
k=int(.35*SR);env=np.convolve(env,np.ones(k)/k,'same')
mu=rd(['-i','m2.wav']).copy();mu/=np.abs(mu).max()+1e-6;off=E0-(25*4*60/104)   # crash (bar 25) on end card
mu=np.pad(mu,(int(off*SR),0)) if off>=0 else mu[int(-off*SR):];mu=np.pad(mu[:N],(0,max(0,N-len(mu))))
t=np.arange(N)/SR;g=(.15-.10*env)*np.clip(t/.5,0,1)*np.clip((END-t)/1.2,0,1);g=np.where(t>E0,.34*np.clip((END-t)/1.2,0,1),g)
wavfile.write('mix2.wav',SR,np.clip(vo+mu*g,-1,1))
CP=[(71.36,74.8,'AS SOON AS I SEE','YOUR FULL FACE',73.28,0),(74.8,76.12,'GOING TOWARDS MID-OFF,',None,0,0),(76.12,77.65,"THAT'S HOW I KNOW",'YOU NAILED THE SHOT.',76.64,1),
(4.58,7.0,"WHAT I'M NOTICING",'A LOT OF RIGHT NOW,',5.64,0),(7.04,8.3,"WE'RE TRYING TO HIT",'THE MID-OFF.',7.6,0),(9.42,10.6,'POSITION,',"EVERYTHING'S RIGHT.",9.68,0),
(13.22,15.22,'LAST MINUTE,',"YOU'RE OPENING YOUR FACE.",14.24,1),(15.62,16.42,'BECAUSE YOU FEEL LIKE',None,0,0),(16.42,17.7,"YOU'RE NOT ABLE",'TO GET IT THERE.',16.82,0),
(33.4,36.25,"YOU'RE GOING",'TOO CLOSE TO THE BALL.',34.48,1),(36.74,38.72,'MEANING YOU FEEL','A BIT CRAMPED,',37.84,0),(38.98,40.98,"YOU'RE GONNA BE FORCED",'TO OPEN THE FACE.',40.04,0),
(43.06,44.7,'WITH A MID-OFF SHOT,',None,0,0),(44.8,46.2,'OR A STRAIGHT SHOT','IN GENERAL,',45.62,0),(47.02,48.42,'YOU WANNA HAVE','THE FULL FACE OF YOUR BAT.',47.4,1),
(50.78,52.7,'YOU WANNA GIVE YOURSELF','AS MUCH ROOM',51.78,0),(52.9,54.18,'TO FREE YOUR HANDS','AS YOU CAN.',53.58,0),(55.22,56.04,'SO TRY YOUR BEST',None,0,0),(56.04,57.9,'NOT TO MOVE','TOO CLOSE TO THE BALL.',56.54,1),
(58.92,60.5,'THIS IS WHERE','THE CAMERA COMES HANDY.',59.38,0),(61.46,62.9,'AFTER YOU PLAY YOUR SHOT,',None,0,0),(63.04,64.75,'WATCH YOUR POSITIONING','WHEN YOU HIT THE BALL.',63.9,0),
(65.1,67.2,'IF YOU FEEL LIKE',"YOU'RE TOO CLOSE TO IT,",65.8,0),(67.46,69.95,'THAT MEANS YOU GOTTA','GIVE YOURSELF ROOM SOMEHOW.',68.34,1)]
caps=[];segs=[]
for i,x in enumerate(TL):
    s0=float(st[i]);segs.append([round(s0,3),round(float(st[i+1]),3),x[0],x[4]])
    if x[0]!='v':continue
    for c in CP:
        if x[1]-.1<=c[0]<x[2]:caps.append([round(s0+max(0,c[0]-x[1]),2),round(min(float(st[i+1]),s0+c[1]-x[1]),2),c[2],round(s0+max(0,c[0]-x[1]),2),c[3],round(s0+c[4]-x[1],2),c[5]])
json.dump({'caps':caps,'segs':segs,'E0':E0,'END':END},open('web/tl.json','w'))
print(round(END,2),int(round(END*FPS)),len(caps));[print(s) for s in segs]
