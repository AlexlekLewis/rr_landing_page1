// Photos and clips in the Spin Club strip (Andy asked for a mixed photo and video carousel, Nov 2026).
// Order: video, photo, video... so no two alike sit side by side. Each file is used once on the page.
// Videos keep their sound. Never name a player in a title, caption or alt text; coaches only.
// Sources (Drive): "Spin Bowling 1", Rane's High Performance Centre clips, archive A000736.
const DIR = '/assets/spin-club/strip';

const video = (file, title, caption) => ({ type: 'video', src: `${DIR}/${file}.mp4`, poster: `${DIR}/${file}.webp`, title, caption });
const photo = (file, title, caption, alt) => ({ type: 'photo', src: `${DIR}/${file}.webp`, title, caption, alt });

export const SPIN_MEDIA = [
    video('harkirat-wrist-position', 'Get the wrist right', 'Harkirat Bajwa works on wrist position, then the player bowls it.'),
    photo('grip-above-the-eyes', 'Ball above the eyes', 'At the Rajasthan Royals High Performance Centre in India.',
        'A spin bowler holding the ball above eye level at the start of the action'),
    video('spin-delivery-lane-6', 'Bowl it, feel it, fix it', 'One ball, then straight back to the action.'),
    photo('alex-lewis-team-talk', 'Know your plan', 'Alex Lewis, who built Spin Club, at a Power League match.',
        'Alex Lewis giving a team talk in the change rooms at a Power League match'),
    video('hpc-hoop-drill', 'Through the hoop', 'A flight drill at the High Performance Centre in India.'),
    photo('match-day-ball-in-hand', 'Ready for your over', 'Academy players on match day.',
        'An Academy player in a pink cap tossing the ball from hand to hand on match day'),
    video('harkirat-one-at-a-time', 'One bowler at a time', 'Harkirat watches the ball, then talks it through.'),
];
