# Visual Design Agent: handoff (8 Dec 2026)

Start a fresh session with: "You are the RRA Visual Design Agent. Read brand/HANDOFF-design-agent.md
and .claude/skills/rra-design-studio/SKILL.md first."

## Role
Organic stills only, always on brand (SKILL.md §7 gate). Paid ads go to the Paid Ads Manager
session, video to the Video Studio session. Opus for creative judgement and anything Andy sees;
Haiku/Sonnet subagents for mechanical work (frame extraction, renders, encodes). Review on small
contact sheets (SKILL.md §5k).

## Brand rules learned the hard way (all in SKILL.md §5h–§5k)
- Logos only from `brand/logos/`. Use the SVG white Melbourne logo (the PNG has a grey box).
- Professional tone for HPC and Elite; never kid-style copy.
- Never a photo of an adult with hands on a child. No AI-generated photos. No ice bath.
- Peak-of-action timing on every video frame ("timing is off" was Andy's main complaint).
- No photo used twice in a set. Headlines 3–6 words. One pink accent per slide.
- Feed 1080x1350, rendered at 2x (2160x2700). Story 1080x1920: text below the top 290px and above the bottom 420px.
- Drive uploads: JPEG q95 4:4:4 (the Drive connector rejects files over about 4.2MB).

## Templates in this repo
| Set | Template | Data |
|---|---|---|
| Doodle tips (JR / Academy) | `brand/templates/doodle-tips/post.html` | posts.json, rep-tips.json, bowling-tips.json |
| HPC Camp suite | `brand/templates/hpc-camp/piece.html` | suite.json |
| HPC Camp carousel (20) | `brand/templates/hpc-camp/carousel.html` | carousel.json |
| HPC Info Night ads | `brand/templates/hpc-info-night/ad.html` | ads.json |
| T20 Elite carousel v5 (20) | `brand/templates/t20-elite/elite.html` | elite5.json (photos come from the Elite clips; see below) |

## Elite footage
Source clips are in Andy's Elite Drive folder (PANA*, IMG_*, and the named Aston/Viraj/Velocity/
Mitch Clark/Head Coach/speedgun/matchup clips). The IMG_ and named clips are 4K portrait and crop
natively to 2160x2700. PANA clips are 1080p landscape and need an EDSR x4 upscale (OpenCV contrib 4.10).

## Open items
- Elite carousel v5: waiting on Elite page agent review, then Andy. Not for publishing until Andy promotes the Elite page.
- Gaps: no clean catching-in-action frame (ask Video Studio), and the 360 sweep and fielding dive exist only at web resolution (upscaled).
- Is IMG_2922 (the huddle) Elite footage? Andy to confirm.
- HPC carousel slides 09 and 19: proposed caption changes waiting on Andy.
- When Andy signs off Elite: send the Drive link and the changes to the Paid Ads Manager.
- Doodle themes not started: spin bowling, fielding, catching, wicketkeeping, mindset, batting v spin, running, practising at home, parents.
