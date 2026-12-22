import sys,glob
from PIL import Image,ImageDraw
d,asp,out=sys.argv[1],sys.argv[2],sys.argv[3]; n=len(glob.glob(d+'/*.png'))
ts=[i*0.5 for i in range(int(n/24/0.5)+1) if round(i*0.5*24)<n]
w=216 if asp=='916' else 270; h=384 if asp=='916' else 338; cols=12
for part in range(0,len(ts),36):
  sub=ts[part:part+36]; rows=(len(sub)+cols-1)//cols
  sh=Image.new('RGB',(cols*(w+6),rows*(h+22)),'#777'); dr=ImageDraw.Draw(sh)
  for k,t in enumerate(sub):
    im=Image.open(f'{d}/{round(t*24):05d}.png').convert('RGB').resize((w,h)); x=(k%cols)*(w+6); y=(k//cols)*(h+22)
    sh.paste(im,(x,y+20)); dr.text((x+4,y+4),f'{t:.1f}s',fill='white')
  sh.save(f'{out}_{part//36}.jpg',quality=88)
