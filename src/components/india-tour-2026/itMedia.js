// ---------------------------------------------------------------------------
// /tours — the page's videos and September 2026 photos, in one place.
//
// ADDING SEPTEMBER 2026 PHOTOS (no code needed)
//   Drop the files into src/assets/india-tour-2026/september-2026/.
//   - jpg, jpeg, png or webp. Keep each under ~500 KB (about 1000–1400 px on the
//     long side) so the page stays fast on phones.
//   - mp4 or webm clips work too; they show with a play button.
//   - Files show in filename order, so number them: 06-..., 07-...
//     The first file is the first slide in the carousel.
//   - Optional: add a caption and description in CAPTIONS below, keyed by the
//     filename. Without one, a general description is used and no caption shown.
//     Captions never name a person unless we are sure who it is.
//   They appear in a swipeable carousel, so there is no limit on how many you add.
//   - Never add a repeat. Check new photos first:
//       python3 scripts/check-photo-duplicates.py new1.jpg new2.jpg
//     It compares what the pictures look like, so a resized or re-sent copy is
//     still caught. Skip anything it marks DUPLICATE.
//
// ADDING A VIDEO TO THE VIDEO CAROUSEL
//   1. Upload it (Supabase storage like the home page video, or /public/tours/).
//      Portrait 9:16 suits the player best. MP4 (H.264), ideally under ~30 MB.
//   2. Optionally add a poster image (the still shown before play) next to it.
//   3. Add an entry to VIDEOS. They show in a swipeable carousel, in list order.
//      A YouTube or Vimeo link works too: use `embed` instead of `src`.
//
//   { src: '/tours/nagpur-day-1.mp4', poster: '/tours/nagpur-day-1.jpg',
//     title: 'Day one in Nagpur', caption: 'Warm-up on the main ground.' }
//   { embed: 'https://www.youtube.com/embed/VIDEO_ID', title: 'Tour highlights' }
//
// With VIDEOS empty the video section is hidden.
// ---------------------------------------------------------------------------

// Sid Lahiri's intro video was removed (Andy, 10 Nov 2026).
export const VIDEOS = [
    {
        src: '/tours/romi-kunwar-front-shoulder.mp4',
        poster: '/tours/romi-kunwar-front-shoulder.jpg',
        title: 'The front shoulder',
        caption: 'Romi Bhinder and Kunwar working on his front shoulder.',
    },
    {
        src: '/tours/kunwar.mp4',
        poster: '/tours/kunwar.jpg',
        title: 'In the nets',
        caption: 'Kunwar batting in the nets.',
    },
    {
        src: '/tours/faiz-wet-ball-drill.mp4',
        poster: '/tours/faiz-wet-ball-drill.jpg',
        title: 'The wet-ball drill',
        caption: 'Faiz Fazal explains the wet-ball drill, then the batters put it into practice.',
    },
    {
        src: '/tours/jake-fredericksen-to-joshua-richardson.mp4',
        poster: '/tours/jake-fredericksen-to-joshua-richardson.jpg',
        title: 'Jake Fredericksen to Joshua Richardson',
        caption: 'Jake Fredericksen bowls to Joshua Richardson in the nets.',
    },
    {
        src: '/tours/nets-1.mp4',
        poster: '/tours/nets-1.jpg',
        title: 'From behind the stumps',
        caption: 'A net session, filmed from behind the stumps.',
    },
    {
        src: '/tours/sid-downswing.mp4',
        poster: '/tours/sid-downswing.jpg',
        title: 'The downswing',
        caption: 'Sid talks the group through the downswing.',
    },
    {
        src: '/tours/somi-with-player.mp4',
        poster: '/tours/somi-with-player.jpg',
        title: 'One-on-one with Somi',
        caption: 'Somi Bhinder, resident coach, talks a player through his technique.',
    },
];

const DEFAULT_ALT =
    'Rajasthan Royals Academy Melbourne players at the Rajasthan Royals High Performance Centre in ' +
    'Nagpur, September 2026';

