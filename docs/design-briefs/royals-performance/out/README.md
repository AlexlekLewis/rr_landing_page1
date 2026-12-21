# Royals Spotlight: series identity and templates

Series renamed from "A Royals Performance" to **Royals Spotlight** (Andy, 21 Dec 2026). Look: a dark
stage, one spotlight on the player, brand pink, blue and navy.

## lockup/
- `royals-spotlight-horizontal-dark` / `-stacked-dark`: white and pink, for dark, navy or photo backgrounds
- `-horizontal-light` / `-stacked-light`: navy and pink, for light backgrounds
- `royals-spotlight-badge`: navy chip, for small uses (news cards, thumbnails)
- SVG (Montserrat embedded) and transparent PNG at 2x. Rebuild with `node build-lockup.cjs`.
- Use the files as supplied. Don't retype the words or recolour the mark.

## template/
`spotlight.html?f=<frame>&d=<data>`. Frames:

| Frame | Size | Use |
|---|---|---|
| `feed` | 1080x1350 | feed post and carousel cover |
| `moment` | 1080x1350 | carousel: the moment, ball by ball |
| `chase` | 1080x1350 | carousel: the scoreboard, with the player's row lit |
| `numbers` | 1080x1350 | carousel: four number cards and the program line |
| `story` | 1080x1920 | text kept 250px clear of the top and bottom |
| `hero` | 1600x900 | web hero / news header (no footer bar) |

New performance:
1. Copy `data/sharvi-bellur.js` to `data/<first-last>.js` and fill it in. Facts only, from the story brief.
2. Put the photos in `assets/`. Upscale soft phone photos 2x first (Lanczos plus a light unsharp).
3. Run `node render.cjs <first-last>`. The PNGs land in `out/<first-last>/`.
4. Check every PNG. Long surnames shrink automatically to fit. If a photo is framed differently, adjust
   `photoPos` (feed and hero) or `storyPos` (story), and the scoreboard's `band`.
5. Run the brand Gate (rra-design-studio §7) before anything is posted.

The `moment` frame suits any feat with a ball-by-ball sequence. For a big innings, give it the
scoring shots or the milestone balls instead.
