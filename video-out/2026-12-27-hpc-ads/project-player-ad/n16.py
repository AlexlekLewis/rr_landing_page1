import sys;sys.path.insert(0,'.')
import api,concurrent.futures as cf
L=["How good could you become?",
"It's the question every cricketer asks themselves, when a season ends.",
"So picture two weeks, where cricket is all you do.",
"You wake up, you train, you play, and you learn, inside one of the best high performance environments in the game.",
"Two weeks of cricket. How much could you improve?",
"Put yourself in the best position possible.",
"Make this your best off-season yet.",
"It starts at the Rajasthaan Royals High Performance Centre.",
"Find out more now."]
def g(z):
    i,seed=z
    b={'text':L[i],'model_id':'eleven_multilingual_v2','seed':seed,'voice_settings':{'stability':.5,'similarity_boost':.85,'style':.32,'use_speaker_boost':True,'speed':1.0}}
    if i: b['previous_text']=' '.join(L[max(0,i-3):i])
    if i<len(L)-1: b['next_text']=' '.join(L[i+1:i+4])
    r=api.call('text-to-speech/cnmttVlAkPHZ0IlkTygk?output_format=mp3_44100_192',b)
    if r[:3]==b'ERR': return r.decode()[:200]
    open(f'n16/l{i}_{seed}.mp3','wb').write(r); return 'ok'
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as x: print(set(x.map(g,[(i,s) for i in range(len(L)) for s in (1,2,3,4)])))
