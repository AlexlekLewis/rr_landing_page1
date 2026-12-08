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
    videos.forEach((v, k) => {
        const at = Math.round(((k + 1) * photos.length) / (videos.length + 1)) + k;
        out.splice(at, 0, v);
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
// Photo consent is PENDING in the library (no records yet): no children named, and shots where
// players are side-on, from behind or in helmets are preferred. `group` = the same moment: 'lane6' is one session
// with the same batters in lane 6; 'demo' is one demonstration to the same group.
export const COACH_MEDIA_INTRO = { 'alex-thornhill': 'Alex at work: in the lanes at the Elite Cricket Centre, our April holiday program and the Power League.' };
const ALEX_PHOTOS = [
    { type: 'image', src: `${ALEX}/bat-talk-group.jpg`, alt: 'Alex Thornhill holding up a bat and talking a group of padded-up young batters through a point in the nets', caption: `Talking the group through it, bat in hand.`, group: 'talk' },
    { type: 'image', src: `${ALEX}/batting-demo.jpg`, alt: 'Alex Thornhill in a batting stance in lane 6, showing a shot to young batters', caption: `Showing the shot, not just describing it.`, group: 'lane6' },
    { type: 'image', src: `${ALEX}/with-sid-lahiri-ecc.jpg`, alt: 'Alex Thornhill with the Match Centre iPad, alongside Siddhartha Lahiri of the Rajasthan Royals, with two batters in a lane at the Elite Cricket Centre', caption: `With the Royals’ Siddhartha Lahiri at the Elite Cricket Centre, Match Centre iPad in hand.`, group: 'ecc' },
    { type: 'image', src: `${ALEX}/hall-briefing.jpg`, alt: 'Alex Thornhill briefing a large group of young cricketers, some with hands up, in the indoor centre', caption: `Questions first: briefing the whole group.`, group: 'hall' },
    { type: 'image', src: `${ALEX}/drive-demo.jpg`, alt: 'Alex Thornhill demonstrating the follow-through of a drive to a group of young batters in helmets', caption: `The follow-through of a drive, step by step.`, group: 'demo' },
    { type: 'image', src: `${ALEX}/lane-briefing.jpg`, alt: 'Alex Thornhill with a bat, briefing a line of batters in a lane, with an assistant coach beside him', caption: `Setting up the next drill.`, group: 'lane-line' },
    { type: 'image', src: `${ALEX}/power-league-bench.jpg`, alt: 'Alex Thornhill sitting with his Power League team on the bench, talking the game through', caption: `Managing his Power League team from the bench.`, group: 'pl-bench' },
    { type: 'image', src: `${ALEX}/power-league-watching.jpg`, alt: 'Alex Thornhill on the bench with his Power League players, watching the match closely', caption: `Reading the game with his players.`, group: 'pl-watch' },
    { type: 'image', src: `${ALEX}/power-league.jpg`, alt: 'Alex Thornhill smiling courtside at a Power League match, in a Royals Academy hoodie and pink cap', caption: `Game day at the Power League.`, group: 'pl' },
    { type: 'image', src: `${ALEX}/lane-pointing.jpg`, alt: 'Alex Thornhill pointing with his bat while explaining to two helmeted batters in lane 6', caption: `One point at a time.`, group: 'lane6' },
];
// All real footage (from the library's tagged clips under 10 MB).
const ALEX_VIDEOS = [
    { src: `${ALEX}/bat-tracking.mp4`, poster: `${ALEX}/bat-tracking-poster.jpg`, title: 'Bat tracking', alt: 'Alex Thornhill reading bat-tracking data on a tablet, then talking it through with padded-up batters', caption: `Bat-tracking on the tablet, then straight to the batters.`, group: 'ecc-tablet' },
    { src: `${ALEX}/with-sid-lahiri.mp4`, poster: `${ALEX}/with-sid-lahiri-poster.jpg`, title: 'With Sid Lahiri', alt: 'Alex Thornhill with a tablet beside Siddhartha Lahiri of the Rajasthan Royals while batters face up in the lanes at the Elite Cricket Centre', caption: `In the lanes with the Royals’ Siddhartha Lahiri.`, group: 'ecc' },
    { src: `${ALEX}/shot-demo.mp4`, poster: `${ALEX}/shot-demo-poster.jpg`, title: 'Showing the shot', alt: 'Alex Thornhill demonstrating a shot with a bat to young batters in helmets in net 6', caption: `Showing the shot before the batters try it.`, group: 'shot-apr10' },
    { src: `${ALEX}/net-six.mp4`, poster: `${ALEX}/net-six-poster.jpg`, title: 'Net 6', alt: 'Alex Thornhill coaching four batters in net 6', caption: `Coaching four batters in net 6.`, group: 'lane6' },
];

export const COACH_MEDIA = {
    'alex-thornhill': mixMedia(ALEX_PHOTOS, ALEX_VIDEOS.map((v) => ({ ...v, type: 'video' }))),
};
export const coachMediaFor = (slug) => COACH_MEDIA[slug] || [];
