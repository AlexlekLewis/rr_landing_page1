import os
D = os.path.dirname(os.path.abspath(__file__))
NAVY, BLUE, VIOLET, PINK = '#001D48', '#1226AA', '#7A1FB8', '#E11F8F'
FONTS = ''.join(f"@font-face{{font-family:M;font-weight:{w};src:url(assets/montserrat-latin-{w}-normal.woff2)}}" for w in (500,600,700,800,900))
BASE = FONTS + """*{margin:0;padding:0;box-sizing:border-box} html,body{background:transparent}
body{font-family:M,sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
.f{position:relative;width:1920px;height:1080px;overflow:hidden}
.k{font-weight:800;letter-spacing:.2em;text-transform:uppercase}
.t{font-weight:900;text-transform:uppercase;line-height:.9;letter-spacing:-.015em} .p{color:#FF4FB8}"""
def page(body):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{BASE}</style></head><body><div class="f">{body}</div></body></html>'
BUG = f'''<div style="position:absolute;right:56px;bottom:52px;display:flex;align-items:center;gap:26px;background:rgba(0,29,72,.78);border-radius:18px;padding:18px 28px">
<img src="assets/rra.png" style="height:92px"><div style="width:2px;height:80px;background:rgba(255,255,255,.6)"></div><img src="assets/pl.png" style="height:62px"></div>'''
TAG = f'<div style="position:absolute;left:56px;top:48px;display:flex;gap:12px"><span style="background:{PINK};font-weight:800;font-size:24px;letter-spacing:.16em;padding:10px 20px;border-radius:8px">NEWS</span><span style="background:rgba(0,29,72,.8);font-weight:800;font-size:24px;letter-spacing:.16em;padding:10px 20px;border-radius:8px">MITCH CLARK · SCOUTED</span></div>'
def cap(text):
    return page(f'''{TAG}
<div style="position:absolute;left:0;right:0;bottom:0;height:360px;background:linear-gradient(180deg,rgba(0,29,72,0),rgba(0,29,72,.85))"></div>
<div style="position:absolute;left:56px;right:520px;bottom:60px"><div style="display:inline-block;background:rgba(0,29,72,.88);border-left:10px solid {PINK};padding:22px 30px;font-weight:800;font-size:46px;line-height:1.2">{text}</div></div>
{BUG}''')
CAPS = {
 'c1': 'Following a scouting exercise through our 12-week Elite Program, April to July 2026,',
 'c2': 'Mitch Clark has been offered the opportunity to become a training partner for the Paarl Royals',
 'c3': 'through January, in and around the team',
 'c4': 'through the build-up to the SA20 and the first part of the season in South Africa,',
 'c5': 'one of the biggest T20 leagues in the world.',
}
pages = {k: cap(v) for k, v in CAPS.items()}
pages['bug'] = page(f'{TAG}{BUG}')
GRAD = f"background:linear-gradient(160deg,{NAVY} 0%,{BLUE} 45%,{VIOLET} 80%,{PINK} 120%)"
# Title / front image: headline (photo of Mitch with Sid behind, right side)
TITLE = lambda photo: page(f'''<div style="position:absolute;inset:0;{GRAD}"></div>
{photo}
<div style="position:absolute;left:96px;top:150px;width:1000px">
  <span style="background:{PINK};font-weight:800;font-size:26px;letter-spacing:.16em;padding:10px 22px;border-radius:8px">NEWS</span>
  <div class="t" style="font-size:190px;margin-top:40px">Mitch Clark<br><span class="p">scouted</span></div>
  <div style="display:flex;align-items:center;gap:26px;margin-top:46px"><img src="assets/paarl.png" style="height:150px;filter:drop-shadow(0 4px 14px rgba(0,0,0,.45))">
  <div class="t" style="font-size:54px;line-height:1.05">Training partner<br>of the Paarl Royals</div></div>
  <div class="k" style="font-size:26px;margin-top:40px">SA20 · South Africa</div>
</div>''')
PH = '<div style="position:absolute;right:0;top:0;width:1060px;height:1080px;background:url(assets/sid.png) 50% 28%/1060px auto no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 0%,transparent 10%,rgba(0,0,0,.5) 28%,#000 46%)"></div>'
pages['title'] = TITLE(PH)
pages['end'] = page(f'''<div style="position:absolute;inset:0;{GRAD}"></div>
<div style="position:absolute;left:0;right:0;top:170px;text-align:center">
  <div class="k" style="font-size:30px">Scouted from Royals Academy Melbourne</div>
  <div class="t" style="font-size:200px;margin-top:30px">Mitch <span class="p">Clark</span></div>
  <div class="t" style="font-size:64px;margin-top:40px">Paarl Royals · SA20 training partner</div>
</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:120px;background:{NAVY};display:flex;align-items:center;justify-content:space-between;padding:0 96px">
<div style="font-weight:800;font-size:30px;letter-spacing:.08em">RRAMELBOURNE.COM</div><div style="font-weight:900;font-size:34px;letter-spacing:.08em">HALLA BOL!</div></div>
<div style="position:absolute;left:0;right:0;bottom:120px;height:10px;background:linear-gradient(90deg,{BLUE},{VIOLET},{PINK})"></div>''')
for k, v in pages.items():
    open(os.path.join(D, k + '.html'), 'w').write(v)
