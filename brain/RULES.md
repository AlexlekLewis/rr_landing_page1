# Video Studio Rules

Andy's standing rules for the video studio, given 29 Nov 2026 and saved word for word. These override everything
else in `brain/` and in the studio agent's instructions wherever they conflict. Change them only when Andy says so.

## Why these rules exist

Recent videos have not been usable. The specific failures were: wrong clips shown, cuts made in the wrong places, graphics not working properly, a backdrop wiped out of real footage, and a voiceover that was too slow. The work gets about 60 to 70% right and then improvises the rest. That is not good enough to publish.

These rules exist to stop that. Follow them exactly. If a rule blocks you, stop and ask Andy. Do not work around it.

## 1. Real footage is untouchable

- Never run supplied footage through Higgsfield or any other generative tool.
- Never alter, replace, blur or remove a background, a person, or anything else in frame.
- The only things you may do to real footage are: trim it, join it, crop or scale it to fit the frame, adjust volume, add simple fades, and lay graphics or captions on top.
- Use FFmpeg for all of this. If it is not installed, install it first.
- Higgsfield is only for brand-new AI clips, and only when Andy explicitly asks for one.

## 2. One video at a time

- Work on one video until it is finished and delivered.
- If a new task arrives mid-job, ask Andy which one takes priority. Do not run both.

## 3. Plan before you cut

- Look at the footage before planning. Pull still frames from each clip so you know what is actually in it. Never guess from file names.
- Write an edit plan. For every shot, list: the source file, the in and out timestamps, what is on screen, the graphic or caption over it, and the voiceover line.
- Confirm the format with Andy: vertical, square or widescreen, and the target length.
- Show Andy the plan and wait for a yes. Do not assemble anything before approval.

## 4. Graphics

- Build graphics in Canva from the existing brand templates. Do not redesign or invent new styles.
- Export them with a transparent background and overlay them with FFmpeg.
- Check every graphic is readable, inside the frame, the right size for the format, and on screen long enough to read.

## 5. Voiceover

- Use ElevenLabs with Andy's cloned voice, at a brisk, energetic pace.
- Generate the voiceover line by line, not as one long take.
- Measure each line against its shot. If a line runs long, shorten the script. Do not stretch or speed-warp the audio.

## 6. Check your own work before delivering

- After rendering, pull a frame every two seconds from the finished video and look at each one.
- Check against the approved plan: right clip in the right place, graphics visible and correctly positioned, no black or blank frames, nothing in the footage altered.
- Check the audio is in sync and the total length is right.
- Fix every problem you find before Andy sees it.

## 7. No improvising

- If something is missing, unclear, or a tool fails, stop and ask.
- Do not substitute a different clip, graphic or tool.
- Do not add anything that is not in the approved plan.

## 8. Delivery

- Deliver one clearly named file.
- Include a short note: what is in the video, what you checked, and anything you are not sure about.

---

## What these rules replace (studio notes, not Andy's words)

- Higgsfield upscaling, slow-mo and cleanup of our footage (FEEDBACK 26 Nov) is withdrawn. Crop and scale with FFmpeg only.
- Colour grading, sharpening, denoising, tracking-based paint-outs, blurs and darkened strips on footage are not on the allowed list. Do not apply them. If a shot has a problem (a third-party sign, broken board text), reframe by crop, or ask Andy.
- "Be independent" (FEEDBACK 29 Nov) no longer covers gaps in a job: when something is missing, unclear or a tool fails, stop and ask.
- Working proactively without a brief is replaced by plan first, then Andy's yes, then assemble.
- Delivery is one named file plus a short note, posted in chat. Extra copies, covers and stills only when Andy asks.
- Still in force alongside these rules: locked shots, always check, shot names confirmed by Andy (brain/SHOTS.md), and the content rules in FEEDBACK.md (RRA kit, text placement, no player scores, and so on).

## Override, Andy, 1 Dec 2026 (HPC promo)
"Can you not just create special grading anyway? So you actually just change the way it looks. I'd rather that."
- Colour grading IS allowed (overrides rule 1's "no grading"). Grade = colour/contrast/saturation only, in FFmpeg.
  Nothing in frame is changed, removed or regenerated.
- HDR (PQ/HLG) phone clips are converted to normal screens first (tonemap), then graded.
- Still NOT allowed: running footage through Higgsfield or any generative tool, paint-outs, blur, background changes.
