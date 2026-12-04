import { EARLY_BIRD_ENDS, BOOKINGS_CLOSE, DEPOSIT } from './hpcCamp2027';

// Wording for the Info Night "Don't want to wait?" box (src/components/india-tour-2026/ITBookNowCard.jsx).
// Before Early Bird ends it mentions the $1,000 deposit option (Early Bird only, see hpcHubCopy.js);
// after that a plain "book now"; once bookings close, nothing.
export const bookNowCopy = (now = new Date()) => {
    if (now >= new Date(BOOKINGS_CLOSE)) return null;
    if (now < new Date(EARLY_BIRD_ENDS)) {
        return {
            badge: 'Early Bird ends 31 December',
            body: `Book your place now. Pay in full, or secure your place with a $${DEPOSIT.toLocaleString('en-AU')} deposit and pay the rest in three instalments.`,
        };
    }
    return { badge: null, body: 'Book your place now and pay securely online in a few minutes.' };
};
