import sys;sys.path.insert(0,'.')
import api,concurrent.futures as cf,subprocess,re
L={
'a6':["Before your young cricketer goes overseas, ask three questions.",
"One. Who's with them?",
"Our Academy coaches travel and stay with the players the whole time. Parents don't travel with the tour.",
"Two. How do they train?",
"Daily coaching at the Rajasthan Royals High Performance Centre in Nagpur. They live, eat and train on one site.",
"Three. What does it really cost?",
"From six thousand, four hundred and eighty-nine dollars for Academy members, or six thousand, nine hundred and eighty-nine for everyone else, paid in full.",
"That covers flights, thirteen nights, meals and coaching. Kit, insurance and a visa are extra.",
"If anyone can't answer those, keep asking.",
"Ask us this Tuesday, eight fifteen, at our free online Info Night."],
'a1':["Why does the shot you play perfectly on Thursday, disappear on Saturday?",
"In the nets there's no field. No score. Nobody standing where your best shot goes.",
"So on Saturday, it's not always your technique. It's the choice.",
"At our Nagpur camp last September, mornings were for the skill. Nets, coaches, one thing at a time.",
"Afternoons, out in the middle. Bowlers, fielders, and you decide: is that shot on?",
"Skill first. Then the decision.",
"Join our free online Info Night this Tuesday, eight fifteen. Bring your questions."],
'a9':["India, or twelve weeks in Melbourne? Which is right for your cricketer?",
"India is two weeks, all in. They live at the Royals High Performance Centre and train every day.",
"Melbourne is twelve weeks, two sessions a week. Time to work on something, play, and come back to it.",
"Ready for time away, and cricket every day? Look at India.",
"Need steady work, week after week? Look at Melbourne.",
"Might be neither right now, and that's fine. Come and ask.",
"Free online Info Night, this Tuesday, eight fifteen."]}
def g(a,i,t):
    ls=L[a]; f=f'{a}_{i:02d}_{t}.mp3'
    r=api.call('text-to-speech/cnmttVlAkPHZ0IlkTygk?output_format=mp3_44100_192',{'text':ls[i],'model_id':'eleven_multilingual_v2','seed':100+t,'previous_text':ls[i-1] if i else None,'next_text':ls[i+1] if i+1<len(ls) else None,'voice_settings':{'stability':.42,'similarity_boost':.8,'style':.15,'use_speaker_boost':True,'speed':1.06}})
    if r[:3]==b'ERR': return f+' '+r.decode()
    open(f,'wb').write(r); return f
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as x:
        for r in x.map(lambda z:g(*z),[(a,i,t) for a in L for i in range(len(L[a])) for t in (1,2)]):
            if 'ERR' in r: print(r)
