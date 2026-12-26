import mido,subprocess,numpy as np
from scipy.io import wavfile
BPM=104;TPB=480;m=mido.MidiFile(ticks_per_beat=TPB)
def trk(ch,prog,ev):
    t=mido.MidiTrack();m.tracks.append(t)
    if ch==0:t.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(BPM)))
    if ch!=9:t.append(mido.Message('program_change',channel=ch,program=prog,time=0))
    E=[]
    for b,n,d,v in ev:E+= [(int(b*TPB),1,n,v),(int((b+d)*TPB)-1,0,n,0)]
    E.sort();c=0
    for tk,on,n,v in E:t.append(mido.Message('note_on' if on else 'note_off',channel=ch,note=n,velocity=v,time=tk-c));c=tk
CH=[(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(55,[55,59,62])]  # Am F C G
bars=16;pad=[];arp=[];bass=[];dr=[]
for b in range(bars):
    r,c=CH[b%4];B=b*4
    for n in c:pad.append((B,n+12,4,46 if b<13 else 60))
    if b>=2:
        seq=[c[0]+12,c[2]+12,c[1]+24,c[2]+12,c[0]+24,c[2]+12,c[1]+24,c[2]+12]
        for i,n in enumerate(seq):arp.append((B+i*.5,n,.5,(62 if i%2==0 else 50)+(8 if b>=6 else 0)))
    if b>=3:bass+= [(B,r-12,1.9,74),(B+2,r-12,1.4,66)]
    if 6<=b<13:
        for i in range(4):dr.append((B+i,36,.2,70 if i%2==0 else 0) if i%2==0 else (B+i,37,.2,48))
        for i in range(8):dr.append((B+i*.5,42,.1,34))
    if b==13:dr.append((B,49,2,60));
dr=[d for d in dr if d[3]>0]
trk(0,48,pad);trk(1,0,arp);trk(2,33,bass);trk(9,0,dr);m.save('m.mid')
subprocess.run('fluidsynth -ni -g 0.7 -r 44100 -F m.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 m.mid',shell=True,capture_output=True)
