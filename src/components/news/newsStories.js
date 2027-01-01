// ─────────────────────────────────────────────────────────────
// NEWS & FEATURES on rramelbourne.com (Andy, 14 Nov 2026: "start to post news and
// features, not just videos and photos ... so people can have a look at what's going
// on in a bit more detail"). Built to mirror the News & Features section on the Power
// Cricket site (AlexlekLewis/Power_Cricket): a story card strip on the home page, a
// /news page and a page of its own for every story, /news/<slug>, to share on socials.
//
// ADDING A STORY: add an entry at the top of NEWS_STORIES. Every story needs:
//   slug          lowercase-words-with-hyphens; it becomes rramelbourne.com/news/<slug>.
//                 Never change it once published (people will have shared the link).
//   brand         the label on the card: 'Royals Academy', 'Junior Royals',
//                 'Performance Squads', 'India Tour', 'Power League', ...
//   type          'article' (or 'video' with youtubeId)
//   publishedAt   YYYY-MM-DD; stories show newest first
//   title         the headline, ideally under ~80 characters
//   subtitle      optional second headline, shown under the title on the story page
//   excerpt       one or two sentences for the card; must make sense on its own
//   heroImage     a LANDSCAPE photo in public/assets/news/ (cards and share previews are 16:9)
//   body          paragraphs, separated by a blank line ('\n\n')
//   gallery       optional extra photos shown under the story
//   video         optional { src, poster, title, caption, vertical }: an MP4 in public/assets/news/,
//                 shown as a "Watch" player under the story (16:9, or 9:16 with vertical: true;
//                 add aspect: '2/3' for a film that isn't quite that tall)
//   coach, points Coach's Corner stories only (brand 'Coach’s Corner'): who is teaching, and the
//                 lesson in two to four numbered points. See CoachsCorner.jsx.
//   cta           optional { label, href } button to the program the story is about
//   source        optional { name, note }: where a story was pulled in from
//   sites         where it appears: ['rra-melbourne'] (this site, the default if left out),
//                 ['power-cricket'] or ['rra-melbourne', 'power-cricket'] for both. A story tagged
//                 'power-cricket' is published in our feed (rramelbourne.com/news-feed.json) and
//                 shows on the Power Cricket site's News & features too (see network.js).
//                 Never tag a story for Power Cricket that only makes sense to Academy families.
//
// RULES (same editorial rules as Power Cricket's content/EDITORIAL_GUIDE.md):
//   - Only facts from material Andy or Alex supplied, or copy already approved on the
//     site. Never invent scores, names, quotes, dates or prices.
//   - Under-18s can be named if they are in the T20 Elite Program, Power Game Pre-Season or
//     Performance Squads (families ticked consent; Andy, 23 Nov 2026). Never name players who are
//     only in Junior Royals.
//   - Australian English. Lead with the news; short paragraphs; finish with what to do next.
//
// STORIES FROM POWER CRICKET arrive by themselves: when the Power Cricket journalist tags a
// story for 'rra-melbourne', it appears here from Power Cricket's feed (network.js), shown in
// full with a "From Power Cricket" line, with no change to this file. A story only needs
// copying in here to change its wording for our site (our copy wins on the same slug).
//
// This file is plain data on purpose: scripts/prerender-seo.mjs and src/seo/pageSeo.js
// read it in Node to give every story its own share preview.
// ─────────────────────────────────────────────────────────────

const paragraphs = (...ps) => ps.join('\n\n');
const IMG = '/assets/news';

