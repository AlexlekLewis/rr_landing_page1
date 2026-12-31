import { EARLY_BIRD_ENDS, BOOKINGS_CLOSE, DEPOSIT } from './hpcCamp2027';

// Wording for the Info Night "Don't want to wait?" box (src/components/india-tour-2026/ITBookNowCard.jsx).
// Before Early Bird ends it leads with the $499 deposit (Andy, 16 Dec 2026) (Early Bird only, see hpcHubCopy.js);
// after that a plain "book now"; once bookings close, nothing.
export const bookNowCopy = (now = new Date()) => {
    if (now >= new Date(BOOKINGS_CLOSE)) return null;
    if (now < new Date(EARLY_BIRD_ENDS)) {
        return {
            badge: 'Early Bird ends 31 December',
            body: `Secure your spot for as little as $${DEPOSIT.toLocaleString('en-AU')} today and lock in the Early Bird price. We email you a secure link for each later payment, due 22 January, 12 February and 5 March. Or pay in full now. The price is the same.`,
        };
    }
    return { badge: null, body: 'Book your place now and pay securely online in a few minutes.' };
};
