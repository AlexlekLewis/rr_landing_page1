// ============================================================
// Vercel Serverless Function — Stripe Webhook
// POST /api/stripe-webhook
// ============================================================
// Captures the full Stripe checkout + payment record into Supabase
// on every paid order. Resilient to a failed pre-checkout cart insert:
// if no order_id metadata is set, the webhook will INSERT a fresh row
// in the appropriate table (training vs IPL) by inspecting line items.
//
// Required environment variables in Vercel:
//   STRIPE_SECRET_KEY         = sk_live_...
//   STRIPE_WEBHOOK_SECRET     = whsec_...
//   VITE_SUPABASE_URL         = https://xxx.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY = eyJ...
//   RESEND_API_KEY            = re_...   (optional, enables auto emails)
//   ZAPIER_SHOP_WEBHOOK_URL   = ...      (optional)
//   META_CAPI_ACCESS_TOKEN    = ...      (optional, Meta Conversions API Purchase)
//   META_TEST_EVENT_CODE      = TEST...  (optional, Meta Test Events only)
// ============================================================

import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { sendOrderConfirmation } from './_lib/orderEmail.js';
import { unpackApplication, buildPaidRow } from './_lib/pgpCheckout.js';
import { sendPgpConfirmation } from './_lib/pgpEmail.js';
import { isJrT3Session, classifyJrT3, completeJrT3Registration } from './_lib/jrTerm3.js';
import { sendMetaPurchase } from './_lib/metaCapi.js';
import { purchaseThankYou } from './_lib/thankYou.js';
import { handlePrivateCoachingPaid } from './_lib/privateCoachingPayment.js';
import { isHpcSession, handleHpcCampPaid, isHpcInvoice, recordHpcInvoice } from './_lib/hpcCamp.js';
import { isEliteSession, handleElitePaid, isEliteInvoice, recordEliteInvoice } from './_lib/eliteProgram.js';
import {
  SPIN_CLUB_SUBSCRIPTION_PLINK, SPIN_CLUB_PROGRAM, isSpinClubSession, recordSpinClubCheckout,
  isSpinClubInvoice, recordSpinClubInvoice, recordSpinClubSubscriptionChange,
} from './_lib/spinClubSubscription.js';

// Stripe signature verification requires the *raw* request body. Vercel's
// default body parser returns a parsed object, which would always fail
// constructEvent. Disable it for this route.
export const config = {
  api: { bodyParser: false },
};

let _stripe = null;
const getStripe = () => {
  if (_stripe) return _stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
  _stripe = new Stripe(key);
  return _stripe;
};

const SUPABASE_URL_FALLBACK = 'https://pudldzgmluwoocwxtzhw.supabase.co';

let _supabase = null;
const getSupabase = () => {
  if (_supabase) return _supabase;
  const url = process.env.SUPABASE_URL
           || process.env.VITE_SUPABASE_URL
           || process.env.NEXT_PUBLIC_SUPABASE_URL
           || SUPABASE_URL_FALLBACK;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set in Vercel env vars');
  _supabase = createClient(url, key);
  return _supabase;
};

const readRawBody = async (req) => {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
};

const IPL_PRICE_ID = 'price_1TRJe7Io52UEA50yZ4i5OPwH';

// Academy Shop product Stripe Price IDs. Sessions that don't include any of
// these (or aren't stamped with metadata.source = 'academy-shop') are program
// registrations and must NOT be persisted to shop_orders_* tables.
const SHOP_PRICE_IDS = new Set([
  'price_1TRJe7Io52UEA50yZ4i5OPwH', // ipl-replica-shirt
  'price_1TRJinIo52UEA50yaIwEA8Ni', // training-shirt
  'price_1TRJqhIo52UEA50ycGPuIieZ', // training-shorts
  'price_1TRJt4Io52UEA50ydwZmfUKh', // training-pants
  'price_1TRNozIo52UEA50yEkWYWKAq', // pink-cap
  'price_1TRNwaIo52UEA50yIChLyg1J', // fleece-jacket
]);

const isShopSession = (session, lineItems) => {
  if (session?.metadata?.source === 'academy-shop') return true;
  return lineItems.some(i => SHOP_PRICE_IDS.has(i.price_id));
};

// ============================================================
// Program Registration routing — sessions that aren't shop orders
// but ARE recognised programs land in program_registrations.
// Keep PROGRAM_PRICE_IDS in sync with api/sync-programs-from-stripe.js.
// ============================================================
const PROGRAM_PRICE_IDS = {
  'price_1TIOdNIo52UEA50yjRoWwDVt': { program: 'junior_royals', program_variant: 'ages_7_9_bundoora',     program_label: 'Junior Royals — Ages 7-9, Bundoora (Cutting Edge Cricket)' },
  'price_1TIOerIo52UEA50ynRv5Mvwg': { program: 'junior_royals', program_variant: 'ages_10_12_bundoora',   program_label: 'Junior Royals — Ages 10-12, Bundoora (Cutting Edge Cricket)' },
  'price_1TIOguIo52UEA50y5DGrBbsP': { program: 'junior_royals', program_variant: 'ages_13_15_bundoora',   program_label: 'Junior Royals — Ages 13-15, Bundoora (Cutting Edge Cricket)' },
  'price_1TMFh5Io52UEA50yrjh0rz92': { program: 'junior_royals', program_variant: 'term_2_hallam',         program_label: 'Junior Royals — 2026 Term 2, Hallam (Cricket Connect)' },
  'price_1THybpIo52UEA50yl5fCU1t8': { program: 'junior_royals', program_variant: 'training_shirt_addon', program_label: 'Junior Royals — Training Shirt (Participant ONLY)' },
  'price_1TELBmIo52UEA50yebT4senm': { program: 'female_kickstart', program_variant: 'girls_kickstart',    program_label: 'Female Cricket — Girls Kickstart Program' },
  'price_1T7OxzIo52UEA50y2f9UvDSr': { program: 'elite',            program_variant: 'deposit_3_monthly', program_label: 'Elite Program — $2,995 Payment Plan (Deposit + 3 Monthly)' },
};

