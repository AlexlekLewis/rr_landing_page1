# A Royals Performance: reel template (9:16, about 23 s)

A motion-graphics reel built from stills only. Each new performance needs a data file, a photo and a music track.

Scenes (timing in `SCN` at the top of the script in `reel.html`):

| Time (s) | Scene | Content |
|---|---|---|
| 0.0–2.6 | Open | Crest and the "A Royals Performance" lockup, with the date |
| 2.6–6.0 | Player | Framed photo (slow push-in) and name, team and program |
| 6.0–13.4 | The moment | Balls pop in one by one (`moment.balls`), then the stamp (e.g. "Hat-trick") with a flash |
| 13.4–16.2 | Figures | One big number (e.g. 3/22) |
| 16.2–20.4 | Chase | Second big number, a cropped proof photo (e.g. the scoreboard) and the result |
| 20.4–23.4 | End | Crest, congratulations line, lockup, rramelbourne.com |

## Make a new one
1. Copy `data/sharvi-bellur.json` to `data/<slug>.json`. Fill in the fields using **facts only**. The `moment.balls` list can hold any number of balls up to 5 (`mark` is `W`, `•`, `4`, `6`…).
2. Put the photos in `photos/`. Show the player photo near its native size; don't AI-upscale a player's face.
   `chase.proof.clip` is a polygon (in source pixels) that crops out anything that shouldn't show, such as other players' names on a scoreboard.
3. Music: a licensed track only. The Sharvi track is ElevenLabs Music (Academy account), generated to the scene timing.
4. Render, then build (needs Chrome/Playwright, ffmpeg, Python with numpy and soundfile):
   ```bash
   node render.mjs data/<slug>.json
   python3 build.py data/<slug>.json music/<slug>.mp3 ../<slug>/A-Royals-Performance_<Name>_reel_9x16.mp4
   ```
   `build.py` adds self-made sound design (whooshes, a hit per ball, and a riser and boom on the stamp), ducks the music before the stamp, and masters to −14 LUFS.

## Notes
- Crest: `assets/crest_white.png` is a straight copy of `public/assets/Logo_White_Transparent.png` (original file, not redrawn).
- Series lockup: currently set in type (Montserrat 900, pink #E11F8F). When the Visual Design Agent's lockup is ready, swap it into the Open and End scenes.
- The scoreboard proof for Sharvi is the original photo, cut by the clip polygon so the other batter's name doesn't show.
