# Royals Spotlight: look and template (21 Dec 2026)

Andy: make it "not look and feel like anything else that we've got", still Rajasthan Royals Academy (Melbourne), "a
different, almost branded piece of content. So not the same boxy stuff... different font, that's fine."

The look: a dark stage with one spotlight beam on the player (cut out of the photo, with a pink/blue rim light), film
grain and a vignette. Wordmark: ROYALS (tracked Inter) over "Spotlight" (Playfair Display 900 italic) with a gold
spark. Name in Anton (first name white, surname pink). Stats with no boxes: a gold italic serif kicker, a big Anton
number and a small tracked caption. Ghost outline word behind the player. Academy Melbourne logo (original file) and
match line at the foot. Colours: ink #04060D, pink #E11F8F, light pink #F29AC9, gold #F4D9A6.

Use: replace cutout.png (rembg isnet-general-use on the 2x photo), edit the text in spotlight.html, run
`node shoot.cjs` (Playwright) to render out-tile (1080x1350), out-story (1080x1920) and out-hero (1600x900).

Update 22 Dec 2026 (Andy approved): the Rajasthan Royals Academy Melbourne logo is the ONLY logo, top right of every
frame (about 180px tall on 1080 wide). "Royals Spotlight" is the italic series title, not a logo. Carousel slides:
car-moment / car-chase / car-numbers (render with `node shootcar.cjs`); the chase slide shows the whole scoreboard,
never a cut-through crop.
