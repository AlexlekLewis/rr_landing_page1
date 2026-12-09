// Google Ads conversion tracking (Google tag AW-18564032223, Academy account 439-447-3921).
// The tag itself loads in index.html. These helpers only send conversion events, and never
// block or break a page if the tag is missing (ad blockers, tests, slow networks).
// Andy approved tracking on 10 Dec 2026. Never send a name, email or phone here.

export const GOOGLE_ADS_TAG_ID = 'AW-18564032223';

// Conversion actions created in Google Ads (Goals > Conversions).
export const GOOGLE_ADS_CONVERSIONS = {
    hpcInfoNight: 'AW-18564032223/E9LsCPeY_MgdEN_NgpRF', // HPC27 Info Night sign-up
    hpcCampBooking: 'AW-18564032223/rL5yCIWmgMkdEN_NgpRF', // HPC27 Camp booking
};

// The event payload Google expects. Exported for tests.
export function conversionPayload(sendTo, { value, currency = 'AUD', transactionId } = {}) {
    const p = { send_to: sendTo };
    if (value !== undefined && value !== null && Number.isFinite(Number(value))) {
        p.value = Number(value);
        p.currency = currency;
    }
    if (transactionId) p.transaction_id = String(transactionId);
    return p;
}

export function trackGoogleAdsConversion(key, opts) {
    const sendTo = GOOGLE_ADS_CONVERSIONS[key];
    if (!sendTo) return false;
    try {
        if (typeof window === 'undefined' || typeof window.gtag !== 'function') return false;
        window.gtag('event', 'conversion', conversionPayload(sendTo, opts));
        return true;
    } catch {
        return false; // never blocks the page
    }
}
