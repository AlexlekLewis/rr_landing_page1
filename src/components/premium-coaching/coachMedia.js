// Each coach's own photo and video carousel on their page (/private-coaching-<coach>).
// Andy, 7 Dec 2026: "a very specific Alex Thornhill only video and photo carousel that shows
// him coaching ... make sure you don't see two of exactly the same thing right next to each
// other ... mix them up so it looks like there's a good mix of photos and videos."
//
// Same carousel as every other page (home-page/HomeMedia). Items:
//   { type: 'image', src, alt, caption, group }
//   { type: 'video', src, poster, alt, caption, group }
// `group` names a moment: two shots of the same moment share a group, and mixMedia() keeps
// them apart. Files live in public/assets/coaches/<coach>/.

const ALEX = '/assets/coaches/alex-thornhill';

// Videos spread evenly among the photos; then wherever two shots of the same moment sit side
// by side, swap one with another item OF THE SAME KIND (photo for photo, video for video) that
// fits there, so the photo/video mix stays even.
const clashes = (arr) => arr.reduce((n, m, i) => n + (i > 0 && m.group && m.group === arr[i - 1].group ? 1 : 0), 0);
export const mixMedia = (photos, videos) => {
    const out = [...photos];
    // gap = how many photos come before this video; never two videos in the same gap
    let prev = 0;
    videos.forEach((v, k) => {
        const gap = Math.min(photos.length, Math.max(Math.round(((k + 1) * photos.length) / (videos.length + 1)), prev + 1));
        prev = gap;
        out.splice(gap + k, 0, v);
    });
    for (let pass = 0; pass < out.length * out.length && clashes(out) > 0; pass += 1) {
        const i = out.findIndex((m, k) => k > 0 && m.group && m.group === out[k - 1].group);
        let best = null;
        for (let j = 0; j < out.length; j += 1) {
            if (j === i || out[j].type !== out[i].type) continue;
            const t = [...out]; [t[i], t[j]] = [t[j], t[i]];
            if (clashes(t) < clashes(out) && (!best || clashes(t) < clashes(best))) best = t;
        }
        if (!best) break;
        out.splice(0, out.length, ...best);
    }
    return out;
};

export const sameMomentSideBySide = (items) => items.some((m, i) => i > 0 && m.group && m.group === items[i - 1].group);

