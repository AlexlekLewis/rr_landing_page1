import { describe, it, expect, afterEach, vi } from 'vitest';
import { conversionPayload, trackGoogleAdsConversion, GOOGLE_ADS_CONVERSIONS, GOOGLE_ADS_TAG_ID } from './googleAds';

describe('Google Ads conversions', () => {
    afterEach(() => { delete (globalThis as any).window; });

    it('every conversion belongs to our Google tag', () => {
        for (const v of Object.values(GOOGLE_ADS_CONVERSIONS)) expect(v.startsWith(`${GOOGLE_ADS_TAG_ID}/`)).toBe(true);
    });

    it('sends value, AUD and the transaction id for a booking', () => {
        expect(conversionPayload('AW-1/x', { value: 1000, transactionId: 'cs_123' }))
            .toEqual({ send_to: 'AW-1/x', value: 1000, currency: 'AUD', transaction_id: 'cs_123' });
    });

    it('sends no value for a sign-up', () => {
        expect(conversionPayload('AW-1/x', { transactionId: 'abc' })).toEqual({ send_to: 'AW-1/x', transaction_id: 'abc' });
    });

    it('calls gtag when it is there, and never throws when it is not', () => {
        expect(trackGoogleAdsConversion('hpcInfoNight')).toBe(false);
        const gtag = vi.fn();
        (globalThis as any).window = { gtag };
        expect(trackGoogleAdsConversion('hpcCampBooking', { value: 6489, transactionId: 's1' })).toBe(true);
        expect(gtag).toHaveBeenCalledWith('event', 'conversion', { send_to: GOOGLE_ADS_CONVERSIONS.hpcCampBooking, value: 6489, currency: 'AUD', transaction_id: 's1' });
        expect(trackGoogleAdsConversion('nope' as any)).toBe(false);
    });
});