// Optional caption + description per file, keyed by filename.
const CAPTIONS = {
    '01-warmup-main-ground.webp': {
        alt: 'Rajasthan Royals Academy Melbourne players warming up on the main ground at the Rajasthan Royals High Performance Centre, beside a banner welcoming the academy',
        caption: 'Warm-up on the main ground.',
    },
    '02-player-in-nets.webp': {
        alt: 'A Rajasthan Royals Academy Melbourne player waiting to bat in the nets at the centre',
        caption: 'One of our players in the nets.',
    },
    '03-coach-one-on-one.webp': {
        alt: 'Faiz Fazal, Indian cricket legend and former Royals cricketer, working one-on-one with Khilesh Mamtani on a batting point in the nets',
        caption: 'Faiz Fazal working one-on-one with Khilesh Mamtani.',
    },
    '04-coach-on-ground.webp': {
        alt: 'Somi Bhinder, resident coach at the Rajasthan Royals High Performance Centre, giving instructions on the training ground',
        caption: 'Somi Bhinder, resident coach at the centre, running the session.',
    },
    '05-players-lounge.webp': {
        alt: 'Rajasthan Royals Academy Melbourne players resting between sessions in the Royals change room at the centre',
        caption: 'Between sessions in the Royals change room, the same room the Royals players use.',
    },
    '06-coach-and-batter-in-nets.webp': {
        alt: 'Indian cricket legend and former Royals cricketer Faiz Fazal talking a padded-up batter through the next drill in the nets',
        caption: 'Talking it through with Faiz Fazal, Indian cricket legend and former Royals cricketer.',
    },
    '07-bowler-in-nets.webp': {
        alt: 'A Rajasthan Royals Academy Melbourne player bowling in the nets at the centre',
        caption: 'Bowling in the nets at the centre.',
    },
    '08-coach-hands-on-batting-drill.webp': {
        alt: 'A Royals coach guiding a player\u2019s hands on the bat during a batting drill in the nets',
        caption: 'Hands-on coaching: a Royals coach shapes the swing.',
    },
    '09-player-batting-drill.webp': {
        alt: 'A Rajasthan Royals Academy Melbourne player in his stance during a batting drill in the nets',
        caption: 'Putting it into practice in a batting drill.',
    },
    '10-bowling-coach-with-bowler.webp': {
        alt: 'Siddharth Trivedi, legendary Rajasthan Royals bowler, watching closely as a young Rajasthan Royals Academy Melbourne bowler walks back to his mark in the nets',
        caption: 'Every ball watched: one-on-one with Siddharth Trivedi, legendary Rajasthan Royals bowler.',
    },
    '11-coach-group-batting-drill.webp': {
        alt: 'A Royals coach explaining a batting drill to three Rajasthan Royals Academy Melbourne players holding training bats in the nets',
        caption: 'Small groups, so every player gets the coach\u2019s attention.',
    },
    '12-coach-explains-grip.webp': {
        alt: 'Faiz Fazal, Indian cricket legend and former Royals cricketer, explaining the grip to a young Rajasthan Royals Academy Melbourne batter in the nets',
        caption: 'Getting the basics right: Faiz Fazal on the grip.',
    },
    '13-warm-up-in-front-of-hpc.webp': {
        alt: 'Rajasthan Royals Academy Melbourne players warming up in a line on the main ground in front of the Rajasthan Royals High Performance Centre building',
        caption: 'Warming up in front of the Rajasthan Royals High Performance Centre.',
    },
    '14-centre-wicket-practice.webp': {
        alt: 'A Rajasthan Royals Academy Melbourne batter on strike during centre-wicket practice on a turf pitch at the centre',
        caption: 'Centre-wicket practice on turf, in a game-like setting.',
    },
    '15-coach-watches-batting-drill.webp': {
        alt: 'A Royals coach watching a Rajasthan Royals Academy Melbourne player work through a batting footwork drill in the nets',
        caption: 'A Royals coach watching every movement in a footwork drill.',
    },
    '16-coach-and-batter-in-nets.webp': {
        alt: 'Rajasthan Royals Academy Melbourne player Joshua Richardson side by side with Faiz Fazal, Indian cricket legend and former Royals cricketer, during a batting drill in the nets',
        caption: 'Joshua Richardson side by side with Faiz Fazal in the nets.',
    },
    // Coaches named here were identified by Andy (10 Nov 2026), including photos 03, 04, 06, 10, 12 and 16.
    // Players: every player in the program ticks a box agreeing to be named, so a
    // player Andy identifies can be named in a caption (Andy, 10 Nov 2026). Only name someone the
    // Academy has identified; never guess from a face.
    '17-sid-trivedi-sets-up-drill.webp': {
        alt: 'Siddharth (Sid) Trivedi, legendary Rajasthan Royals bowler, pointing across the nets as he sets up a drill, under the Rajasthan Royals High Performance Centre banner',
        caption: 'Sid Trivedi setting up the next drill.',
    },
    '18-faiz-fazal-with-batter.webp': {
        alt: 'Faiz Fazal, Indian cricket legend and former Royals cricketer, talking a padded-up batter through his plan on the ground',
        caption: 'Faiz Fazal talking a batter through his plan.',
    },
    '19-sid-lahiri-with-batter-in-nets.webp': {
        alt: 'Siddhartha Lahiri, Head of International Player Development at the Rajasthan Royals, with a padded-up batter in the nets',
        caption: 'Sid Lahiri with a batter before his net session.',
    },
    '20-sid-lahiri-runs-net-session.webp': {
        alt: 'Siddhartha Lahiri running a net session for Rajasthan Royals Academy Melbourne batters on a turf pitch',
        caption: 'Sid Lahiri running a net session on turf.',
    },
};