// Static Payment Link id → program. The most reliable classifier for a fixed
// Payment Link: `session.payment_link` is present on every session from that
// link, independent of line-item descriptions. The holiday link bundles a
// training shirt (price not in PROGRAM_PRICE_IDS) and the camp's description
// wasn't matching, so holiday sessions fell through to "unknown_session_kind"
// and were IGNORED — payment succeeded in Stripe but nothing recorded (the
// July + Sept holiday payment gap). Add other static links here as needed.
const PAYMENT_LINK_PROGRAMS = {
  'plink_1U5Kd0Io52UEA50y3hqasgbv': { program: 'holiday', program_variant: null, program_label: 'Junior Royals Holiday Program — Sept/Oct 2026' },
  // $10 entry fee for "Junior Royals are coming to Lower Plenty", Sun 25 Oct 2026
  // (Alex, 16 Oct 2026). Mapped by link on purpose: its product name, "Junior
  // Royals Carnival Day Entry Fee", would otherwise classify as a Junior Royals
  // term payment by description. Paid rows back-fill onto
  // lower_plenty_junior_royals_day_registrations (see LOWER_PLENTY_JR_DAY_TABLE).
  // Junior Royals Term 4 (Alex's links, 19 Oct 2026). Mapped by link as well as by
  // product name (classifyJrT4), so a renamed product can't misfile a payment.
  'plink_1US8PnIo52UEA50y1mEdWz1P': { program: 'junior_royals', program_variant: 'term_4_upfront', program_label: 'Junior Royals Term 4 — upfront ($349, 8 weeks)' },
  'plink_1US8NNIo52UEA50y5UuUuuyo': { program: 'junior_royals', program_variant: 'term_4_weekly', program_label: 'Junior Royals Term 4 — weekly ($44.95 a week)' },
  // Same weekly price, NO training shirt: only for families who said on the form the player
  // already has one (mandatory shirt rule, 9 Nov 2026; the link above now locks the shirt at 1).
  'plink_1Ua0GJIo52UEA50yubADf8P8': { program: 'junior_royals', program_variant: 'term_4_weekly', program_label: 'Junior Royals — weekly ($44.95 a week), has own shirt' },
  'plink_1UR3QNIo52UEA50yq6GKVkSy': { program: 'lower_plenty_jr_day', program_variant: null, program_label: 'Junior Royals are coming to Lower Plenty — $10 entry fee, Sun 25 Oct 2026' },
  // Spin Club weekly subscription, $60 a week incl. GST (Alex, 27 Nov 2026). The
  // checkout lands here AND in spin_club_subscriptions; later weeks are invoice
  // events, handled before the checkout-only gate in the handler below.
  [SPIN_CLUB_SUBSCRIPTION_PLINK]: SPIN_CLUB_PROGRAM,
};

// Registration table for the Lower Plenty morning. The form sends the row id as
// client_reference_id; the webhook marks that row paid.
const LOWER_PLENTY_JR_DAY_TABLE = 'lower_plenty_junior_royals_day_registrations';

const isUuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

// Registration tables a holiday Stripe payment can back-fill onto. A payment is
// joined to exactly one row by client_reference_id (the row UUID the form sends
// to Stripe Checkout). This same list also RECOVERS a holiday payment whose
// Payment Link / product description didn't classify — see recoverHolidayByReference.
const HOLIDAY_TABLES = [
  'junior_royals_july_holidays_registrations',
  'holiday_clinic_registrations',
  'junior_royals_sept_holidays_registrations',
];

// Link-independent holiday classifier. Holiday Payment Links get re-created every
// time the price changes (early-bird → full), so neither the plink id in
// PAYMENT_LINK_PROGRAMS nor the product description can be relied on to classify
// them — and an unclassified session was being dropped as "unknown_session_kind",
// silently discarding the payment (the gap from 7 Sep 2026, ~15 paid families
// never recorded). The one signal the form ALWAYS sets is client_reference_id =
// the registration row UUID. If that UUID is the primary key of a real holiday
// row, this IS a holiday payment, whatever link it arrived through. Returns a
// holiday programClass (so the normal program_registrations + back-fill path
// runs), or null when it's genuinely not a holiday session.
const recoverHolidayByReference = async (supabase, session, lineItems = []) => {
  const refId = session?.client_reference_id || null;
  if (!isUuid(refId)) return null;
  for (const table of HOLIDAY_TABLES) {
    const { data, error } = await supabase.from(table).select('id').eq('id', refId).limit(1);
    if (error) {
      console.warn(`holiday-recovery lookup failed for ${table}:`, error.message);
      continue;
    }
    if (data && data.length) {
      const label = lineItems.find(i => i?.description)?.description || 'Junior Royals Holiday Program';
      console.log(`unknown session recovered as holiday via client_reference_id (id=${refId}, table=${table}, session=${session.id})`);
      return { program: 'holiday', program_variant: null, program_label: label };
    }
  }
  return null;
};