// From the Drive library (03_LIBRARY/People/Alex Thornhill (P0001); index RRA_Master_Index tab
// Alex_Thornhill). April 2026 holiday program at Bundoora, and the Elite Cricket Centre (Oct 2026).
// Andy, 8 Dec 2026: every player has photo consent. Children are still never named in captions. `group` = the same moment: 'lane6' is one session
// with the same batters in lane 6; 'demo' is one demonstration to the same group.
export const COACH_MEDIA_INTRO = { 'alex-thornhill': 'Alex at work: in the lanes at the Elite Cricket Centre, our April holiday program and the Power League.' };
const ALEX_PHOTOS = [
    { type: 'image', src: `${ALEX}/bat-talk-group.jpg`, alt: 'Alex Thornhill holding up a bat and talking a group of padded-up young batters through a point in the nets', caption: `Talking the group through it, bat in hand.`, group: 'talk' },
    { type: 'image', src: `${ALEX}/batting-demo.jpg`, alt: 'Alex Thornhill in a batting stance in lane 6, showing a shot to young batters', caption: `Showing the shot, not just describing it.`, group: 'lane6' },
    { type: 'image', src: `${ALEX}/with-sid-lahiri-ecc.jpg`, alt: 'Alex Thornhill with the Match Centre iPad, alongside Siddhartha Lahiri of the Rajasthan Royals, with two batters in a lane at the Elite Cricket Centre', caption: `With the Royals’ Siddhartha Lahiri at the Elite Cricket Centre, Match Centre iPad in hand.`, group: 'ecc' },
    { type: 'image', src: `${ALEX}/hall-briefing.jpg`, alt: 'Alex Thornhill briefing a large group of young cricketers, some with hands up, in the indoor centre', caption: `Questions first: briefing the whole group.`, group: 'hall' },
    { type: 'image', src: `${ALEX}/drive-demo.jpg`, alt: 'Alex Thornhill demonstrating the follow-through of a drive to a group of young batters in helmets', caption: `The follow-through of a drive, step by step.`, group: 'demo' },
    { type: 'image', src: `${ALEX}/power-league-bench.jpg`, alt: 'Alex Thornhill sitting with his Power League team on the bench, talking the game through', caption: `Managing his Power League team from the bench.`, group: 'pl-bench' },
    { type: 'image', src: `${ALEX}/power-league-watching.jpg`, alt: 'Alex Thornhill on the bench with his Power League players, watching the match closely', caption: `Reading the game with his players.`, group: 'pl-watch' },
    { type: 'image', src: `${ALEX}/power-league.jpg`, alt: 'Alex Thornhill smiling courtside at a Power League match, in a Royals Academy hoodie and pink cap', caption: `Game day at the Power League.`, group: 'pl' },
];
const ALEX_VIDEOS = [
    // Cut by the Video Studio session from Alex's own footage, with sound; approved by Andy (8 Dec 2026).
    { src: `${ALEX}/alex-thornhill-1.mp4`, poster: `${ALEX}/alex-thornhill-1.jpg`, title: 'Hands on', alt: 'Alex Thornhill one-to-one, hands-on, fixing a batter’s back leg and bat path', caption: `One-to-one: fixing the back leg and bat path.`, group: 'net1' },
    { src: `${ALEX}/bat-tracking.mp4`, poster: `${ALEX}/bat-tracking-poster.jpg`, title: 'Bat tracking', alt: 'Alex Thornhill reading bat-tracking data on a tablet, then talking it through with padded-up batters', caption: `Bat-tracking on the tablet, then straight to the batters.`, group: 'ecc-tablet' },
    { src: `${ALEX}/alex-thornhill-3.mp4`, poster: `${ALEX}/alex-thornhill-3.jpg`, title: 'Way more power', alt: 'Alex Thornhill giving a batter high-energy feedback and a glove bump', caption: `“Way more power, good work.”`, group: 'drill' },
    { src: `${ALEX}/alex-thornhill-crease.mp4`, poster: `${ALEX}/alex-thornhill-crease.jpg`, title: 'Use your whole crease', alt: 'Alex Thornhill in the nets at Cranbourne, showing a junior batter how to use the depth and width of the crease against spin', caption: `Playing spin: use your whole crease.`, group: 'crease' },
    { src: `${ALEX}/alex-thornhill-6.mp4`, poster: `${ALEX}/alex-thornhill-6.jpg`, title: 'Asking, not telling', alt: 'Alex Thornhill at the bowling machines, questioning a batter about the shot', caption: `At the bowling machines: asking, not telling.`, group: 'machine' },
    { src: `${ALEX}/alex-thornhill-4.mp4`, poster: `${ALEX}/alex-thornhill-4.jpg`, title: 'With Sid Lahiri', alt: 'Alex Thornhill with Siddhartha Lahiri of the Rajasthan Royals, talking technique, ending with a handshake', caption: `Talking technique with the Royals’ Siddhartha Lahiri.`, group: 'sid-2' },
    { src: `${ALEX}/alex-thornhill-2.mp4`, poster: `${ALEX}/alex-thornhill-2.jpg`, title: 'Smaller stride', alt: 'Alex Thornhill demonstrating to a group: smaller stride, full face, then roll it round', caption: `“Smaller stride, full face, and then we roll it round.”`, group: 'net1' },
    { src: `${ALEX}/alex-thornhill-7.mp4`, poster: `${ALEX}/alex-thornhill-7.jpg`, title: 'Back-foot punch', alt: 'Alex Thornhill demonstrating the back-foot punch', caption: `The back-foot punch, shown step by step.`, group: 'machine' },
];

export const COACH_MEDIA = {
    'alex-thornhill': mixMedia(ALEX_PHOTOS, ALEX_VIDEOS.map((v) => ({ ...v, type: 'video' }))),
};
// A short film on the coach's page, above the carousel (Andy, 8 Dec 2026).
export const COACH_FILM = {
    'alex-thornhill': { src: `${ALEX}/alex-thornhill-coaching-film.mp4`, poster: `${ALEX}/alex-thornhill-coaching-film.jpg`, title: 'Watch Alex coach', line: '30 seconds in the lane with Alex, in his own words.' },
    'jinang-shah': { src: '/assets/coaches/jinang-shah/jinang-shah-coaching-film.mp4', poster: '/assets/coaches/jinang-shah/jinang-shah-coaching-film.jpg', title: 'Watch Jinang coach', line: 'Jinang in the lanes with our Junior Royals and holiday programs, in his own words.' },
    'siddhartha-banerjee': { src: '/assets/coaches/siddhartha-banerjee/siddhartha-banerjee-coaching-film.mp4', poster: '/assets/coaches/siddhartha-banerjee/siddhartha-banerjee-coaching-film.jpg', title: 'Watch Sid coach', line: '30 seconds in the lane with Sid, in his own words.' },
};

export const coachMediaFor = (slug) => COACH_MEDIA[slug] || [];
