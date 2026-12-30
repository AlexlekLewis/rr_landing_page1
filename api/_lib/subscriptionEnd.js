// When to end a subscription that takes a fixed number of monthly payments: exactly when the
// last payment's month finishes. Never earlier. Stripe always prorates a period that a future
// cancel_at cuts short (proration_behavior: 'none' can't stop it), so ending the day after the
// last payment would charge about one day of it instead of the full amount.
//
// Counted as Stripe counts it: same UTC day and time each month, or the last day of a shorter one.
export const monthsAfter = (unix, n) => {
    const a = new Date(unix * 1000);
    const lastDay = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + n + 1, 0)).getUTCDate();
    return Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + n, Math.min(a.getUTCDate(), lastDay), a.getUTCHours(), a.getUTCMinutes(), a.getUTCSeconds()) / 1000;
};

// sub.trial_end is the first later payment; metadata.payments is how many there are.
export const endOfLastPeriod = (sub) => monthsAfter(sub.trial_end, Number(sub.metadata.payments));
