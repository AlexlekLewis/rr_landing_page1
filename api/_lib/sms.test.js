import { describe, it, expect } from 'vitest';
import { sendSinch, sinchReady } from './sms.js';

describe('Sinch texts', () => {
    const env = { SINCH_SERVICE_PLAN_ID: 'plan1', SINCH_API_TOKEN: 'tok', SINCH_FROM: '+61400000000' };
    it('needs plan, token and sender', () => {
        expect(sinchReady(env)).toBe(true);
        expect(sinchReady({ ...env, SINCH_API_TOKEN: '' })).toBe(false);
    });
    it('posts one batch to the AU region with an international number', async () => {
        let call;
        await sendSinch('0412 345 678', 'Hi', { env, fetchImpl: async (url, init) => { call = { url, init }; return { ok: true, json: async () => ({}) }; } });
        expect(call.url).toBe('https://au.sms.api.sinch.com/xms/v1/plan1/batches');
        expect(call.init.headers.Authorization).toBe('Bearer tok');
        expect(JSON.parse(call.init.body)).toEqual({ from: '61400000000', to: ['61412345678'], body: 'Hi' });
    });
    it('says why when Sinch refuses', async () => {
        await expect(sendSinch('0412345678', 'Hi', { env, fetchImpl: async () => ({ ok: false, status: 401, text: async () => 'Unauthorized' }) })).rejects.toThrow('Sinch 401: Unauthorized');
    });
});