const classifyByDescription = (description = '') => {
  const d = description.toLowerCase();
  if (!d) return null;
  // Internal/test products — explicitly skip so they don't pollute counts.
  if (d.includes('test product')) return null;
  // Elite check runs first — Elite product descriptions also contain
  // "Royals Academy", which would otherwise fall through to junior_royals.
  if (
    d.includes('elite program') || d.includes('royals elite') ||
    d.includes('elite training programme') || d.includes('elite training program') ||
    d.includes('elite academy') || d.includes('t20 elite') ||
    d.includes('tailored payment plan') || d.includes('ambassador program') ||
    d.includes('$2995 payment plan') || d.includes('deposit + 3 monthly') ||
    d.includes('deposit + monthly')
  )
    return { program: 'elite', program_variant: null, program_label: description };
  // Any holiday-named product (…Holiday Program / Camp / Clinic / School Holidays)
  // routes here so the payment back-fills onto the form-submitted registration row.
  // Keep this broad — the client_reference_id UUID is what actually links the
  // payment to exactly one row, so a false positive here just no-ops.
  if (d.includes('holiday'))
    return { program: 'holiday', program_variant: null, program_label: description };
  if (d.includes('girls kickstart') || d.includes('female cricket') || d.includes('girls program'))
    return { program: 'female_kickstart', program_variant: null, program_label: description };
  if (d.includes('junior royals') || d.includes('cutting edge') || d.includes('cricket connect') || d.includes('royals academy'))
    return { program: 'junior_royals', program_variant: null, program_label: description };
  return null;
};

// Junior Royals Term 4 (paid from 19 Oct 2026): Alex's two Payment Links, whose
// products are "Rajasthan Royals Academy Term 4 Junior Royals - One-Off Payment"
// ($349) and "… - Weekly Payment" ($44.95 a week). The page sends the
// jr_term4_waitlist row id as client_reference_id; the back-fill below marks it paid.
export const JR_TERM4_TABLE = 'jr_term4_waitlist';
export const classifyJrT4 = (lineItems) => {
  const desc = (lineItems || [])
    .map((i) => String(i.description || i.name || ''))
    .find((d) => /term 4/i.test(d) && /junior royals/i.test(d));
  if (!desc) return null;
  return {
    program: 'junior_royals',
    program_variant: /weekly/i.test(desc) ? 'term_4_weekly' : 'term_4_upfront',
    program_label: desc,
  };
};

const classifyAsProgram = (session, lineItems) => {
  if (session?.metadata?.source === 'academy-shop') return null;
  // Fixed Payment Link → program. Checked first: reliable even when line items
  // don't classify by description (which is why holiday sessions were ignored).
  if (session?.payment_link && PAYMENT_LINK_PROGRAMS[session.payment_link]) {
    return PAYMENT_LINK_PROGRAMS[session.payment_link];
  }
  if (lineItems.some(i => SHOP_PRICE_IDS.has(i.price_id))) return null;
  if (session?.metadata?.source === 'program' && session?.metadata?.program) {
    return {
      program: session.metadata.program,
      program_variant: session.metadata.program_variant || null,
      program_label: session.metadata.program_label || null,
    };
  }
  // Junior Royals Term 4 — before Term 3, so the shared words can't misfile it.
  const jrT4 = classifyJrT4(lineItems);
  if (jrT4) return jrT4;
  // Junior Royals Term 3 — must run BEFORE the price allowlist: the T3 Payment
  // Links reuse the Term 2 Hallam price ID, so the allowlist would file these
  // sessions as term_2_hallam (which is what happened 16–21 Jul 2026).
  if (isJrT3Session(session, lineItems)) return classifyJrT3(lineItems);
  for (const item of lineItems) {
    const match = PROGRAM_PRICE_IDS[item.price_id];
    if (match) return match;
  }
  for (const item of lineItems) {
    const match = classifyByDescription(item.description);
    if (match) return match;
  }
  return null;
};

const inferFulfillmentMethod = (shippingLabel) => {
  const l = (shippingLabel || '').toLowerCase();
  if (l.includes('pickup')) return 'pickup';
  if (l.includes('express')) return 'express';
  return 'standard';
};

const partitionLineItems = (lineItems) => {
  const ipl = [], training = [];
  for (const i of lineItems) {
    if (i.price_id === IPL_PRICE_ID) ipl.push(i);
    else training.push(i);
  }
  return { ipl, training };
};

const sumCents = (items) =>
  items.reduce((s, i) => s + (i.unit_price || 0) * (i.quantity || 0), 0);

