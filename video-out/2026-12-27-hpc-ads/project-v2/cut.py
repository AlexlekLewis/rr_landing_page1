import subprocess,sys,json
from concurrent.futures import ThreadPoolExecutor as T
H='../hpc/';R=H+'rane/';P='/home/user/rr_landing_page1/brain/hpc-photos/'
# (file, in, START time, crop/kind)
S=[(R+'m1.mp4',1.0,0.0,'h:1440:2560:100:900'),(R+'i1.mov',9.3,2.2,'rot'),(H+'somi-with-player.mp4',1.5,4.1,'s:16'),(H+'sid-downswing.mp4',23.0,6.95,'s:56'),(H+'dl/5188',0.4,8.85,'p'),
(P+'03_hpc-building-oval-warmup-a.jpg',0,10.8,'ph:760'),(H+'kunwar.mp4',2.4,12.8,'s:20'),(H+'faiz-wet-ball-drill.mp4',23.0,15.25,'s:112'),(R+'c1.mp4',0.3,17.25,'p'),
(H+'dl/5140',0.6,19.25,'p'),(H+'dl/5188',9.0,19.95,'p'),(R+'c5.mp4',0.9,20.6,'h:1440:2560:150:900'),(R+'m3.mp4',1.6,21.4,'h:1440:2560:700:800'),
(H+'dl/5139',4.0,22.95,'p'),(H+'dl/5187',1.0,24.45,'p'),(H+'romi-kunwar-front-shoulder.mp4',27.4,25.15,'s:56'),(R+'m2.mp4',0.2,25.9,'h:1440:2560:720:1000'),
(H+'sid-downswing.mp4',25.9,28.0,'s:56'),(H+'romi-kunwar-front-shoulder.mp4',10.5,30.7,'s:30')]
END=36.3
TM='zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=contrast=1.16:saturation=1.28:gamma=1.04,'
st=[s[2] for s in S]+[END];F=[round(st[i+1]*30)-round(st[i]*30) for i in range(len(S))]
def go(i):
    f,ss,_,k=S[i]; inp=['-ss',str(ss),'-i',f]
    if k[0]=='h': v=f'fps=30,crop={k[2:]},scale=1080:1920:flags=lanczos,'+TM
    elif k=='rot': v='fps=30,transpose=2,scale=1080:1920:flags=lanczos,eq=contrast=1.06:saturation=1.15,'
    elif k[0]=='s': v=f'fps=30,crop=608:1080:{k[2:]}:0,scale=1080:1920:flags=lanczos,eq=contrast=1.05:saturation=1.1,'
    elif k=='p': v='fps=30,scale=1080:1920:flags=lanczos,eq=contrast=1.06:saturation=1.12:gamma=1.06,'
    else:
        inp=['-loop','1','-framerate','30','-i',f]; v=f"crop=633:1125:{k[3:]}:0,scale=2160:3840:flags=lanczos,zoompan=z='1+0.0012*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30,"
    v+='unsharp=5:5:0.4:5:5:0,setsar=1,format=yuv420p'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-threads','2',*inp,'-frames:v',str(F[i]),'-an','-vf',v,'-c:v','libx264','-crf','12','-preset','veryfast','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',f'seg/{i}.mp4'],check=True)
want=[int(a) for a in sys.argv[1:]] or range(len(S))
list(T(3).map(go,want))
open('c.txt','w').write(''.join(f'file seg/{i}.mp4\n' for i in range(len(S))))
subprocess.run('ffmpeg -nostdin -v error -y -f concat -safe 0 -i c.txt -c copy bg.mp4',shell=True); print(sum(F))