export const NEWS_STORIES = [
    {
        // ROYALS SPOTLIGHT (was "A Royals Performance"): series (Andy, 21 Dec 2026) celebrating a standout day by one of our
        // program players. Log of every one: Power_Cricket content/royals-performances/LOG.md.
        slug: 'royals-performance-sharvi-bellur-hat-trick',
        sites: ['rra-melbourne'],
        brand: 'Royals Spotlight',
        type: 'article',
        publishedAt: '2026-12-21',
        title: 'A hat-trick to finish, 39 not out to win it: Sharvi Bellur’s day at Prahran',
        excerpt:
            'Sharvi Bellur took a hat-trick with the last three balls of Melbourne’s innings, then made 39 not out to help Prahran’s Women’s 3rd XI over the line.',
        heroImage: `${IMG}/royals-spotlight-sharvi-bellur-hero.jpg`,
        heroAlt: 'Royals Spotlight: a Prahran bowler holding the match ball under a spotlight, with her hat-trick figures of 3/22 and 39 not out',
        gallery: [
            { src: `${IMG}/royals-spotlight-sharvi-bellur-tile.jpg`, alt: 'Royals Spotlight: hat-trick, 3/22, and 39 not out off 51 balls' },
            { src: `${IMG}/royals-spotlight-sharvi-bellur-last-over.jpg`, alt: 'The last over: dot ball, then wickets with balls 30.4, 30.5 and 30.6' },
            { src: `${IMG}/royals-spotlight-sharvi-bellur-chase.jpg`, alt: 'The chase: 39 not out off 51 balls, Prahran 5/132 after 30.2 overs' },
            { src: `${IMG}/royals-spotlight-sharvi-bellur-numbers.jpg`, alt: 'The day in numbers: 3/22, three wickets in three balls, 39 not out, won' },
        ],
        // Royals Spotlight reel v6 (Video Studio Agent; TV edit), approved by Andy 22 Dec 2026.
        video: {
            src: `${IMG}/royals-spotlight-sharvi-bellur-reel-v6.mp4`,
            poster: `${IMG}/royals-spotlight-sharvi-bellur-reel-v6-poster.jpg`,
            title: 'The last over, ball by ball',
            caption: 'Royals Spotlight',
            vertical: true,
        },
        body: paragraphs(
            'Sharvi Bellur had a day to remember on Sunday 13 December, taking a hat-trick and then batting through to 39 not out as Prahran’s Women’s 3rd XI beat Melbourne in Victorian Premier Cricket.',
            'Melbourne were 4/129 going into the last over of their innings, with their top scorer well set. Sharvi had her caught for 55 with the fourth ball of the over, bowled the next batter first ball, and had the one after that caught first ball as well: three wickets in three balls to end the innings. Melbourne finished on 7/137 from 31 overs, and Sharvi finished with 3/22 from her six overs.',
            'Prahran needed 132 to win, and Sharvi was there at the finish. She made 39 not out off 51 balls as Prahran reached 5/132 in 30.2 overs.',
            'Sharvi is part of our Power Game Pre-Season program at Williamstown, and was named in RRA North Melbourne’s junior side for the Power League’s double-header at Montmorency in November.',
            'Royals Spotlight is our new series celebrating the standout days our players have in their own cricket: hat-tricks, big scores, rep call-ups and personal milestones. Seen one we should know about? Email info@rramelbourne.com.',
        ),
    },
    {
        slug: 'weekly-wrap-14-20-december',
        sites: ['rra-melbourne'],
        brand: 'Weekly Wrap',
        type: 'article',
        publishedAt: '2026-12-21',
        title: 'Sharma’s 81 not out and Shah’s 5/45 headline the Weekly Wrap',
        excerpt:
            'Naman Sharma made 81 not out in Premier Cricket, Jinang Shah took 5/45 for Bacchus Marsh’s 1st XI and Joshua Richardson hit 74 and 55 in a big week for our program players.',
        heroImage: `${IMG}/weekly-wrap-14-20-dec-header.jpg`,
        heroAlt: 'Weekly Wrap, 14 to 20 December: our top performers',
        gallery: [
            { src: `${IMG}/weekly-wrap-14-20-dec-top-knocks.jpg`, alt: 'Top knocks, 14 to 20 December' },
            { src: `${IMG}/weekly-wrap-14-20-dec-more-knocks.jpg`, alt: 'More knocks' },
            { src: `${IMG}/weekly-wrap-14-20-dec-top-spells.jpg`, alt: 'Top spells, 14 to 20 December' },
        ],
        body: paragraphs(
            'Naman Sharma’s unbeaten 81 and Jinang Shah’s 5/45 led the way as players from our T20 Elite Program, Power Game Pre-Season and Performance Squads made their mark in club cricket from 14 to 20 December.',
            'Sharma batted through to 81 not out off 112 balls as Melbourne University’s 2nd XI beat Fitzroy Doncaster by seven wickets in Premier Cricket. Shah took 5/45 from 10 overs as Bacchus Marsh’s 1st XI beat Darley by four wickets.',
            'Joshua Richardson hit 74 off 43 balls, with seven fours and four sixes, in a senior T20 between South Camberwell and Deepdene, then made 55 as Richmond’s 3rd XI beat Ringwood by seven wickets. Ranen Gandhi top-scored for Ringwood in the same game with 61.',
            'Aadhya Patel hit 70 not out off 25 balls, with 11 fours and two sixes, as West Point Titans’ Under-16 girls beat Caroline Springs by seven wickets. Dhruva Bezawada made 64 not out off 58 for Donvale’s 2nd XI against Noble Park.',
            'Anuki Dassanayake made 57 and took 3/14 for Dandenong against Prahran in women’s Premier 1sts, a game Prahran won by three wickets. Mubasheeruddin Jamal Mohammed hit 54 not out and took 3/15 as Truganina’s Under-17s won by 52 runs.',
            'Sahasra Pulibandla made 52 not out for North Balwyn’s Under-16s, Kabir Thapar hit two unbeaten 51s, for Williamstown Colts’ Under-15s and Brunswick’s 3rd XI, and Aarnav Porwal made 51 not out off 26 balls for Kew’s Under-16s.',
            'Aviraj Singh Sandhu hit 50 not out off 20 balls in Seaford Under-12s’ 166-run win, Viraaj Singh Sanger made 50 not out as Melton South Royals’ Under-13s won by 18 runs, Reyansh Reddy Manthena 50 not out in Williamstown Colts Under-15s’ 100-run win, and Zaeem Hossain 50 for Craigieburn. Elliott Lindsay (48 not out), Dulin Gunawardhana (44 off 18), Vikhyath Kolipaka (44 not out) and Ryan Setia (44 not out for Coburg’s 2nd XI) all went close.',
            'With the ball, Riyan Prajapati took 4/8 from seven overs as Heatherton won by 117 runs, and Upraj Kaura took 4/24 in Donnybrook Under-18s’ 17-run win. Tanish Billa took 3/7 as Ivanhoe Saints’ Under-16s won by nine wickets, Shivang Kotnala took 3/16 and three catches in Moorabbin’s T20 win over Port Melbourne, and Ojas Taneja took 3/28 as Brighton’s Under-18s beat Hampton by 10 wickets.',
        ),
    },
    {
        // Andy approved 16 Dec 2026 ("publish it"). Same story as Power Cricket.
        slug: 'vikalp-tiwari-ipl-auction-royals-development',
        sites: ['rra-melbourne'],
        brand: 'Royals Academy',
        type: 'article',
        publishedAt: '2026-12-16',
        title: 'Royals back a 17-year-old at the IPL auction, and our players saw him train in Nagpur',
        excerpt:
            'Rajasthan Royals made 17-year-old Vikalp Tiwari the youngest buy of the IPL 2027 auction. Our touring group watched him train at the Royals\' High Performance Centre in Nagpur in September.',
        heroImage: `${IMG}/india-tour-warm-up-hpc-wide.jpg`,
        heroAlt: 'Rajasthan Royals Academy Melbourne players warming up in front of the Rajasthan Royals High Performance Centre in Nagpur',
        gallery: [
            { src: `${IMG}/india-tour-sid-lahiri-nets.jpg`, alt: 'Sid Lahiri running a net session on turf in Nagpur' },
            { src: `${IMG}/india-tour-faiz-fazal-one-on-one.jpg`, alt: 'Faiz Fazal working one-on-one with a Rajasthan Royals Academy Melbourne batter in the nets' },
            { src: `${IMG}/india-tour-centre-wicket.jpg`, alt: 'A Rajasthan Royals Academy Melbourne batter on strike during centre-wicket practice on turf' },
        ],
        body: paragraphs(
            'Rajasthan Royals signed 17-year-old Vikalp Tiwari at the IPL 2027 auction in Goa on 16 December, making the Chhattisgarh all-rounder the youngest player bought at the auction. The Royals paid ₹2.6 crore, almost nine times his ₹30 lakh base price, to beat Lucknow Super Giants and Punjab Kings to his signature.',
            'Our players have already seen him up close. Tiwari was training at the Rajasthan Royals High Performance Centre in Nagpur in September, at the same time as our first touring group, and Sid Lahiri, Head of International Player Development at the Rajasthan Royals, was hugely impressed with him.',
            'Tiwari, born in September 2009, captained Chhattisgarh in the 2026 Syed Mushtaq Ali Trophy and hit a 17-ball half-century on debut. At 16 he scored a List A century against Sikkim. He was the Royals’ first purchase of the auction.',
            'His signing shows how the Royals find and back young talent, and it is the development system our players trained inside for a week in Nagpur. They worked on turf under Faiz Fazal, Siddharth Trivedi, resident coach Somi Bhinder and Sid Lahiri, in the same centre where the Royals prepare their own young players.',
            'The pathway is opening for our own players too. This month fast bowler Mitch Clark was selected as a training partner for the Paarl Royals in the SA20, from players put forward in the Academy’s scouting report following the 2026 Elite Program.',
            'Our next tour runs from 27 March to 10 April 2027, during the IPL season.',
        ),
        cta: { label: 'See the 2027 tour', href: '/tours' },
    },
    {
        slug: 'weekly-wrap-7-13-december',
        sites: ['rra-melbourne'],
        brand: 'Weekly Wrap',
        type: 'article',
        publishedAt: '2026-12-15',
        title: 'Talekar’s 88 and 80 and Gandhi’s 5/3 headline the Weekly Wrap',
        excerpt:
            'Rituja Talekar made 88 and 80 in the Under-19 Female National Championships finals, Ranen Gandhi took 5/3 from two overs and Gurbir Singh took eight wickets in two days.',
        heroImage: `${IMG}/weekly-wrap-7-13-dec-header.jpg`,
        heroAlt: 'Weekly Wrap, 7 to 13 December: our top performers',
        gallery: [
            { src: `${IMG}/weekly-wrap-7-13-dec-top-knocks.jpg`, alt: 'Top knocks, 7 to 13 December' },
            { src: `${IMG}/weekly-wrap-7-13-dec-more-knocks.jpg`, alt: 'More knocks' },
            { src: `${IMG}/weekly-wrap-7-13-dec-top-spells.jpg`, alt: 'Top spells, 7 to 13 December' },
        ],
        body: paragraphs(
            'Rituja Talekar’s 88 and 80 for Western Australia and Ranen Gandhi’s 5/3 led the way as players from our T20 Elite Program, Power Game Pre-Season and Performance Squads made their mark in club and representative cricket from 7 to 13 December.',
            'Talekar hit 10 fours in her 88 off 92 balls as Western Australia beat Queensland by 14 runs in the first round of finals at the Under-19 Female National Championships. She followed it with 80 off 107 against New South Wales Metro, who reached Western Australia’s 282 with two wickets in hand.',
            'Gandhi took 5/3 from two overs as Parkdale’s Under-18s beat Beaumaris by 16 runs, after making 16 with the bat. He also made 46 not out off 39 balls for Vic Metro in an Under-17 practice match against Vic Country that finished in a tie.',
            'Gurbir Singh took eight wickets in two days for St Kilda’s 2nd XI in Premier Cricket T20s: 4/25 from three overs in a nine-wicket win over Kingston Hawthorn, then 4/17 from four overs as St Kilda beat Melbourne University by six wickets.',
            'Mubasheeruddin Jamal Mohammed made 57 off 50 balls, with two sixes, as Truganina’s 1st XI beat Mambourin by 28 runs, and took 4/24 from 3.4 overs as Carlton’s 2nd XI beat Essendon by 10 wickets.',
            'Sahasra Pulibandla hit 68 not out off 25 balls, with seven fours and four sixes, as Mt Waverley’s Under-18 girls beat St Kilda by 140 runs. Harsh Sinha made 64 off 103 for Williamstown Colts against Flemington, Siddhant Goel 53 not out off 34 in the Under-18 game between Parkdale United and Old Haileyburians, and Joshua Richardson 46 not out off 37 as Richmond’s 4th XI beat Camberwell Magpies by eight wickets.',
            'Yamun Yadev made 43 for Eastern Rebels’ Grade 4B side and 35 for Narre North, both in wins. Dulin Gunawardhana hit 37 not out off 21 in Essendon Under-12s’ seven-wicket win and 34 not out for Greenvale, Aadhya Patel made 37 and took 2/14 for Greenvale Kangaroos’ women, Saisha Hans hit 36 off 22 in Edinburgh’s 29-run win, Dheer Chaudhari made 34 in Donvale Sunday 3rd XI’s three-wicket win, and Riaan Pasuleti hit 31 not out off 12 balls for CUCC Kings’ Under-14s.',
            'With the ball, Shaan Loganathan took 4/27 from four overs for Dandenong’s 2nd XI against Prahran. Naman Sharma took 3/9 and made 37 not out as Epping won a T20 against Macleod by seven wickets, Raj Khatusuria took 3/20 as Richmond Academy beat Emmanuel South Oakleigh by six wickets, and Jaskaran Ghotra took 3/28 and made 30 in Richmond 3rd XI’s 27-run win over Camberwell Magpies.',
        ),
    },
    {
        // Andy approved for both sites, 9 Dec 2026 ("YES"). Video: Andy's approved v2g "Pathways" cut
        // (Video Studio). Never describe a relationship between the Academy and the Paarl Royals:
        // Mitch was scouted from the Academy and given an opportunity.
        // Updated wording and Total Aluminium thank-you approved by Andy, 29 Dec 2026. Squad, coach, captain and
        // fixtures checked that day on sa20.co.za and paarlroyals.com.
        slug: 'mitch-clark-paarl-royals-sa20-training-partner',
        sites: ['rra-melbourne'],
        brand: 'Royals Academy',
        type: 'article',
        publishedAt: '2026-12-09',
        title: 'From Melbourne to the Paarl Royals: here’s Mitch’s journey',
        subtitle: 'Mitch Clark selected as the Academy’s first SA20 training partner',
        excerpt:
            'Fast bowler Mitch Clark is the Academy’s first SA20 training partner. He’ll be in amongst David Miller’s Paarl Royals as they prepare for their first two games.',
        heroImage: `${IMG}/mitch-clark-paarl-hero.jpg`,
        heroAlt: 'Melbourne to Paarl: Mitch Clark, SA20 training partner',
        video: {
            src: `${IMG}/mitch-clark-paarl-video.mp4`,
            poster: `${IMG}/mitch-clark-paarl-video-poster.jpg`,
            title: 'Congratulations, Mitch',
            caption: 'Andy Crook, Academy Director',
        },
        gallery: [
            { src: `${IMG}/mitch-clark-with-sid-lahiri.jpg`, alt: 'Mitch Clark with Sid Lahiri at the Academy' },
            { src: `${IMG}/mitch-clark-nets.jpg`, alt: 'Mitch Clark bowling in the Academy nets' },
            { src: `${IMG}/mitch-clark-academy-43.jpg`, alt: 'Mitch Clark at Academy training' },
        ],
        body: paragraphs(
            'Rajasthan Royals Academy Melbourne would like to congratulate Mitch Clark on being selected as a training partner for the Paarl Royals in the SA20. He is the first Academy player to be given the opportunity.',
            'The strong, robust fast bowler heads to South Africa in January. He’ll be in amongst the team, supporting their preparation for the first two games of the season: Joburg Super Kings in Paarl on Monday 18 January, and MI Cape Town in Cape Town on Friday 22 January.',
            'The Paarl Royals are coached by Trevor Penney and captained by David Miller, who has led the side since the first SA20 season. England’s Joe Root is back as their Wildcard signing.',
            'Mitch will be amongst a squad that also includes Ottneil Baartman, JJ Basson, Bjorn Fortuin, Rubin Hermann, Dan Lawrence, Keagan Lion-Cachet, Nqobani Mokoena, Gudakesh Motie, Azmatullah Omarzai, Delano Potgieter, Lhuan-dre Pretorius, Sikandar Raza, Thomas Rew, Asa Tribe, Mujeeb Ur Rahman, Kyle Verreynne and Hardus Viljoen.',
            'Mitch was selected from a number of players put forward in the Academy’s scouting report, provided to Sid Lahiri and the Rajasthan Royals by Head Coach Alex Lewis and our coaching team following the 2026 Elite Program, which ran from April to July.',
            '“We wish Mitch all the best for this incredible opportunity to train with one of the leading franchises on the global T20 cricket stage,” Academy Director Andy Crook said. “The pathways on the global T20 scene have opened up, and we look forward to providing more opportunities to our players in the near future.”',
            'Mitch plays his club cricket with Greenvale and has come through the Academy’s programs and the Power League.',
            'Thank you to Total Aluminium for supporting Mitch’s trip.',
        ),
    },
    {
        slug: 'weekly-wrap-30-november-6-december',
        sites: ['rra-melbourne'],
        brand: 'Weekly Wrap',
        type: 'article',
        publishedAt: '2026-12-07',
        title: 'Pulibandla’s 78 and Shah’s 4/5 headline the Weekly Wrap',
        excerpt:
            'Sahasra Pulibandla hit 78 off 45, Jinang Shah took 4/5 and two of our players made half-centuries at the Under-19 Female National Championships.',
        heroImage: `${IMG}/weekly-wrap-30-nov-6-dec-header.jpg`,
        heroAlt: 'Weekly Wrap, 30 November to 6 December: our top performers',
        gallery: [
            { src: `${IMG}/weekly-wrap-30-nov-6-dec-top-knocks.jpg`, alt: 'Top knocks, 30 November to 6 December' },
            { src: `${IMG}/weekly-wrap-30-nov-6-dec-more-knocks.jpg`, alt: 'More knocks' },
            { src: `${IMG}/weekly-wrap-30-nov-6-dec-top-spells.jpg`, alt: 'Top spells, 30 November to 6 December' },
            { src: `${IMG}/weekly-wrap-30-nov-6-dec-more-spells.jpg`, alt: 'More spells' },
        ],
        galleryAspect: '4/5',
        body: paragraphs(
            'Sahasra Pulibandla’s 78 off 45 balls and Jinang Shah’s 4/5 led the way as players from our T20 Elite Program, Power Game Pre-Season and Performance Squads made their mark in club and representative cricket from 30 November to 6 December.',
            'Pulibandla hit 11 fours and three sixes as Westmeadows Women beat Melbourne University by 27 runs. Shah took 4/5 from 3.4 overs in a T20 between Brown Hill and Bacchus Marsh.',
            'Two of our players starred at the Under-19 Female National Championships. Rituja Talekar made 65 not out against New South Wales Metro and 51 off 40 balls against Tasmania for Western Australia, and Ishita Tiwari hit 51 for Victoria Metro against New South Wales Country.',
            'Mubasheeruddin Jamal Mohammed made 63 not out off 57 balls, with three sixes, in the Under-18 game between Williamstown Imperials and Keilor, and added 31 for Richmond’s 3rd XI.',
            'Angad Singh Pantlya made 61 off 75 as Brunswick 4 beat Flemington by 181 runs, then took 3/10 in a community challenge match. Dheer Chaudhari hit 55 off 59 in Donvale Sunday 3rd XI’s 41-run win, Yamun Yadev made 54 off 55 as Eastern Rebels’ Grade 4B side won by 81 runs, and Shayaan Anwar scored 53 for Beaconsfield’s Under-18s.',
            'Veersumatt Singh Sidhu made 50 not out and 48 off 33 in two Darebin Chargers Under-16 wins, Aadhya Patel hit 46 and 45 in two Greenvale Kangaroos women’s wins, and Zach van der Nest made 45 off 20 balls in the Under-16 game between East Sandringham and Parkdale.',
            'With the ball, Shaurya Pratap Mondal took 3/6 and three catches as Mt Waverley won a T20 by six wickets, Upraj Kaura took 3/12 in Merrifield Under-17s’ 216-run win, and Jaskaran Ghotra took 3/15 as Richmond’s 4th XI beat Carlton by seven wickets.',
            'Aiden Boby took 3/18 and made 44 not out in Ringwood 4th XI’s seven-wicket win, Jayden Valente took 3/16 for Rivergum’s 5th XI, Aarav Bhasin 3/27 for Hampton’s Under-18s, Jake Frederiksen 3/33 in Diamond Creek’s 70-run 1st XI win, and Ananya Mahajan 3/48 from 10 overs as Essendon Maribyrnong Park beat Geelong in women’s Premier 1sts.',
        ),
    },
    {
        // Andy approved for both sites, 4 Dec 2026. Figures: Alex Lewis's Spin Club PDF (Play Cricket,
        // 7 Oct-29 Nov v 2025). Alex's quote written at Andy's request. Spin Club sign-ups tick the
        // photo/social consent (GovernanceConsents in SCForm). Power Cricket has its own copy.
        slug: 'spin-club-improvement-tracking-first-eight-weeks',
        sites: ['rra-melbourne'],
        brand: 'Spin Club',
        type: 'article',
        publishedAt: '2026-12-04',
        title: 'Spin Club improvement tracking: 37% more wickets, and seven of eight now bowling in senior cricket',
        excerpt:
            'The Academy’s improvement tracking shows Spin Club bowlers have taken 37% more wickets in the first eight weeks of the season than at the same point last year, with seven of the eight now bowling in senior cricket.',
        heroImage: `${IMG}/spin-club-improvement-header.jpg`,
        heroAlt: 'Spin Club improvement tracking: 37% more wickets',
        gallery: [
            { src: `${IMG}/02-spin-club-team.jpg`, alt: 'Spin Club team numbers, first eight weeks v 2025' },
            { src: `${IMG}/03-spin-club-gurshaan.jpg`, alt: 'Gurshaan Singh Rahal, 2025 v 2026' },
            { src: `${IMG}/04-spin-club-upraj.jpg`, alt: 'Upraj Kaura, 2025 v 2026' },
            { src: `${IMG}/05-spin-club-tanish.jpg`, alt: 'Tanish Billa, 2025 v 2026' },
            { src: `${IMG}/06-spin-club-tanay.jpg`, alt: 'Tanay Sai Yalamanchili, 2025 v 2026' },
            { src: `${IMG}/07-spin-club-harvey.jpg`, alt: 'Harvey Mehla, 2025 v 2026' },
        ],
        galleryAspect: '4/5',
        cta: { label: 'About Spin Club', href: '/spin-club' },
        body: paragraphs(
            'Rajasthan Royals Academy Melbourne’s Spin Club bowlers have taken 37% more wickets in the first eight weeks of the season than over the same eight weeks last year, from almost exactly the same number of overs.',
            'The figures come from the Academy’s improvement tracking, which compares each player’s Play Cricket record from 7 October to 29 November with the same weeks in 2025. The eight players who bowled spin in both seasons have gone from 52 wickets to 71, in 305 overs against 296 last year.',
            'They are taking a wicket every 26 balls, down from every 34, and each wicket now costs 17.4 runs, down from 23.3. Their economy rate has held at just over four runs an over.',
            'Seven of the eight now bowl in senior cricket, up from four. Their overs against adults are up 64%, from 115 to 189, and senior cricket now makes up 62% of their bowling, up from 39%. Their senior wickets have more than doubled, from 17 to 37.',
            'Rain cut into the season, with washouts on the players’ records rising from 14 matches to 23, so the group bowled as many overs as last year in fewer completed games.',
            '“The wickets are up, but what I’m proudest of is where they’re coming from,” Academy Head Coach Alex Lewis, who built the Spin Club, said. “Seven of the eight are now bowling in senior cricket, and they’re still taking wickets more often than they did last year.”',
            '“That’s why we track every player’s numbers. It tells us whether what we work on at training is showing up on match day. Every player is a year older, so we don’t take all the credit, but Callum Stow and Harkirat Bajwa have done a terrific job at Mickleham and Cranbourne North, and the players have earned every one of those wickets.”',
            'Gurshaan Singh Rahal has gone from three wickets to 11, and his runs per wicket have dropped from 33.7 to 8.1. Last season he played under-13s and under-14s only; this season he is also bowling for Wallan’s senior Club Grade side.',
            'Upraj Kaura has lifted his tally from 12 wickets to 20 after moving from Donnybrook to Coburg’s 2nd and 3rd XIs in sub-district cricket. More than three-quarters of his overs now come against adults, and his runs per wicket have fallen from 23.2 to 16.2.',
            'Tanish Billa is now bowling in Indigos’ A and B Grade sides, with 74% of his overs against adults, up from 31%. He has taken 13 wickets at 19.5, against 12 at 21.1 last year, and his economy rate is down from 4.46 to 4.09.',
            'Tanay Sai Yalamanchili bowled only in junior cricket last season. This season two-thirds of his 37 overs have come in senior C Grade, and his economy rate has improved from 4.38 to 3.38.',
            'Harvey Mehla has stepped up from under-12s to under-13s, under-14s and senior E Grade, where he took 2/14 from six overs, two of them maidens. Across the season he has conceded 2.53 runs an over, despite losing six of his 21 games to rain.',
            'Jedda Hubball bowled pace last season and is in his first year as a spinner, with Plenty Valley’s 4th XI and in under-17s and under-18s. His figures are left out of the comparison and set his starting point for next year.',
        ),
    },
    {
        slug: 'weekly-wrap-23-29-november',
        sites: ['rra-melbourne'],
        brand: 'Weekly Wrap',
        type: 'article',
        publishedAt: '2026-11-30',
        title: 'Ghotra’s 6/21 and Gandhi’s unbeaten 82 headline the Weekly Wrap',
        excerpt:
            'Jaskaran Ghotra took 6/21, Ranen Gandhi made 82 not out and Aadhya Patel hit 78 not out in a rain-hit week of club cricket for our program players.',
        heroImage: `${IMG}/weekly-wrap-23-29-nov-header.jpg`,
        heroAlt: 'Weekly Wrap, 23 to 29 November: our top performers in club cricket',
        gallery: [
            { src: `${IMG}/weekly-wrap-23-29-nov-top-knocks.jpg`, alt: 'Top knocks, 23 to 29 November' },
            { src: `${IMG}/weekly-wrap-23-29-nov-top-spells.jpg`, alt: 'Top spells, 23 to 29 November' },
        ],
        galleryAspect: '4/5',
        body: paragraphs(
            'Jaskaran Ghotra’s 6/21 and Ranen Gandhi’s unbeaten 82 led the way as players from our T20 Elite Program, Power Game Pre-Season and Performance Squads made the most of a rain-hit week of club cricket from 23 to 29 November.',
            'Ghotra ripped through Oakleigh with 6/21 from 7.3 overs as Moorabbin Saints’ Under-17s won by 60 runs. Shivang Kotnala backed him up with 3/2 from five overs in the same innings.',
            'Kotnala had already starred for Moorabbin’s Under-18s, hitting 51 not out off 23 balls, taking 1/16 and holding two catches in a six-wicket win.',
            'Gandhi steered Parkdale’s Under-17s to a 10-wicket win over Clayton District, finishing 82 not out off 59 balls.',
            'Aadhya Patel made 78 not out off 58 balls, with 14 fours, for West Point Titans’ Under-16 girls, and took two catches before the game was abandoned.',
            'Siddhant Goel followed last week’s unbeaten 86 with 68 off 84 balls in a First XI win by 47 runs, and Yamun Yadev hit 60 off 72 as Eastern Rebels’ Grade 4B side beat United Stars by 58 runs.',
            'Gurjaap Goraya made 50 not out for Cranbourne Meadows’ Under-14s in a 45-run win, and Anuki Dassanayake smashed 49 not out off 25 balls, with four sixes, as Glen Waverley’s Under-18s won by 21 runs.',
            'Sanveer Cheema batted through for 38 not out off 65 balls for Ivanhoe’s Under-13s, and Saisha Hans made 31 not out off 20 balls in Edinburgh’s 59-run win in girls’ Stage 2.',
        ),
    },
    {
        // RRA Melbourne only (Andy, 27 Nov 2026): Academy games outside the Power League are not on Power Cricket.
        // Quotes approved by Andy. Hero: still from Drive "Every 6 from 28th September" (banner behind).
        slug: 'rra-melbourne-xi-v-fitzroy-doncaster-showcase',
        sites: ['rra-melbourne'],
        brand: 'Match Preview',
        type: 'article',
        publishedAt: '2026-11-27',
        title: 'RRA Melbourne XI to take on Fitzroy Doncaster’s Dowling Shield side in T20 showcase',
        excerpt:
            'A Rajasthan Royals Academy Melbourne XI meets Fitzroy Doncaster’s Under-16 Dowling Shield team in a T20 showcase on Sunday 6 December, with Andy Edwards called up after back-to-back club hundreds.',
        heroImage: `${IMG}/rra-xi-v-fitzroy-hero.jpg`,
        heroAlt: 'A batter swings hard in front of the Power League and rramelbourne.com boundary banner',
        gallery: [
            { src: `${IMG}/rra-xi-v-fitzroy-final-xi.jpg`, alt: 'RRA Melbourne XI v Fitzroy Doncaster U16: the final XI' },
            { src: `${IMG}/rra-xi-v-fitzroy-bowler.jpg`, alt: 'A bowler runs in with the rramelbourne.com banner behind' },
            { src: `${IMG}/rra-xi-v-fitzroy-team.jpg`, alt: 'Academy players walk off in front of the rramelbourne.com and Whitewall banners' },
            { src: `${IMG}/rra-xi-v-fitzroy-banner.jpg`, alt: 'An Academy player in front of the Rajasthan Royals Academy banner' },
            { src: `${IMG}/rra-xi-v-fitzroy-tent.jpg`, alt: 'A fielder throws beside the Royals Academy tent' },
        ],
        body: paragraphs(
            'A Rajasthan Royals Academy Melbourne XI will take on Fitzroy Doncaster’s Under-16 Dowling Shield team in a T20 showcase match on Sunday 6 December.',
            'The game gives players from the Academy’s programs and Performance Squads the chance to test themselves against one of Victoria’s top under-16 sides, away from the Power League.',
            '“These are the types of games we want our players to have the opportunity to play in,” Academy Director Andy Crook said. “Showcase games like this let players from our programs across the year, and from our Performance Squads, show what they can do in a different environment, outside the Power League.”',
            '“Playing a Dowling Shield side over 20 overs is a real test, and exactly the kind of challenge we want for the group.”',
            'Captain-coach Jinang Shah leads the side, and Andy Edwards comes in on the back of consecutive club hundreds for Mill Park.',
            'Final XI: Andy Edwards, Aston Burns (wk), Ryan Setia, Leith Salwathura, Priyam Sharma, Veersumatt Singh Sidhu, Jake Frederiksen, Aarnav Porwal, Jake Keena, Cooper Lewin, Jinang Shah (c, captain-coach).',
            'Play starts at 9:30am on Sunday 6 December at Schramms Reserve, Ground 2.',
        ),
    },
    {
        // Also in Power Cricket's feed (tagged for both sites). Andy, 25 Nov 2026; image supplied by Andy.
        slug: 'sooryavanshi-204-off-53-record-night',
        sites: ['rra-melbourne'],
        brand: 'Power Cricket',
        type: 'article',
        publishedAt: '2026-11-25',
        title: 'Sooryavanshi, 15, smashes a 28-ball hundred and 204 off 53 in a record-breaking night',
        excerpt:
            'Rajasthan Royals teenager Vaibhav Sooryavanshi hit the fastest hundred and fastest double hundred in List A history, with a world-record 28 sixes, as India A beat the UAE in Doha.',
        heroImage: `${IMG}/sooryavanshi-204-hero.jpg`,
        heroAlt: 'Vaibhav Sooryavanshi: 204 off 53 balls',
        gallery: [
            { src: `${IMG}/sooryavanshi-204-cover.jpg`, alt: 'Vaibhav Sooryavanshi, 204 off 53 balls' },
            { src: `${IMG}/sooryavanshi-204-records.jpg`, alt: 'The records: 28-ball hundred, 52-ball double hundred, 28 sixes' },
        ],
        galleryAspect: '4/5',
        body: paragraphs(
            'Vaibhav Sooryavanshi has rewritten cricket’s record books. The 15-year-old Rajasthan Royals batter hit 204 off 53 balls for India A against the UAE at the Asia Cup Rising Stars in Doha overnight, making the fastest hundred and the fastest double hundred ever scored in List A cricket.',
            'He reached 50 in 16 balls and 100 in 28, one ball quicker than Jake Fraser-McGurk’s previous record of 29. He didn’t stop there, bringing up 200 from his 52nd ball.',
            'His 204 included 28 sixes, a world record for a List A innings, and seven fours. That is 196 runs in boundaries.',
            'The UAE had made 8/249. India A raced to 3/254 in just 14.2 overs to win by seven wickets. By the time Sooryavanshi was caught off Basil Hameed in the 13th over, the chase was all but done, and Rinku Singh finished 27 not out.',
            'The win puts India A into the semi-finals.',
            'It was power hitting at its most extreme: fearless, clean striking from the first ball to the last.',
        ),
    },
    {
        // Weekend Wrap, 20-22 Nov 2026: written by the Power Cricket journalist and tagged for both sites
        // there. Kept here too so it shows on our site straight away; our copy wins on the same slug.
        slug: 'weekend-wrap-20-22-november',
        sites: ['rra-melbourne'],
        brand: 'Weekend Wrap',
        type: 'article',
        publishedAt: '2026-11-23',
        title: 'Unbeaten eighties and a five-for headline a big weekend for our players',
        excerpt:
            'Siddhant Goel and Dhruva Bezawada carried their bats in Premier Under-18s, Jake Frederiksen took 5/45 for Diamond Creek’s 1st XI, and Sridhar Srivatsan made fifties on back-to-back days.',
        heroImage: `${IMG}/weekend-wrap-20-22-nov-header.jpg`,
        heroAlt: 'Weekend Wrap, 20 to 22 November: our top performers in club cricket',
        gallery: [
            { src: `${IMG}/weekend-wrap-20-22-nov-top-knocks.jpg`, alt: 'Top knocks, 20 to 22 November' },
            { src: `${IMG}/weekend-wrap-20-22-nov-top-spells.jpg`, alt: 'Top spells, 20 to 22 November' },
        ],
        galleryAspect: '4/5',
        body: paragraphs(
            'Two unbeaten eighties in Premier Under-18 cricket and a five-wicket haul in a 1st XI led the way as players from our T20 Elite Program, Power Game Pre-Season and Performance Squads lit up Melbourne club cricket from Friday 20 to Sunday 22 November.',
            'Siddhant Goel produced the innings of the weekend, carrying his bat for 86 not out off 107 balls for Richmond against Ringwood on Sunday. Dhruva Bezawada was just as composed, finishing 81 not out off 98 as Camberwell Magpies chased down their target against Melbourne University with six wickets to spare.',
            'Ranen Gandhi ground out 75 off 129 balls in school 1st XI cricket on Saturday, an innings built on patience that set up a 23-run win. Guransh Singh followed on Sunday with 58 off 67 for Point Cook Centrals’ Sunday XI in a 102-run victory.',
            'Sridhar Parthasarathy Srivatsan had the busiest weekend of anyone. He made 52 for Burnside Springs United’s 1st XI on Saturday, then backed it up with 50 not out and two catches as Werribee’s Sunday XI cruised home by seven wickets.',
            'There were runs in the women’s game too. Anuki Dassanayake struck 50 off 71 as Greenvale Kangaroos won by five wickets in Women’s Premier Seconds, while Sahasra Pulibandla smashed 37 not out off just 19 balls, with seven fours, for Carlton. Vrishti Mangrolia added 37 not out for South Morang Lions.',
            'Syed Shayan Ahmad hit 38 off 39 and took two catches for Northcote in Premier Under-18s, Girik Wadhwa raced to 34 not out off 20 balls in Under-13s, and Tanish Singh and Dheer Chaudhari both made 33.',
            'With the ball, Jake Frederiksen was the standout. His 5/45 from eight overs bowled Diamond Creek’s 1st XI to an 18-run win over Heidelberg on Saturday. Angad Singh Pantlya was miserly for Indigos on Sunday, taking 3/13 from six overs, including two maidens, as they won by five wickets.',
            'Behind the stumps and in the field, Vishar Bellur took two catches and completed a stumping for Western Lions in Under-13s.',
        ),
    },
    {
        // Also in Power Cricket's feed (tagged for both sites). Senior game only; the junior report follows
        // when Alex sends the junior scores. Scores: FrogBox match centre, match 7753804.
        slug: 'ghotra-85-south-east-melbourne-senior-win',
        sites: ['rra-melbourne'],
        brand: 'Power League',
        type: 'article',
        publishedAt: '2026-11-15',
        title: 'Ghotra’s unbeaten 85 powers South-East Melbourne to 73-run senior win',
        excerpt:
            'Jaskaran Ghotra hit 85 not out off 56 balls as South-East Melbourne posted 6/184 and beat North Melbourne by 73 runs in the Power League senior game at Montmorency Park.',
        heroImage: `${IMG}/power-league-15-nov-ghotra-delivery-wide.jpg`,
        heroAlt: 'Jaskaran Ghotra faces a delivery at Montmorency Park, with the Power League banner behind',
        gallery: [
            { src: `${IMG}/power-league-15-nov-senior-bowler.jpg`, alt: 'A South-East Melbourne bowler in his delivery stride' },
            { src: `${IMG}/power-league-15-nov-royals-flags.jpg`, alt: 'Players talk tactics beside the Royals Academy flags' },
            { src: `${IMG}/power-league-15-nov-chase-scoreboard.jpg`, alt: 'The scoreboard during North Melbourne’s chase of 185' },
            { src: `${IMG}/power-league-15-nov-senior-quick.jpg`, alt: 'A South-East Melbourne player between overs' },
        ],
        body: paragraphs(
            'Jaskaran Ghotra hit an unbeaten 85 off 56 balls as South-East Melbourne beat North Melbourne by 73 runs in the Power League senior game at Montmorency Park’s South Oval on Sunday 15 November.',
            'South-East Melbourne won the toss, batted and made 6/184 from their 20 overs. North Melbourne were 7/111 when their innings closed after 16 overs.',
            'Ghotra came in at No.4 and batted through to the end. He hit nine fours and three sixes, and cut loose in the final overs to take South-East Melbourne past 180.',
            'Gurbir Singh set the tone at the top of the order with 37 off 23 balls, including six fours and a six, while two wickets fell at the other end. Ojas Taneja trapped him lbw, but Gurjaap Goraya kept the pressure on with 33 off 16.',
            'North Melbourne’s bowlers had their moments. Levi Templeton took 1/7 from two overs, Sanchit Dhingra 1/8 from two and Mitchel Clark 1/11 from three.',
            'Captain Ikroop Dhanoa gave the chase a fast start, hitting six fours in his 32 off 23 balls before Ghotra had him caught. Soham Sagar struck two sixes in his 27 off 20, and North Melbourne were 2/64 after eight overs.',
            'South-East Melbourne’s bowlers then took control. North Melbourne lost four wickets for 26 runs to slide from 2/64 to 6/90. Arunjit Singh (2/24) and Abhiveer Behl (2/33) shared four wickets, and Zach van der Nest picked up 1/19.',
            'Mukund finished unbeaten on 20 off just six balls, but the result had long been settled.',
        ),
    },
    {
        // Also in Power Cricket's feed (tagged for both sites there), but kept here because our
        // wording differs: approved for posting by Andy on 13 Nov 2026, text as published on Power
        // Cricket except the last sentence, which pointed to Power Cricket's squads story. That
        // story is not on this site because its full junior squads name players under 18.
        // Our copy wins over the feed's (same slug).
        slug: 'alex-lewis-power-league-round-two',
        sites: ['rra-melbourne'],
        brand: 'Power League',
        type: 'article',
        publishedAt: '2026-11-13',
        title: '“This is what they’ve been training for”: Alex Lewis on Power League’s second weekend',
        excerpt:
            'Rajasthan Royals Academy Melbourne Director of Cricket Alex Lewis previews Sunday’s Power League double-header at Montmorency Park, and the talent set to light it up.',
        heroImage: `${IMG}/power-league-alex-lewis-team-talk.jpg`,
        heroAlt: 'Alex Lewis giving a team talk to Power League players',
        gallery: [
            { src: `${IMG}/power-league-alex-lewis-huddle.jpg`, alt: 'Alex Lewis with a Power League squad in a huddle' },
            { src: `${IMG}/power-league-keeper-warm-up.jpg`, alt: 'A wicketkeeper warming up at a Power League match, with partner banners on the boundary' },
        ],
        source: { name: 'Power Cricket', note: 'Power League is run by Power Cricket, proud partners of the Rajasthan Royals Academy.' },
        body: paragraphs(
            'Power League’s second set of fixtures arrives this Sunday, and Rajasthan Royals Academy Melbourne Director of Cricket Alex Lewis can’t wait to see what the players produce.',
            'North Melbourne and South-East Melbourne meet in a senior and a junior T20 at Montmorency Park on 15 November, with both games starting at 2:00pm. The seniors play on the South Oval and the juniors on the North Oval.',
            '“The first round showed us the standard is there,” Lewis said. “Now it’s about building on it. We’ve got some seriously talented cricketers across both squads, and Sunday is their chance to show it.”',
            'The format is built for that. Power League is fast, high-intensity T20 cricket, designed to reward the skills the modern game demands: clean striking, sharp running, smart bowling at the death and fielding that wins matches.',
            '“That’s what Power League is about,” he said. “We want players to back themselves, take the game on and play with freedom. When they do, it’s brilliant to watch.”',
            'The senior match brings together two captains leading from the front: Ikroop Dhanoa for North Melbourne and Harkirat Bajwa for South-East Melbourne. On the next oval, the junior game puts the next wave of Power League talent in the spotlight.',
            '“The juniors are a real highlight for me,” Lewis said. “To see young players stepping up in a proper match-day environment, with their families watching, is exactly why we do this.”',
            '“Both squads are ready to go,” he said. “It’s going to be a great afternoon of cricket.”',
            'Play gets underway at 2:00pm at Montmorency Park, Park Lane, off Para Road, Montmorency.',
        ),
        cta: { label: 'See Performance Squads', href: '/performance-squads' },
    },
    {
        // Written from copy already approved and live on /tours (india-tour-2026/itCopy.js,
        // itMedia.js captions, Andy 10 Nov 2026). No quotes, prices or players' names.
        slug: 'inside-our-first-tour-rajasthan-royals-high-performance-centre',
        sites: ['rra-melbourne'],
        brand: 'India Tour',
        type: 'article',
        publishedAt: '2026-11-14',
        title: 'Inside our first tour to the home of the Royals',
        excerpt:
            'A week of turf nets, centre-wicket practice and one-on-one coaching at the Rajasthan Royals High Performance Centre in Nagpur. Here is what our first touring group did.',
        heroImage: `${IMG}/india-tour-warm-up-hpc-wide.jpg`,
        heroAlt: 'Rajasthan Royals Academy Melbourne players warming up in front of the Rajasthan Royals High Performance Centre in Nagpur',
        gallery: [
            { src: `${IMG}/india-tour-faiz-fazal-one-on-one.jpg`, alt: 'Faiz Fazal working one-on-one with a Rajasthan Royals Academy Melbourne batter in the nets' },
            { src: `${IMG}/india-tour-sid-trivedi-bowling.jpg`, alt: 'Siddharth Trivedi watching a young Rajasthan Royals Academy Melbourne bowler in the nets' },
            { src: `${IMG}/india-tour-sid-lahiri-nets.jpg`, alt: 'Sid Lahiri running a net session on turf' },
            { src: `${IMG}/india-tour-centre-wicket.jpg`, alt: 'A Rajasthan Royals Academy Melbourne batter on strike during centre-wicket practice on turf' },
        ],
        body: paragraphs(
            'In September 2026, our first touring group spent a week training at the Rajasthan Royals High Performance Centre in Nagpur, the home training and high performance base of the Rajasthan Royals.',
            'Over seven nights at the centre, the group had six full coaching days and played a match on turf. Days were built around turf nets and centre-wicket sessions, against the pace and spin that India is famous for.',
            'The coaching came from inside the Royals. Faiz Fazal, Indian cricket legend and former Royals cricketer, worked one-on-one with batters on everything from the grip to a plan at the crease. Siddharth Trivedi, legendary Rajasthan Royals bowler, watched every ball in the bowling nets. Somi Bhinder, resident coach at the centre, ran sessions on the training ground, and Sid Lahiri, Head of International Player Development at the Rajasthan Royals, ran net sessions on turf.',
            'A professional set-up coaches more than batting, so the plan went beyond the nets: strength and conditioning, focus under match-day pressure, and hydration and recovery.',
            'Between sessions the players rested in the players’ lounge, the same room the Royals players use. There was time to see India too: members of the group went on a tiger safari.',
            'Our next tour runs for two weeks, from 27 March to 10 April 2027, during the IPL season. Register your interest and we will write to you with the price and what it includes. It costs nothing and commits you to nothing.',
        ),
        cta: { label: 'See the 2027 tour', href: '/tours' },
    },
];
