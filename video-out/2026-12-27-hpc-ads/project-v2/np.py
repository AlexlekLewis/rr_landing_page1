import sys;sys.path.insert(0,'.')
import api,concurrent.futures as cf,subprocess
T="""Before your young cricketer goes overseas, ask three questions.

One: who's with them? Our Academy coaches travel and stay with the players the whole time. Parents don't travel with the tour.

Two: how do they train? Daily coaching at the Rajasthan Royals High Performance Centre in Nagpur. They live, eat and train on one site.

Three: what's included? Return flights, thirteen nights, meals and daily coaching. Kit, insurance and a visa are extra.

If anyone can't answer those, keep asking. Ask us this Tuesday, eight fifteen, at our free online Info Night."""
def g(s):
    r=api.call('text-to-speech/cnmttVlAkPHZ0IlkTygk?output_format=mp3_44100_192',{'text':T,'model_id':'eleven_multilingual_v2','seed':s,'voice_settings':{'stability':.5,'similarity_boost':.75,'style':0,'use_speaker_boost':True,'speed':1.0}})
    if r[:3]==b'ERR': return r.decode()
    open(f'np_{s}.mp3','wb').write(r); return 'ok'
with cf.ThreadPoolExecutor(2) as x: print(list(x.map(g,[21,33])))
