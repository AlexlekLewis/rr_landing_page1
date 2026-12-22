# Royals Spotlight: reel template (9:16 + 4:5)

The motion version of the Royals Spotlight look (`../spotlight.html`): a dark stage, one beam, the player cut out with a
pink/blue rim light, film grain, and Playfair / Anton / Inter type with gold kickers and no boxes.

Story: the beam finds the player, then the name, the key moment ball by ball (each wicket gets a silence beat, a flash,
a camera shake and the crowd), the stamp, the figures, "And she wasn't done.", the second act (here, the chase with the
real scoreboard), and the end card (player back in the spotlight, the italic "Royals Spotlight" title over "Congratulations", and the
Academy Melbourne crest as the sign-off with rramelbourne.com). The crest (`assets/Logo_White_Transparent.png`, the only
logo) sits top right, about 180px tall at 1080 wide, from the open until the end card. "Royals Spotlight" is a title, not a logo.

## Rules
- Real photo only. The cut-out is moved and lit, never animated, retouched or generated. Juniors: no AI picture of them.
- Scoreboard: show the whole board with straight edges (never a stepped mask through the text). Light the player's row
  with a soft glow and underline that follow its slope (`chase.proof.rowLine` = two points on the row's centre line in
  image pixels, `glowH`, `underOff`), and dim the rows below it (`dimOff`). No hard rectangles: the board is tilted.
- Commentary is facts only, no invented quotes, and the script needs Andy's approval before any voice is made.
- Audio (v5 rules, after Andy: "make sure all the audio sounds bang on"): one continuous stereo music bed that never
  mutes; a smooth sidechain duck (-7 dB, ~100 ms attack, ~420 ms release) under each commentary line; a filtered dip
  plus riser for the turn, re-entering on the chase; the sting resolves the end card. Commentary chain: HPF 90 Hz,
  de-ess, 3:1 compression, +3 dB at 3.2 kHz, a short stereo room. Sound effects are ElevenLabs recordings, high-passed
  (no sub boom). Master: HPF 30 Hz, low shelf, -14 LUFS integrated, true peak <= -1 dBTP. Check for holes before sending.

## Make one
1. Cut out the player locally (rembg `isnet-general-use`, so the photo never goes to an outside service) and put it in `photos/`.
2. Copy `data/sharvi-bellur.json` and edit it: text, ball times, `scn` (scene times), `vo` (line, start time),
   `openPace` (1 = slow reveal) and `musicStart` (seconds into the track). Aim for about 22 s: punchy, no dead air.
3. Commentary: one mp3 per `vo` id in `vo/<slug>/` (ElevenLabs, voice "Monika Sogam - Live Cricket Commentator",
   `eleven_multilingual_v2`, stability 0.28, style 0.75, speed 1.12). Spell names phonetically and listen back:
   Prahran is one syllable, "Pran"; Bellur is "Bel-loor".
4. `node render.mjs data/<slug>.json 916` and `node render.mjs data/<slug>.json 45`.
5. `python3 build.py data/<slug>.json 916 music/spot_a.mp3 out_9x16.mp4 vo/<slug>` (and again with `45`).
   Leave out the VO folder for a preview with music and sound only.

Music: `music/spot_a.mp3` (ElevenLabs music, composition plan). Sound effects: `sfx/` (ElevenLabs sound effects): crowdbed,
swell, roar_big, catch, stumps, batpad, whoosh, riser, boom, sting.

## v6 (TV edit), Andy's notes: "a high class TV edit ... thought through"
- **The build before the hat-trick ball** (`build: [start, ball]`, `buildText`): the stage empties onto the player under the
  spotlight, slow push-in, the next ball's marker pulses pink and empty, hushed commentary lines (`vohush`, mixed 2.5 dB
  quieter). Audio: the music strips to a low-passed pulse that opens up, a heartbeat, the crowd drops to a murmur and builds,
  a long riser, a short "suck", then the full drop, the biggest roar (`roar_huge`) and the stamp on the hat-trick ball.
- **The scoreboard is recreated, not photographed** (`chase.board`): an LED board in the real board's shape (grey frame,
  white team, score in a white rounded box, yellow OVERS/TARGET), our player's row only. It slides in, the runs count up,
  and her row lights pink. Never put opposition names on it.
- Light sweeps (`sweeps`) motivate every scene change, each with a whoosh. Music is chosen and offset (`musicStart`) so its
  big downbeats land on the hat-trick ball and on "win". The end card holds 4 s and the sting rings out.
- Master now: limiter 0.79 and loudnorm TP -2, so the AAC file stays at or under -1.5 dBTP.

## The standard structure (from v6, approved by Andy) and the QA before every delivery
Structure: open (the spotlight finds the player, then the name) → set-up → the moments → a **hushed build before the big
moment** → the **release on the music's downbeat** (biggest roar, stamp held 2 s or more) → figures → turn → a **recreated
scoreboard graphic** (our player only) → a **4 s end card** (series title, crest, rramelbourne.com, sting rings out).

Self-QA, every time, before anything is sent:
1. Render twice and review the second render.
2. `python3 qa_sheet.py frames/<slug>_916 916 qa916` (and `45`): a contact sheet every 0.5 s. Check for typos, overlaps,
   cut-offs and text over faces; the crest is present; the numbers match the scorecard; there are no opposition names.
3. `python3 qa_audio.py out.mp4`: no holes or level jumps in the bed, the sub band below 250 Hz-2 kHz, stereo,
   -14 LUFS, true peak <= -1 dBTP. Run Whisper over the mix and check every line lands on its visual.
4. New commentary words need Andy's script approval.
