# Mitch Clark: newsletter hero stills

These are real frames from raw RRA footage. Nothing was made or changed by AI: no upscaling, no retouching and no generative edits.

How they were picked:
- Every source was scanned at 2 fps to find candidate moments.
- Each moment was then decoded at full source resolution, frame by frame (24 fps iPhone, 50 fps Canon).
- The sharpest neighbouring frame was chosen by Laplacian variance on Mitch's region, and his face was checked at 100%.
- Rotation metadata is corrected: the iPhone clips are portrait 2160x3840.
- Colour conversion is BT.709. The colour range follows each source (full range for the Canon clips, limited range for the iPhone clips).

**Graded** files are the crop plus the v5 house grade:
- All shots: `eq=contrast=1.05:saturation=1.12`
- Outdoor shots: the outdoor colorbalance
- Indoor shots: the indoor green-cast colorbalance

**`_ungraded`** files are the same frame, full frame and uncropped, with no grade.

All files are JPEG quality 95, 4:4:4 chroma, with an sRGB ICC profile embedded.

Source paths are relative to the session scratchpad. "PL" means Power League, 15 Nov 2026, Canon MVI clips (1920x1080, 50p). "Nets" means Mitch's indoor sessions (iPhone 4K, 24p).

## Top 3 for the hero

1. **mitch-01-followthrough-match.jpg**. It's a match moment with the most energy and a clear, determined face.
2. **mitch-02-runup-indoor-4k.jpg**. It's 4K, full-body sprint into the crease against clean white nets. It's the same run-up as the approved Pathways video title frame.
3. **mitch-03-walkback-portrait-4k.jpg**. It's the sharpest face in the set: eyes up, mouth closed, Academy kit and ball in hand.
   - Caution: this is a walk-back frame, like the nets-walk hero Andy rejected. This one is composed and alert, not mid-stagger, but if Andy wants pure action, use #1 or #2.

## Files

| Rank | File (graded / ungraded) | Source and timecode | Graded crop | Ungraded | What it shows | Why it's strong |
|---|---|---|---|---|---|---|
| 1 | mitch-01-followthrough-match.jpg / _ungraded | PL `mgd/full1616.mp4` (MVI_1616) 00:00:03.20, frame 160 | 1600x900 | 1920x1080 | Follow-through in a Power League match: body driving through, eyes on target, bowling arm sweeping across. | Real match, real effort, face fully readable. The batter is helmeted. The fielder in the foreground faces away. People on the path behind are small and soft. |
| 2 | mitch-02-runup-indoor-4k.jpg / _ungraded | Nets `mitch/dl/img2912.mov` (= `mgd/speed.mov`, IMG_2912) 00:00:03.17, frame 76 | 1760x2200 (4:5) | 2160x3840 | Full-speed run-up past the stumps in Academy training kit. | Highest resolution action frame, with a clean bright background and plenty of energy. There's slight motion blur on the face at 100%, which is invisible at newsletter size. Juniors behind the net at left are blurred and not identifiable. |
| 3 | mitch-03-walkback-portrait-4k.jpg / _ungraded | Nets `mitch/dl/sess2.mov` 00:00:00.17, frame 4 | 1440x2700 | 2160x3840 | Walking back to his mark, ball in hand, cap backwards, Academy shirt with crest. | Tack-sharp face, eyes open, mouth closed. A confident athlete portrait. The coach (back to camera) at left is the only other person. A junior and a second coach are cropped out. |
| 4 | mitch-04-delivery-bound-sideon.jpg / _ungraded | PL `mgd/full1611.mp4` (MVI_1611) 00:00:04.30, frame 215 | 1600x900 | 1920x1080 | Side-on delivery bound, airborne, bowling arm loaded. | The classic fast-bowler silhouette against a clean fence line. The face is partly hidden behind the arm, so it works better as an action image than a face image. The non-striker is cropped out. |
| 5 | mitch-05-runin-match.jpg / _ungraded | PL `mgd/full1611.mp4` 00:00:02.74, frame 137 | 1600x900 | 1920x1080 | Running in to bowl in a match, ball in hand, face three-quarter to camera. | The cleanest match background, with lots of negative space for headline type. Face is visible and composed. Mitch is small in frame (1080p source). |
| 6 | mitch-06-followthrough-match-2.jpg / _ungraded | PL `mgd/full1615.mp4` (MVI_1615) 00:00:09.04, frame 452 | 1600x900 | 1920x1080 | Follow-through, head down and driving, in a match. | A strong mid-effort expression. Busier background (cars). The batter is helmeted. The fielder faces away. |
| 7 | mitch-07-profile-portrait-4k.jpg / _ungraded | Nets `t20/src/IMG_5605.MOV` 00:00:02.33, frame 56 | 1200x2100 | 2160x3840 | Profile portrait in the Academy shirt against a white wall. | Sharp, calm and premium. Use it for an inside panel, not the hero (no action). A pink-shirt adult and juniors are cropped out. Only headless legs and torsos remain at the left edge. |
| 8 | mitch-08-gather-arm-high.jpg / _ungraded | PL `mgd/full1611.mp4` 00:00:04.48, frame 224 | 1600x900 | 1920x1080 | Gather at the crease, front arm reaching high. | A nice shape, but the face is turned away, so it's a backup only. |
| 9 | mitch-09-runup-indoor-4k-alt.jpg / _ungraded | Nets `mitch/dl/img2912.mov` 00:00:03.25, frame 78 | 1760x2200 (4:5) | 2160x3840 | Same run-up as #2, two frames later, at full extension. | The cleanest background in the set (no other people) and the most dramatic stride. The face is softer than #2. |