// Every file in the folder, picked up at build time.
const files = import.meta.glob(
    '../../assets/india-tour-2026/september-2026/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP,mp4,webm,MP4}',
    { eager: true, import: 'default' },
);

export const SEPT_2026_MEDIA = Object.keys(files)
    .sort()
    .map((path) => {
        const name = path.split('/').pop();
        const meta = CAPTIONS[name] || {};
        return {
            type: /\.(mp4|webm)$/i.test(name) ? 'video' : 'image',
            src: files[path],
            alt: meta.alt || DEFAULT_ALT,
            caption: meta.caption || '',
        };
    });

// ---------------------------------------------------------------------------
// EVERYTHING IS ON SITE: one photo per tile, from src/assets/india-tour-2026/on-site/,
// matched by the number at the start of the filename (1-8, same order as
// copy.home.onSite). Prepare each with scripts/prepare-on-site-photo.py (crops to
// 800x1000, 4:5). A tile with no photo shows its icon.
const onSiteFiles = import.meta.glob(
    '../../assets/india-tour-2026/on-site/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
    { eager: true, import: 'default' },
);
export const ON_SITE_PHOTOS = Object.keys(onSiteFiles).reduce((acc, path) => {
    const n = parseInt(path.split('/').pop(), 10);
    if (n >= 1 && n <= 8) acc[n - 1] = onSiteFiles[path];
    return acc;
}, {});

// ---------------------------------------------------------------------------
// THE ROYALS EXPERIENCE: the 20-slide HPC camp carousel (Andy, 2 Dec 2026), shown
// straight under the hero. Rendered at 1080x1350 from brand/templates/hpc-camp
// (carousel.html + carousel.json). v2 (2 Dec 2026): the Visual Design agent's HI-RES set from Drive
// (2160x2700), saved as NN.webp (1080 wide) and NN-720.webp.
// The words are in the picture, so each slide's alt text repeats them.
// Slide 9 and 19 copy was corrected for the site (no video analysis or development
// plan claim; the tiger safari is an optional day tour).
const slideFiles = import.meta.glob('../../assets/india-tour-2026/hpc-carousel/*.webp', {
    eager: true,
    import: 'default',
});
const SLIDE_ALT = [
    'Vaibhav Sooryavanshi batting at the Rajasthan Royals High Performance Centre. Where IPL stars train: Rajasthan Royals High Performance Centre Camp, Nagpur, India, 27 March to 10 April 2027.',
    'The Royals museum. Steeped in history. Trophies, shirts and memorabilia from the Royals\u2019 greatest players.',
    'The centre. Stay where the Royals stay. Stay on site, inside the Rajasthan Royals High Performance Centre.',
    'Turf nets. Test yourself in Indian conditions. Extended net sessions against the pace and spin India is famous for.',
    'Holistic. Immerse yourself. A high performance camp where you can lose yourself in your development and improvement as a cricketer.',
    'Strength and conditioning. Built for performance. A fully equipped high performance gym, the way the Royals prepare for the IPL.',
    'Nets. Train like the Royals. The facilities, routines and standards of a professional cricketer, every day.',
    'Royals coaches. Learn from Royals coaches. Coached by the staff who work with the Royals\u2019 own players.',
    'Feedback. Individual feedback. Coaches who watch every ball and tell you exactly what to work on next.',
    'Technical coaching. Expert coaching. Learn the detail of the game from experienced Royals coaches.',
    'Centre wicket. Scenario based training. Structured centre-wicket sessions in a match environment.',
    'Match play. Compete in the middle. Put your game to the test where aspiring Royals players trial for the franchise.',
    'Recovery. Elite preparation. Physio-led recovery and injury management, so you stay on the park and keep improving.',
    'Mental skills. Train the mental game. Focus, resilience and handling pressure in competitive moments.',
    'The Royals Cafe. Fuel like a professional. Eat, rest and recover where the Royals do.',
    'Halla Bol!. The Royals environment. For your time at the centre, the Royals environment is your environment.',
    'The facility. The Royals\u2019 home base. Turf wickets, nets and on-site accommodation in one place.',
    'In the nets. The resident coaching team. Daily sessions run by the Royals\u2019 resident coaching team.',
    'Explore India. Time to see India too, with optional day tours like a tiger safari.',
    'Where IPL stars train. Rajasthan Royals High Performance Centre Camp, Nagpur, India, 27 March to 10 April 2027. Register now.',
];
export const HPC_SLIDES = SLIDE_ALT.map((alt, i) => {
    const n = String(i + 1).padStart(2, '0');
    const key = (suffix) => `../../assets/india-tour-2026/hpc-carousel/${n}${suffix}.webp`;
    return { src: slideFiles[key('')], small: slideFiles[key('-720')], alt };
}).filter((s) => s.src);
