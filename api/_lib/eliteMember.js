/* global process */
// ============================================================
// Elite Program 2027 MEMBER EARLY BIRD (Andy, 9 Dec 2026): $2,599 until midnight 31 Dec 2026
// for current and previous Royals Academy participants, through the members' link only:
//   https://rramelbourne.com/elite-royals?member=royals-k7p4q
// The code lives here, on the server, so it is not in the public page's code. To change it
// (e.g. if the link spreads beyond members), set ELITE_MEMBER_CODES in Vercel to a
// comma-separated list; that replaces the default. The coaching team also checks the
// Royals program each member names at sign-up.
// ============================================================
const DEFAULT_CODES = ['royals-k7p4q'];

export const memberCodes = () => (process.env.ELITE_MEMBER_CODES || '')
    .split(',').map((c) => c.trim().toLowerCase()).filter(Boolean)
    .concat(process.env.ELITE_MEMBER_CODES ? [] : DEFAULT_CODES);

export const isMemberCode = (code) => typeof code === 'string' && code.trim() !== '' && memberCodes().includes(code.trim().toLowerCase());