`mitch-stills-contact.jpg` (1600x1770) shows all nine graded crops with their rank.

## What was checked and left out

- **No Whitewall shirts are prominent in the picks.** The Power League umpire wears one. Frames where it sat next to Mitch were dropped, including MVI_1630's field-setting shot.
- **No clear junior faces.** Batters are helmeted RRA players. Fielders are seen from behind.
- **No adult hands on a child.**
- **No text or overlays.** `mitch_reel.mp4` was not used: every frame carries burned-in name strips and logos, and it's 1280x800.
- **MVI_1629 and MVI_1630 deliveries** are filmed from directly behind the bowler, so Mitch's face is never visible. MVI_1630's opening field-setting shot shows his face, but his head touches the top of the frame and a Whitewall shirt is beside him.
- **No celebration frame qualifies.** The only post-wicket celebration (MVI_1622) is shot from behind the group.
- **Other sources:**
  - `mgd/sess1.mov` is almost all coach talk, and Mitch only passes through blurred.
  - `mgd/power.mov` and `mitch_power.MOV` are helmeted batting.
  - `t20/src/speedgun.mov` is a broken link, but the same clip exists as `speed.mov`.
- **The 1600 px floor:** the 1080p Power League crops are 1600x900, the widest crops that still exclude the identifiable people. For a full-bleed banner wider than 1600 px, use the 4K indoor frames (#2, #3, #9) or the `_ungraded` full frames (1920x1080).

---

## Mitch + Sid Lahiri (newsletter hero follow-up)

**Source.** All four frames are real, untouched frames from `t20/src/IMG_5605.MOV`. This is an iPhone 4K clip at 2160x3840 portrait, BT.709 SDR. The current site photo (`public/assets/news/mitch-clark-with-sid-lahiri.jpg` on `main`) is from this clip at about 8.6–8.7 s.

**Scan.** I scanned the whole clip at 4 fps, then every frame from 7.9 s to 9.9 s. Each frame was scored on Laplacian sharpness of Sid's face and of Mitch's face.

**Crops.** The graded files are 2160x1440 landscape crops (y 700–2140 of the portrait frame), head to chest for both men. They carry the light v5 indoor grade, saved as JPEG q95, 4:4:4, sRGB. Each `_ungraded` partner is the full 2160x3840 frame with no grade and no crop. There is no retouching, blurring or AI.

**Limits of the clip (read before choosing).**
- **Sid never faces the camera.** For the whole clip he is seen from behind or in rear three-quarter view. The most you get is his ear, glasses arm and lens edge, cheek and beard line. From 9.5 s on he is fully side-on or from behind. To show Sid's face, we need a different photo or clip.
- **The middle junior can't be cropped out.** A junior in navy RRA kit stands between Sid and Mitch. His head sits at about x 1000–1300, y 1340–1540 of the full frame, level with Sid's chin. He stays in frame in any landscape head-to-chest crop that holds both men. He looks at the lens from about frame 11 (8.38 s) to frame 30 (9.1 s). Before that he faces camera-left.
- **A second junior** is partly visible behind Mitch's right shoulder, at the right edge (x about 1950–2160). Around 8.6–8.8 s he also glances toward the lens.

| Rank | File | Frame / time | Sid | Mitch | Middle junior (between them) | Second junior (behind Mitch, right edge) |
|---|---|---|---|---|---|---|
| 1 (top pick) | `mitch-sid-01.jpg` | f19 @ 8.71 s | Sharpest useful view (Lap 294): rear three-quarter, glasses lens edge, hand-at-chin listening gesture | Sharp enough (Lap 40), mouth closed, natural expression | Centre background, behind and between them; **looking at the lens** | Partly visible at the right edge, turned toward the camera |
| 2 | `mitch-sid-02.jpg` | f18 @ 8.67 s | Lap 291, almost the same as #1 | Lap 64 (sharpest Mitch), mouth slightly open | Centre background; **looking at the lens** | Right edge, toward the camera |
| 3 | `mitch-sid-03.jpg` | f17 @ 8.63 s | Lap 340: the most cheek and lens on show, so the most of Sid's face | Lap 61, mouth open mid-word (less flattering) | Centre background; **looking at the lens** | Right edge, looking toward the camera / camera-left |
| 4 | `mitch-sid-04.jpg` | f10 @ 8.34 s | Head cut by the left edge; least of Sid (Lap 226) | Soft (Lap 26), mouth closed | Centre background; **looking away, to camera-left** | Only body and shoulder visible; face not identifiable |

**Recommendation.** For the most of Sid, use #1 (or #3 if Mitch's open mouth is acceptable). It is the only frame that meets the "no junior looking at the lens" rule, but it gives up nearly all of Sid's face. No frame in this clip satisfies all three priorities together.

Contact sheet: `mitch-sid-contact.jpg`.
