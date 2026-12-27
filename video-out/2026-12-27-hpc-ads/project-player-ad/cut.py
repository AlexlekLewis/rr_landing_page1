import subprocess,sys,json
from concurrent.futures import ThreadPoolExecutor as T
H='../hpc/';R=H+'rane/';P='/home/user/rr_landing_page1/brain/hpc-photos/'
# (file, in, START time, crop/kind)
S=[(H+'nets-1.mp4',21.0,0.0,'s:0'),(R+'m1.mp4',1.0,2.4,'h:1440:2560:100:900'),(H+'kunwar.mp4',2.4,4.5,'s:20'),(R+'m3.mp4',1.6,6.6,'h:1440:2560:700:800'),(R+'c5.mp4',0.3,8.3,'h:1440:2560:150:900'),
(H+'dl/5140',0.6,10.0,'p'),(R+'c3.mp4',0.5,10.8,'h:1440:2560:300:900'),(R+'m2.mp4',0.2,11.3,'h:1440:2560:720:1000'),(H+'somi-with-player.mp4',1.5,11.95,'s:16'),(H+'sid-downswing.mp4',23.0,12.8,'s:56'),
(R+'c1.mp4',0.3,14.4,'p'),(H+'kunwar.mp4',9.5,16.3,'s:20'),(H+'nets-1.mp4',35.5,17.5,'s:56'),(H+'faiz-wet-ball-drill.mp4',23.0,19.2,'s:112'),(H+'romi-kunwar-front-shoulder.mp4',27.4,21.8,'s:56'),
(R+'i1.mov',9.3,24.3,'rot'),(H+'romi-kunwar-front-shoulder.mp4',10.5,27.5,'s:30')]
END=33.6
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