// Upsert by stripe_session_id. If a draft row exists (linked via metadata.order_id
// from the cart pre-insert), we update it. Otherwise, we insert a new row.
const upsertOrder = async (table, payload, draftId) => {
  const supabase = getSupabase();
  if (draftId) {
    // Exclude 'items' from update — preserve original cart items which contain size info
    const { items: _items, subtotal: _sub, total: _tot, ...updatePayload } = payload;
    const { data, error } = await supabase
      .from(table)
      .update(updatePayload)
      .eq('id', draftId)
      .select('id');
    if (error) console.error(`${table} update by id failed:`, error);
    if (data && data.length) return data[0];
  }
  const { data, error } = await supabase
    .from(table)
    .upsert(payload, { onConflict: 'stripe_session_id' })
    .select('id');
  if (error) {
    console.error(`${table} upsert failed:`, error);
    return null;
  }
  return data?.[0] || null;
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const sig = req.headers['stripe-signature'];
  let event;
  let stripe;

  try {
    stripe = getStripe();
    const rawBody = await readRawBody(req);
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature failed:', err.message);
    return res.status(400).json({ error: err.message });
  }

  // ── Subscription weeks, pauses and cancellations ──
  // A subscription's checkout is only its first week. Every later week is an
  // invoice event and a pause/cancel is a subscription event. Only Spin Club
  // records these so far; anything else is acknowledged and ignored as before.
  if (event.type === 'invoice.paid' || event.type === 'invoice.payment_failed') {
    try {
      const supabase = getSupabase();
      const invoice = event.data.object;
      // HPC Camp 2027: later payments (50% balance or instalments).
      if (isHpcInvoice(invoice)) {
        const out = await recordHpcInvoice(supabase, invoice, event.type);
        return res.status(200).json({ received: true, kind: 'hpc_camp_invoice', ...out });
      }
      // Elite Program 2027: monthly instalments after the deposit.
      if (isEliteInvoice(invoice)) {
        const out = await recordEliteInvoice(supabase, invoice, event.type);
        return res.status(200).json({ received: true, kind: 'elite_program_invoice', ...out });
      }
      if (!(await isSpinClubInvoice(supabase, invoice))) {
        return res.status(200).json({ received: true, ignored: `${event.type}_not_spin_club` });
      }
      await recordSpinClubInvoice(supabase, invoice, event.type);
      return res.status(200).json({ received: true, kind: 'spin_club_invoice', status: event.type });
    } catch (err) {
      console.error('Spin Club invoice record failed:', err.message);
      return res.status(500).json({ error: 'spin club invoice record failed' });
    }
  }
  if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
    try {
      const out = await recordSpinClubSubscriptionChange(getSupabase(), event.data.object, event.type);
      return res.status(200).json({ received: true, kind: 'spin_club_subscription', ...out });
    } catch (err) {
      console.error('Spin Club subscription update failed:', err.message);
      return res.status(500).json({ error: 'spin club subscription update failed' });
    }
  }

  if (event.type !== 'checkout.session.completed') {
    return res.status(200).json({ received: true, ignored: event.type });
  }

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(event.data.object.id, {
      expand: ['line_items', 'line_items.data.price', 'payment_intent', 'payment_intent.latest_charge'],
    });
  } catch (err) {
    console.error('Session expansion failed:', err.message);
    return res.status(500).json({ error: 'Session expansion failed' });
  }

  // Meta Conversions API Purchase. Started here so it runs alongside the
  // Supabase/Sheets filing, never in front of it; sendMetaPurchase never throws
  // and times out in 3s. Awaited only after fileSession has answered Stripe, so
  // Vercel doesn't freeze the function before the request goes out.
  const metaPurchase = sendMetaPurchase(session, { contentName: metaContentName(session) });
  // Thank-you email (Andy, 30 Dec 2026: after every purchase). Sent once Stripe has its answer,
  // only when the payment was filed, and never for payments that send their own email.
  const outcome = { statusCode: null, payload: null };
  const watched = {
    status(code) { outcome.statusCode = code; res.status(code); return watched; },
    json(body) { outcome.payload = body; return res.json(body); },
  };
  try {
    return await fileSession(watched, session, stripe);
  } finally {
    await Promise.all([metaPurchase, thankBuyer(session, outcome)]);
  }
}

const thankBuyer = async (session, outcome) => {
  try {
    const items = (session.line_items?.data || []).map((i) => ({ description: i.description, price_id: i.price?.id }));
    let program = classifyAsProgram(session, items);
    // Filed as a program some other way (holiday recovery): use what the filing step decided.
    if (!program && outcome.payload?.program) program = { program: outcome.payload.program };
    await purchaseThankYou(getSupabase(), session, program, outcome);
  } catch (e) {
    console.error('thank-you step failed (payment is recorded):', e.message);
  }
};

// What the payment was for, as Meta's content_name: the program label when the
// session classifies as a program, else its source tag or first line item.
const metaContentName = (session) => {
  try {
    const items = (session.line_items?.data || []).map((i) => ({ description: i.description, price_id: i.price?.id }));
    return classifyAsProgram(session, items)?.program_label
      || session.metadata?.program_label
      || session.metadata?.source
      || items[0]?.description
      || null;
  } catch {
    return null;
  }
};

