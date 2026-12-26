import urllib.request,json,os
D=os.path.dirname(os.path.abspath(__file__)); K=open(D+'/key.txt').read().strip()
def call(p,b=None):
    r=urllib.request.Request('https://api.elevenlabs.io/v1/'+p,data=json.dumps(b).encode() if b else None,headers={'xi-api-key':K,'Content-Type':'application/json'})
    try: return urllib.request.urlopen(r,timeout=300).read()
    except urllib.error.HTTPError as e: return ('ERR %s %s'%(e.code,e.read()[:300])).replace(K,'<key>').encode()
