import subprocess,sys
from concurrent.futures import ThreadPoolExecutor as T
H='../hpc/';R=H+'rane/';P='/home/user/rr_landing_page1/brain/hpc-photos/'
W=(1080,1350);N=(1080,800)
S=[(R+'m1.mp4',1.0,1.9,'1400:1750:250:950',W,1),(H+'sid-downswing.mp4',23.0,1.85,'720:900:0:60',W,0),(H+'somi-with-player.mp4',1.5,2.5,'720:900:0:90',W,0),(H+'romi-kunwar-front-shoulder.mp4',26.8,1.5,'720:900:0:110',W,0),(R+'i1.mov',20.0,2.2,'1728:2160:IX:0',W,2),(H+'nets-1.mp4',15.6,1.9,'720:900:0:110',W,0),(R+'c3.mp4',0.5,1.9,'1300:1625:0:1100',W,1),(P+'03_hpc-building-oval-warmup-a.jpg',0,1.55,'900:1125:830:0',W,3),(H+'dl/5140',0.6,1.0,'1080:1350:0:450',W,0),(H+'dl/5188',4.9,1.6,'1080:1350:0:400',W,0),
(R+'m3.mp4',0.9,2.9,'1890:1400:150:1250',N,1),(R+'c5.mp4',0.2,2.3,'1890:1400:0:1000',N,1),(R+'m2.mp4',0.3,2.7,'1890:1400:200:1350',N,1),(H+'kunwar.mp4',2.4,2.4,'720:533:0:230',N,0),(H+'dl/5188',6.2,2.0,'1080:800:0:960',N,0),(H+'faiz-wet-ball-drill.mp4',23.0,2.1,'720:533:0:300',N,0),
(H+'sid-downswing.mp4',25.9,2.75,'720:900:0:60',W,0),(H+'romi-kunwar-front-shoulder.mp4',8.0,5.95,'720:900:0:0',W,0)]
TM='zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=contrast=1.16:saturation=1.28:gamma=1.04,'
# cumulative frame rounding
c=0;F=[]
for s in S: a=round(c*30);c+=s[2];F.append(round(c*30)-a)
def go(i):
    f,ss,d,cr,(w,h),k=S[i]; pre=f'fps=30,'
    if k==2: v=pre+f"crop={cr.replace('IX','1050')},"
    else: v=pre+f'crop={cr},'
    v+=f'scale={w}:{h}:flags=lanczos,'
    if k==1: v+=TM
    elif k!=3: v+='eq=contrast=1.05:saturation=1.1,'
    if k==3: inp=['-loop','1','-framerate','30','-i',f]; v=f"crop={cr},scale=2160:2700:flags=lanczos,zoompan=z='1+0.0012*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1350:fps=30,"
    else: inp=(['-noautorotate'] if k==2 else [])+['-ss',str(ss),'-i',f]
    v+=f"unsharp=5:5:0.4:5:5:0,pad=1080:1920:0:0:color=0x001D48,setsar=1,format=yuv420p"
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-threads','2',*inp,'-frames:v',str(F[i]),'-an','-vf',v,'-c:v','libx264','-crf','12','-preset','veryfast','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',f'seg/{i}.mp4'],check=True)
want=[int(a) for a in sys.argv[1:]] or range(len(S))
list(T(3).map(go,want))
open('c.txt','w').write(''.join(f'file seg/{i}.mp4\n' for i in range(len(S))))
subprocess.run('ffmpeg -nostdin -v error -y -f concat -safe 0 -i c.txt -c copy bg.mp4',shell=True); print(sum(F),c)