// Files one paid Checkout Session (everything after signature check and expansion).
async function fileSession(res, session, stripe) {
  // ── HPC Camp 2027 (server checkout, api/hpc-camp-book.js) ──
  // Booking paid; an instalment subscription is set to end after its last payment.
  if (isHpcSession(session)) {
    try {
      const out = await handleHpcCampPaid(getSupabase(), stripe, session);
      return res.status(200).json({ received: true, hpcCamp: out });
    } catch (err) {
      console.error('HPC camp webhook failed:', err.message);
      return res.status(500).json({ error: 'hpc camp update failed' });
    }
  }

  // ── Elite Program 2027 (server checkout, api/elite-program-book.js) ──
  // Booking paid; an instalment subscription is set to end after its last payment.
  if (isEliteSession(session)) {
    try {
      const out = await handleElitePaid(getSupabase(), stripe, session);
      return res.status(200).json({ received: true, eliteProgram: out });
    } catch (err) {
      console.error('Elite Program webhook failed:', err.message);
      return res.status(500).json({ error: 'elite program update failed' });
    }
  }

  // ── Royals Private Coaching (server checkout, api/private-coaching-checkout.js) ──
  // Booking paid → row paid + held hours booked; partner shirt paid → stamped. Handled
  // here first so these sessions never fall into the program/holiday classification below.
  if (String(session.metadata?.source || '').startsWith('premium-private-coaching')) {
    try {
      const out = await handlePrivateCoachingPaid(getSupabase(), session);
      return res.status(200).json({ received: true, privateCoaching: out });
    } catch (err) {
      console.error('Private coaching webhook failed:', err.message);
      return res.status(500).json({ error: 'private coaching update failed' });
    }
  }

  const customerName    = session.customer_details?.name || '';
  const customerEmail   = session.customer_details?.email || '';
  const customerPhone   = session.customer_details?.phone || '';
  const shippingAddress = session.shipping_details?.address || null;
  const shippingLabel   = session.shipping_cost?.shipping_rate_details?.display_name || '';
  const fulfillmentMethod = inferFulfillmentMethod(shippingLabel);

  const lineItems = (session.line_items?.data || []).map(i => ({
    name: i.description,
    product_name: i.description,
    quantity: i.quantity,
    unit_price: i.price?.unit_amount,
    price_id: i.price?.id,
    total: i.amount_total,
  }));

  const charge = session.payment_intent?.latest_charge;
  const card = charge?.payment_method_details?.card;

  // ── Power Game (create-on-payment) ─────────────────────────────────────────
  // No power_game_applications row is written until payment is confirmed. The
  // funnel packs the FULL application into the Stripe session metadata; here we
  // CREATE the paid row (idempotent on stripe_session_id) and send the one
  // confirmation email. A legacy pre-created row (linked by client_reference_id /
  // metadata.application_id) is still flipped to paid for back-compat. Only a real
  // PG session is claimed — shop/program/holiday sessions (whose UUIDs don't match
  // and which carry no packed payload) fall through to the routing below.
  {
    const supabase = getSupabase();
    const isUuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
    const paidAt = charge?.created ? new Date(charge.created * 1000).toISOString() : new Date().toISOString();
    const pgCols = 'id, email, player_name, venue, session_day, session_time, age_group, amount_paid_cents, stripe_session_id';
    const application = unpackApplication(session.metadata);

    const finalisePg = async (row) => {
      if (row) {
        await supabase.from('power_game_payment_confirmations').upsert({
          stripe_session_id: session.id,
          application_id:     row.id,
          amount_cents:       session.amount_total ?? null,
          currency:           session.currency || 'aud',
          payment_status:     session.payment_status || 'paid',
          player_name:        session.metadata?.player_name || customerName || null,
        }, { onConflict: 'stripe_session_id' });
        try {
          if (row.email) await sendPgpConfirmation({
            to: row.email, playerName: row.player_name, centreName: row.venue,
            sessionDay: row.session_day, sessionTime: row.session_time, ageGroup: row.age_group,
            amountCents: session.amount_total ?? row.amount_paid_cents ?? null,
            ref: String(session.id).slice(-8).toUpperCase(),
          });
        } catch (e) { console.warn('PGP confirmation email failed (non-blocking):', e.message); }
      }
    };

    if (application) {
      // New flow — a packed payload only ever exists for Power Game → definitively PG.
      const row = buildPaidRow(application, session);
      row.paid_at = paidAt;
      const { data, error } = await supabase
        .from('power_game_applications')
        .upsert(row, { onConflict: 'stripe_session_id', ignoreDuplicates: true })
        .select(pgCols);
      if (error) console.error('power_game create-on-payment failed:', error.message);
      else if (data && data.length) await finalisePg(data[0]); // [] = another path already created it
      console.log(`power_game create-on-payment (session=${session.id})`);
      return res.status(200).json({ received: true, ownEmail: true, routed_to: 'power_game_applications', id: data?.[0]?.id || null });
    }

    // Legacy flow — only a MATCHED update counts as PG (a bare UUID may belong to
    // holiday/another table, which must keep falling through to its own routing).
    const pgId = session.client_reference_id || session.metadata?.application_id || null;
    if (isUuid(pgId)) {
      const { data: pgRows, error: pgErr } = await supabase
        .from('power_game_applications')
        .update({
          payment_status:    'completed',
          status:            'paid',
          amount_paid_cents: session.amount_total ?? null,
          paid_at:           paidAt,
          stripe_session_id: session.id,
        })
        .eq('id', pgId)
        .neq('payment_status', 'completed')
        .select(pgCols);
      if (pgErr) {
        console.error('power_game_applications reconcile failed:', pgErr.message);
      } else if (pgRows && pgRows.length) {
        await finalisePg(pgRows[0]);
        console.log(`power_game payment reconciled (id=${pgId}, session=${session.id})`);
        return res.status(200).json({ received: true, ownEmail: true, routed_to: 'power_game_applications', id: pgId });
      }
    }
  }

  // ── Performance Squad kit ──────────────────────────────────────────────────
  // Selected players order training kit from the welcome page at PARTICIPANT
  // prices (api/_lib/uniformPricing.js). Those orders live in their own table,
  // NOT shop_orders_training — that one is for retail Academy Shop orders. The
  // pending row was written by api/performance-squad-kit-checkout; flip it to paid.
  // Claimed here so it never falls through to the shop/program routing below.
  // ── Performance Squad — Joining Fee + weekly Squad Fee + kit, one checkout ──
  // Created by api/performance-squad-checkout (subscription mode). Mark the
  // player's confirmation paid and, if kit was in the basket, the kit order paid.
  if (session.metadata?.source === 'performance-squad-join') {
    const registrationId = session.metadata?.registration_id || session.client_reference_id;
    const kitOrderId = session.metadata?.kit_order_id || null;
    if (!registrationId) {
      return res.status(200).json({ received: true, ignored: 'join_session_without_registration_id' });
    }
    try {
      const supabase = getSupabase();
      const now = new Date().toISOString();
      const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id || null;
      const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id || null;
      const { error: regErr } = await supabase
        .from('performance_squads_registrations')
        .update({
          status:                 'paid',
          paid_at:                now,
          amount_paid_cents:      session.amount_total ?? null,
          stripe_session_id:      session.id,
          stripe_customer_id:     customerId,
          stripe_subscription_id: subscriptionId,
          has_own_kit:            session.metadata?.has_own_kit === 'yes',
        })
        .eq('id', registrationId);
      if (regErr) throw regErr;
      if (kitOrderId) {
        const { error: kitErr } = await supabase
          .from('performance_squad_kit_orders')
          .update({
            status:            'paid',
            paid_at:           now,
            updated_at:        now,
            stripe_session_id: session.id,
            email:             customerEmail || undefined,
            mobile:            customerPhone || undefined,
          })
          .eq('id', kitOrderId);
        if (kitErr) throw kitErr;
      }
    } catch (e) {
      console.error('performance-squad-join update failed:', e.message);
      return res.status(500).json({ error: 'performance squad join update failed' });
    }
    return res.status(200).json({ received: true, kind: 'performance_squad_join' });
  }

  if (session.metadata?.source === 'performance-squad-kit') {
    const kitOrderId = session.metadata?.kit_order_id || session.client_reference_id;
    if (!kitOrderId) {
      return res.status(200).json({ received: true, ignored: 'kit_session_without_order_id' });
    }
    try {
      const supabase = getSupabase();
      await supabase
        .from('performance_squad_kit_orders')
        .update({
          status:                'paid',
          paid_at:               new Date().toISOString(),
          updated_at:            new Date().toISOString(),
          stripe_session_id:     session.id,
          stripe_payment_intent: session.payment_intent?.id || null,
          shipping_address:      shippingAddress || session.customer_details?.address || null,
          shipping_cents:        session.shipping_cost?.amount_total ?? 0,
          total_cents:           session.amount_total ?? null,
          email:                 customerEmail || undefined,
          mobile:                customerPhone || undefined,
        })
        .eq('id', kitOrderId);
    } catch (e) {
      console.error('performance_squad_kit_orders update failed:', e.message);
      return res.status(500).json({ error: 'kit order update failed' });
    }
    return res.status(200).json({ received: true, kind: 'performance_squad_kit' });
  }

  // Route between shop orders and program registrations. The two systems are
  // isolated — a session lands in exactly one of: shop_orders_*, program_registrations,
  // or is ignored entirely.
  if (!isShopSession(session, lineItems)) {
    let programClass = classifyAsProgram(session, lineItems);
    // Link-independent holiday recovery. When classification fails, a session
    // whose client_reference_id is the primary key of a real holiday
    // registration row IS a holiday payment (whatever Payment Link or product
    // name it came through) — recover it here rather than dropping it as
    // "unknown_session_kind". See recoverHolidayByReference.
    if (!programClass) {
      programClass = await recoverHolidayByReference(getSupabase(), session, lineItems);
    }
    if (!programClass) {
      return res.status(200).json({ received: true, ignored: 'unknown_session_kind' });
    }

    const programPayload = {
      program:                  programClass.program,
      program_variant:          programClass.program_variant,
      program_label:            programClass.program_label,
      customer_name:            customerName,
      customer_email:           customerEmail,
      customer_phone:           customerPhone,
      shipping_address:         shippingAddress || session.customer_details?.address || null,
      items:                    lineItems,
      amount_subtotal_cents:    session.amount_subtotal ?? null,
      amount_shipping_cents:    session.shipping_cost?.amount_total ?? 0,
      amount_tax_cents:         session.total_details?.amount_tax ?? 0,
      amount_total_cents:       session.amount_total ?? null,
      currency:                 session.currency || 'aud',
      payment_status:           'completed',
      stripe_session_id:        session.id,
      stripe_payment_intent_id: session.payment_intent?.id || null,
      stripe_charge_id:         charge?.id || null,
      card_brand:               card?.brand || null,
      card_last4:               card?.last4 || null,
      card_country:             card?.country || null,
      card_funding:             card?.funding || null,
      receipt_url:              charge?.receipt_url || null,
      paid_at:                  charge?.created ? new Date(charge.created * 1000).toISOString() : new Date().toISOString(),
      stripe_metadata:          session.metadata || null,
    };

    const supabase = getSupabase();
    const { error: progErr } = await supabase
      .from('program_registrations')
      .upsert(programPayload, { onConflict: 'stripe_session_id' });
    if (progErr) {
      console.error('program_registrations upsert failed:', progErr);
      return res.status(500).json({ error: progErr.message });
    }

    // Spin Club: the held spot, with the player's name and centre from the
    // link's custom fields. Blocking on purpose — both writes are idempotent,
    // so a retry from Stripe is safe and better than a spot with no player.
    if (isSpinClubSession(session)) {
      try {
        await recordSpinClubCheckout(supabase, session);
      } catch (e) {
        console.error('Spin Club checkout record failed:', e.message);
        return res.status(500).json({ error: 'spin club checkout record failed' });
      }
    }

    // Junior Royals Term 3 — flip the matching jr_term3_* row to completed.
    // The static Payment Links never send the parent back to
    // /junior-royals/success, so the success page's localStorage flow can't be
    // relied on; this webhook is the authoritative completion path
    // (client_reference_id first, else newest pending row by payer email).
    if (programClass.program === 'junior_royals' && programClass.program_variant === 'term_3') {
      try {
        const jr = await completeJrT3Registration(supabase, session, lineItems, 'stripe-webhook');
        console.log(`jr_term3 completion via ${jr.method}${jr.table ? ` → ${jr.table}/${jr.id}` : ''} (session=${session.id})`);
      } catch (e) {
        console.warn('jr_term3 completion failed (non-blocking):', e.message);
      }
    }

    // Lower Plenty morning ($10 entry fee): mark the registration row paid.
    // Non-blocking, like the Term 3 completion above: the payment is already
    // recorded in program_registrations, and the sheet sync also matches it by
    // email, so a failure here must never make Stripe retry the whole event.
    if (programClass.program === 'lower_plenty_jr_day') {
      const refId = session.client_reference_id || null;
      if (isUuid(refId)) {
        try {
          const { data, error } = await supabase
            .from(LOWER_PLENTY_JR_DAY_TABLE)
            .update({
              paid:              true,
              paid_at:           charge?.created ? new Date(charge.created * 1000).toISOString() : new Date().toISOString(),
              amount_paid_cents: session.amount_total ?? null,
              stripe_session_id: session.id,
              receipt_url:       charge?.receipt_url || null,
            })
            .eq('id', refId)
            .select('id');
          if (error) console.warn('lower plenty back-fill failed (non-blocking):', error.message);
          else if (!data?.length) console.warn('lower plenty back-fill: no row for client_reference_id', { refId, session_id: session.id });
          else console.log(`lower plenty payment back-filled (id=${refId}, session=${session.id})`);
        } catch (e) {
          console.warn('lower plenty back-fill threw (non-blocking):', e.message);
        }
      } else {
        console.warn('lower plenty session missing client_reference_id — matched by email in the sheet instead', { session_id: session.id });
      }
    }

    // Junior Royals Term 4: mark the booking row paid (non-blocking, like the
    // Lower Plenty back-fill above). For the weekly plan this is the first
    // payment; later weekly invoices are not checkout sessions and live in Stripe.
    if (programClass.program === 'junior_royals' && String(programClass.program_variant || '').startsWith('term_4')) {
      const refId = session.client_reference_id || null;
      if (isUuid(refId)) {
        try {
          const { data, error } = await supabase
            .from(JR_TERM4_TABLE)
            .update({
              paid:              true,
              paid_at:           charge?.created ? new Date(charge.created * 1000).toISOString() : new Date().toISOString(),
              amount_paid_cents: session.amount_total ?? null,
              stripe_session_id: session.id,
            })
            .eq('id', refId)
            .select('id');
          if (error) console.warn('jr term 4 back-fill failed (non-blocking):', error.message);
          else if (!data?.length) console.warn('jr term 4 back-fill: no row for client_reference_id', { refId, session_id: session.id });
          else console.log(`jr term 4 payment back-filled (id=${refId}, ${programClass.program_variant}, session=${session.id})`);
        } catch (e) {
          console.warn('jr term 4 back-fill threw (non-blocking):', e.message);
        }
      } else {
        console.warn('jr term 4 session missing client_reference_id — paid straight from the link, match by email', { session_id: session.id });
      }
    }

    // -----------------------------------------------------------
    // Holiday-program ALSO writes back to the form-submitted row so
    // a single holiday_clinic_* row reflects the full lifecycle
    // (form submit → Stripe paid). Source-of-truth join is the
    // client_reference_id passed to Stripe Checkout, which carries
    // the UUID of the registration row.
    // Tables linked this way must expose payment_status, stripe_session_id,
    // stripe_payment_intent_id, amount_paid_cents, paid_at, receipt_url.
    // -----------------------------------------------------------
    if (programClass.program === 'holiday') {
      const refId = session.client_reference_id || null;
      if (isUuid(refId)) {
        const updatePayload = {
          payment_status:           'completed',
          stripe_session_id:        session.id,
          stripe_payment_intent_id: session.payment_intent?.id || null,
          amount_paid_cents:        session.amount_total ?? null,
          paid_at:                  charge?.created
                                      ? new Date(charge.created * 1000).toISOString()
                                      : new Date().toISOString(),
          receipt_url:              charge?.receipt_url || null,
        };
        for (const table of HOLIDAY_TABLES) {
          // The Sept table also carries a boolean `paid` flag (July/clinic don't).
          const tablePayload = table === 'junior_royals_sept_holidays_registrations'
            ? { ...updatePayload, paid: true }
            : updatePayload;
          const { data, error } = await supabase
            .from(table)
            .update(tablePayload)
            .eq('id', refId)
            .select('id');
          if (error) {
            console.warn(`holiday-back-fill skipped for ${table}:`, error.message);
            continue;
          }
          if (data && data.length) {
            console.log(`holiday payment back-filled to ${table} (id=${refId})`);
            break; // a UUID belongs to at most one table
          }
        }
      } else {
        console.warn('holiday session missing client_reference_id — back-fill skipped', { session_id: session.id });
      }
    }

    return res.status(200).json({
      received: true,
      routed_to: 'program_registrations',
      program: programClass.program,
      program_variant: programClass.program_variant,
    });
  }

  const stripePayloadShared = {
    payment_status:           'completed',
    stripe_session_id:        session.id,
    stripe_payment_intent_id: session.payment_intent?.id || null,
    stripe_charge_id:         charge?.id || null,
    card_brand:               card?.brand || null,
    card_last4:               card?.last4 || null,
    card_country:             card?.country || null,
    card_funding:             card?.funding || null,
    receipt_url:              charge?.receipt_url || null,
    amount_subtotal_cents:    session.amount_subtotal ?? null,
    amount_shipping_cents:    session.shipping_cost?.amount_total ?? 0,
    amount_tax_cents:         session.total_details?.amount_tax ?? 0,
    amount_total_cents:       session.amount_total ?? null,
    currency:                 session.currency || 'aud',
    paid_at:                  charge?.created ? new Date(charge.created * 1000).toISOString() : new Date().toISOString(),
    customer_name:            customerName,
    customer_email:           customerEmail,
    customer_phone:           customerPhone,
    shipping_address:         shippingAddress,
    fulfillment_method:       fulfillmentMethod,
    stripe_metadata:          session.metadata || null,
  };

  const draftTrainingId = session.metadata?.order_id || null;
  const draftIplId      = session.metadata?.ipl_order_id || null;

  const { training: trainingItems, ipl: iplItems } = partitionLineItems(lineItems);

  // The shop_orders_* subtotal/shipping_cost/total columns are INTEGER
  // (cents). DO NOT divide by 100 here — PostgREST will reject decimals
  // like 38.5 with: invalid input syntax for type integer.
  const totalsForSubset = (subset) => {
    const subtotal = sumCents(subset);
    return {
      subtotal,
      shipping_cost: 0,
      total: subtotal + (session.shipping_cost?.amount_total || 0),
    };
  };

  if (trainingItems.length > 0 || draftTrainingId) {
    await upsertOrder('shop_orders_training', {
      ...stripePayloadShared,
      items: trainingItems,
      ...totalsForSubset(trainingItems),
    }, draftTrainingId);
  }

  if (iplItems.length > 0 || draftIplId) {
    await upsertOrder('shop_orders_ipl', {
      ...stripePayloadShared,
      items: iplItems,
      ...totalsForSubset(iplItems),
      supplier_status: 'awaiting_bulk_order',
    }, draftIplId);
  }

  // Fetch original items from Supabase to get size info for Zapier
  let originalItems = [];
  try {
    const supabase = getSupabase();
    const orderId = draftTrainingId || draftIplId;
    const table = draftTrainingId ? 'shop_orders_training' : 'shop_orders_ipl';
    if (orderId) {
      const { data } = await supabase.from(table).select('items').eq('id', orderId).single();
      if (data?.items) originalItems = data.items;
    }
  } catch (e) { console.warn('Could not fetch original items:', e.message); }

  const zapierUrl = process.env.ZAPIER_SHOP_WEBHOOK_URL;
  if (zapierUrl) {
    try {
      await fetch(zapierUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id:       draftTrainingId || draftIplId || '',
          stripe_session: session.id,
          order_date:     new Date().toLocaleDateString('en-AU'),
          order_time:     new Date().toLocaleTimeString('en-AU'),
          customer_name:  customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          delivery_method: fulfillmentMethod === 'pickup'
            ? `Pickup — ${shippingLabel}`
            : fulfillmentMethod === 'express' ? 'Express Shipping' : 'Standard Shipping',
          shipping_address: shippingAddress
            ? `${shippingAddress.line1 || ''}, ${shippingAddress.city || ''} ${shippingAddress.postal_code || ''}, ${shippingAddress.country || ''}`.trim()
            : '',
          items: (originalItems.length > 0 ? originalItems : lineItems)
            .filter(i => !i.name?.toLowerCase().includes('delivery') && !i.name?.toLowerCase().includes('shipping'))
            .map(i => originalItems.length > 0
              ? `${i.product_name || i.name} x${i.quantity} (${i.size || 'N/A'})`
              : `${i.name} x${i.quantity}`)
            .join(' | '),
          total_paid: `$${(session.amount_total / 100).toFixed(2)} AUD`,
        }),
      });
    } catch (e) { console.warn('Zapier failed (non-blocking):', e.message); }
  }

  try {
    await sendOrderConfirmation({
      to: customerEmail,
      customerName,
      items: lineItems,
      fulfillmentMethod,
      pickupVenue: session.metadata?.pickup_venue || null,
      shippingAddress,
      totalCents: session.amount_total,
      orderRef: draftTrainingId || draftIplId || session.id,
    });
    console.log('Confirmation email sent via Resend');
  } catch (e) {
    console.warn('Resend email failed (non-blocking):', e.message);
  }

  return res.status(200).json({ received: true, ownEmail: true });
}
