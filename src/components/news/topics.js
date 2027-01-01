// The groups on /news (Andy, 2 Jan 2027: almost every post gets "a news article style version" on
// our website, including Coach's Corner). A story's `brand` decides its group, so a new story files
// itself. /news?show=coachs-corner opens the page on that group: the link to share from a post.
export const COACHS_CORNER = 'Coach’s Corner';

export const TOPICS = [
    { id: 'coachs-corner', label: COACHS_CORNER, brands: [COACHS_CORNER] },
    { id: 'players', label: 'Our players', brands: ['Royals Spotlight', 'Weekly Wrap', 'Weekend Wrap', 'Player Story'] },
    { id: 'matches', label: 'Matches', brands: ['Match Preview', 'Match Report', 'Power League'] },
    { id: 'academy', label: 'Academy news', brands: null }, // everything else
];

/** The group a story belongs to. */
export const topicOf = (story) => (TOPICS.find((t) => t.brands?.includes(story.brand)) || TOPICS.find((t) => !t.brands)).id;

/** Stories in a group; an unknown or empty group means every story. */
export const inTopic = (stories, id) => (TOPICS.some((t) => t.id === id) ? stories.filter((s) => topicOf(s) === id) : stories);

/** The groups that have at least one story, so the page never offers an empty one. */
export const liveTopics = (stories) => TOPICS.filter((t) => inTopic(stories, t.id).length > 0);

export const isCoachsCorner = (story) => story.brand === COACHS_CORNER;

/** Coach's Corner gets its own shelf on /news once there are two pieces. */
export const hasShelf = (stories) => stories.filter(isCoachsCorner).length >= 2;
