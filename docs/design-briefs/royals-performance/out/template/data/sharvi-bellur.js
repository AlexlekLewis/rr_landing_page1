// Royals Spotlight: one file per performance. Facts only, from the story brief.
window.SPOT = {
  slug: "sharvi-bellur",
  first: "Sharvi", last: "Bellur",
  date: "13 December",                       // weekday left off until confirmed (brief says Sat, 13 Dec 2026 is a Sunday)
  match: "Prahran Women's 3rd XI v Melbourne",
  result: "Prahran won",
  program: "Power Game Pre-Season, Williamstown",
  feat: "Hat-trick",                          // the headline moment (two words max look best)
  featLine: "3/22 and 39 not out",
  photo: "assets/sharvi-portrait.jpg",        // swap here if the family picks another photo
  photoPos: "50% 0%",
  stats: [
    { big: "3/22", unit: "off 6 overs", label: "Bowling" },
    { big: "39*",  unit: "off 51 balls", label: "Batting" }
  ],
  moment: {                                    // carousel slide 2: the over
    title: ["Hat-", "trick"],
    sub: "Over 31 · the last three balls of Melbourne's innings",
    balls: [
      { n: "30.3", r: "0", t: "Dot ball" },
      { n: "30.4", r: "W", t: "Caught · top scorer out for 55" },
      { n: "30.5", r: "W", t: "Bowled" },
      { n: "30.6", r: "W", t: "Caught" }
    ],
    before: "Melbourne 4/129", after: "7/137 after 31 overs"
  },
  chase: {                                     // carousel slide 3: the scoreboard
    title: ["39", "not out"],
    sub: "Off 51 balls, there at the finish",
    photo: "assets/sharvi-scoreboard.jpg",
    band: [32, 51],                            // % from top of the scoreboard photo to light up (her row)
    facts: [ { big: "132", unit: "Target" }, { big: "5/132", unit: "Prahran, 30.2 overs" } ]
  },
  numbers: [                                   // carousel slide 4
    { e: "Bowling", big: "3/22", d: "Off 6 overs" },
    { e: "Hat-trick", big: "3 in 3", d: "Balls 30.4, 30.5 and 30.6" },
    { e: "Batting", big: "39*", d: "Off 51 balls" },
    { e: "Result", big: "Won", d: "Prahran 5/132, chasing 132" }
  ]
};
