// ============================================================
// Vercel Serverless Function — mirror the sign-ups for the four programs on the
// home-page Register modal into ONE Google Sheet, one simple tab each, every
// 10 minutes on cron (Alex, 19 Oct 2026; was 30). GET (Vercel Cron) or POST (admin manual run).
// ============================================================
// Target workbook: "RRA — Program Sign-Ups", created by Alex in his own Drive
// and shared to the sync service account as Editor. The id lives in
// holiday_program_sheets (source_table = 'program_signups'), so it can be
// repointed with one SQL update and needs no redeploy.
//
// !! NEVER let the service account create the workbook itself. That SA has
// Google Drive storage quota 0, so any file it OWNS dies within days — 404 even
// to the SA, and writes start failing 403. Every sync target must be created by
// a human and shared to the SA.
//
// ── THE FOUR PROGRAMS, AND WHERE THEIR ENTRIES LIVE ──────────
//   Open Trial       /performance-squads-open-trial
//                    performance_squad_leads, program_type = OPEN_TRIAL_PROGRAM
//   Spin Club        /spin-club
//                    applications, program_type = 'Spin Club'
//   Juniors with Sid /sid-juniors
//                    match_registrations, match_slug LIKE 'sid-juniors%'
//   Lower Plenty Junior Royals Day  /lower-plenty-junior-royals-day
//                    lower_plenty_junior_royals_day_registrations (free; Sun 25 Oct 2026)
//   Tour Interest    /tours  (plus the closed 2026 referral-gated EOI form)
//                    applications, source = 'india-tour-eoi'
//                    + india_tour_2026_eoi (historical, closed 10 Aug 2026)
//
// ── MONEY: ONLY ONE OF THE FOUR TAKES ANY ───────────────────
// As at 30 Sep 2026, Open Trial is the only one of these programs that charges
// anything online ($30 a session, through the Performance Squads Stripe links).
//   • Spin Club is a WEEKLY SUBSCRIPTION from 27 Nov 2026 ($60 a week). Its
//     payments are recorded by the Stripe webhook in spin_club_subscriptions /
//     spin_club_payments, and the Payment column reads v_spin_club_members.
//   • Tour Interest is an expression of interest — nothing to pay. The India
//     Tour deposit page was retired on 5 Aug 2026 having collected $0.
//   • Juniors with Sid takes BOOKING REQUESTS: paymentLink is null on both
//     sessions in src/components/sid-juniors/sidJuniorsData.js, so no money is
//     taken online and no row carries an amount.
// Those three tabs therefore carry a Payment column that says so in words,
// rather than an empty column that reads like a broken sync. The moment a
// Stripe Payment Link is added to PROGRAM_PAYMENT_LINKS below, that program
// starts reconciling against Stripe with no other change.
//
// ── OPEN TRIAL IS ALSO IN THE PERFORMANCE SQUADS WORKBOOK ────
// Open-trial bookings are performance_squad_leads rows and reuse the same four
// Stripe links, so api/sync-performance-squads.js already mirrors them into
// "Performance Squads — Registrations & Payments". This sync deliberately
// allocates payments across ALL performance_squad_leads and only then filters
// down to the open-trial rows, so the two workbooks can never disagree about
// who has paid. Retiring one of them is a decision for Alex, not a bug.
//
// ── NON-DESTRUCTIVE ──────────────────────────────────────────
// People work in this sheet by hand. Rules and mechanics live in
// api/_lib/sheetReconcile.js: never clear, never delete, never write outside
// the sync's own column block, only rewrite a row that actually changed, match
// rows by the id in column A.
//
// ── SETUP, ONCE ──────────────────────────────────────────────
//   1. Alex creates a Google Sheet named "RRA — Program Sign-Ups" in HIS OWN
//      Drive. The service account must never own it (see the quota note above).
//   2. Share it as Editor with the sync service account. Its address is already
//      on the share list of "Performance Squads — Registrations & Payments" —
//      copy the ...@....iam.gserviceaccount.com address from there.
//   3. Register the workbook:
//        insert into holiday_program_sheets (source_table, workbook_id, is_active)
//        values ('program_signups', '<the id from the sheet URL>', true);
//   4. The cron in vercel.json picks it up on the next half hour. To run it
//      immediately, POST to /api/sync-program-signups with a dashboard admin's
//      Supabase JWT.
// Until step 3 is done the endpoint answers 503 with these instructions rather
// than failing silently.
//
// Auth: Vercel Cron sends `Authorization: Bearer ${CRON_SECRET}` (GET); a
// dashboard admin can POST with their Supabase JWT to run it on demand.
// Env: SUPABASE_URL/VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
//      GOOGLE_SERVICE_ACCOUNT_JSON, STRIPE_SECRET_KEY, CRON_SECRET,
//      PROGRAM_SIGNUPS_SHEET_ID (optional — overrides the DB config row).
// ============================================================
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { getSheets } from './_lib/pgpSheets.js';
import {
  reconcileTab, ensureTab, ensureProtectedRange,
  fmtMelb, asText, money, emailKey, colLetter,
} from './_lib/sheetReconcile.js';
import { preferenceLine } from '../src/lib/eliteProgram2027.js';

export const config = { api: { bodyParser: { sizeLimit: '256kb' } } };

// The key this workbook is registered under in holiday_program_sheets. Not a
// real table — this sync reads four of them.
const SOURCE_TABLE = 'program_signups';

// Every tab this function writes carries the warning in its NAME, because the
// tab strip is the one thing you cannot miss. Someone who spends an afternoon
// typing notes into a synced column loses that afternoon on the next run, and a
// warning buried in a guide tab does not stop that.
const DNE = ' — DO NOT EDIT';
const GUIDE_TAB = `How this sheet works${DNE}`;
const PAYMENTS_TAB = `Payments (Stripe)${DNE}`;

const SAFE_COL_LABEL = 'YOUR NOTES — SAFE TO EDIT, NEVER OVERWRITTEN →';

// ------------------------------------------------------------
// Program identifiers. Source of truth is the form that writes the row —
// if one of these changes on the page, change it here in the same commit or
// the tab silently empties.
// ------------------------------------------------------------

// src/components/open-age-trial/OpenAgeRegistrationForm.jsx → PROGRAM_TYPE
const OPEN_TRIAL_PROGRAM = 'performance-squads-open-age-2026';
// src/components/spin-club/SCForm.jsx → program_type
const SPIN_CLUB_PROGRAM = 'Spin Club';
// src/components/sid-juniors/sidJuniorsData.js → dbSlug / requestSlug
const SID_SLUG_PREFIX = 'sid-juniors';
// src/components/power-league/PLForm.jsx → PROGRAM_TYPE
const POWER_LEAGUE_PROGRAM = 'Power League';
// src/components/india-tour-2026/ITForm.jsx → SOURCE_TAG
const TOUR_SOURCE = 'india-tour-eoi';
// src/components/junior-royals-t3/JRT3RegistrationForm.jsx writes every Term 4
// entry to its own table, so there is nothing to filter on.
const JR_TERM4_TABLE = 'jr_term4_waitlist';
// src/components/lower-plenty-junior-royals-day/lpJrDayData.js → DB_TABLE.
// One row = one player registered for the free morning at Lower Plenty.
const LP_JR_DAY_TABLE = 'lower_plenty_junior_royals_day_registrations';
// api/_lib/eliteProgram.js → TABLE. One row = one player's Elite Program 2027 place.
const ELITE_TABLE = 'elite_program_2027_bookings';

// Tour Interest shows entries from 1 SEPTEMBER 2026 ONWARDS (Alex, 30 Sep 2026).
// Anything older is a lead from a campaign that has been and gone, and it made
// the tab read as a big list when the live funnel is small.
//
// In practice this cutoff removes the whole `india_tour_2026_eoi` source: that
// referral-gated form closed on 10 Aug 2026 and every one of its 22 entries
// predates the cutoff. The rows are NOT deleted — they are still in the table,
// they are just not on this tab. If the cutoff is ever moved back they reappear
// on the next run with no other change.
//
// Melbourne local midnight, not UTC: "from September" means the 1st here, not
// mid-afternoon on the 31st.
const TOUR_SINCE = '2026-08-31T14:00:00.000Z'; // 2026-09-01 00:00 Australia/Melbourne
export const isTourEntryInWindow = (createdAt) =>
  Boolean(createdAt) && new Date(createdAt) >= new Date(TOUR_SINCE);

// ------------------------------------------------------------
// Stripe. A program only reconciles against Stripe if it has links here.
//
// Open Trial: source of truth is PAYMENT_LINKS in
// src/components/performance-squads/data.js. A Checkout Session carries the
// Payment Link ID (plink_...), not the short URL, so at runtime we list Payment
// Links once and map url -> id.
//
// Juniors with Sid: both sessions have paymentLink: null (UNCONFIRMED, Alex to
// confirm). Add the two URLs here when they exist and the Sid tab starts
// showing payments — nothing else needs changing.
// ------------------------------------------------------------
export const PROGRAM_PAYMENT_LINKS = {
  'open-trial': {
    'https://buy.stripe.com/4gMcN56nvggZ2D233t9Zm0z': { centre: 'north-melbourne', sessions: 1 },
    'https://buy.stripe.com/8x2bJ17rz2q9elKeMb9Zm0A': { centre: 'north-melbourne', sessions: 2 },
    'https://buy.stripe.com/6oU4gz3bj0i1elK1Zp9Zm0x': { centre: 'south-east-melbourne', sessions: 1 },
    'https://buy.stripe.com/9B6cN53bj8Ox6TifQf9Zm0y': { centre: 'south-east-melbourne', sessions: 2 },
  },
  'spin-club': {},
  'sid-juniors': {},
  'tour-interest': {},
  'jr-term4': {},
  // $10 entry fee, "Junior Royals Carnival Day Entry Fee" (plink_1UR3QNIo52UEA50yq6GKVkSy,
  // Alex 16 Oct 2026). Source of truth: PAYMENT_LINK in
  // src/components/lower-plenty-junior-royals-day/lpJrDayData.js.
  'lp-jr-day': {
    'https://buy.stripe.com/5kQdR99zHd4N0uUdI79Zm0W': { label: 'Entry fee', sessions: 1, feeCents: 1000 },
  },
  'power-league': {},
  // Elite Program 2027: server checkout (api/elite-program-book.js); paid status is on the row.
  'elite-program-2027': {},
  // Invitation list: nothing is paid.
  'ravenhall-invitation': {},
};

// $30 per player, per session. Source of truth is PAYMENT_OPTIONS in
// src/components/performance-squads/data.js.
const TRIAL_FEE_CENTS = 3000;

// What a tab says in its Payment column when the program takes no money online.
// Full sentences on purpose: someone opening this sheet for the first time
// should not have to ask anyone what a blank column means.
const NO_PAYMENT_LINE = {
  'spin-club': 'Nothing to pay — this is a registration of interest only', // pre-27 Nov 2026 rows only
  'sid-juniors': 'Booking request — no payment has been taken and no place is held',
  'tour-interest': 'Nothing to pay — this is an expression of interest only',
  'jr-term4': 'Nothing to pay — an entry only. No place is held until we confirm one.',
  'power-league': 'Nomination only — nothing paid. Picked players pay $35 incl. GST through the link we send them.',
  'ravenhall-invitation': 'Invitation list only — nothing paid and no place held',
};

// Readable centre names for CELL values. Deliberately separate from anything
// carrying the DO NOT EDIT suffix: a cell should read "Cranbourne North".
const CENTRE_NAMES = {
  'north-melbourne': 'Mickleham',
  'south-east-melbourne': 'Cranbourne North',
};

// The open-trial form stores session ids, which mean nothing to a coach reading
// the sheet. Source of truth is TRIAL_SESSIONS in
// src/components/open-age-trial/openAgeData.js. An unknown id falls back to the
// raw id rather than being hidden, so a stale mapping is visible, not silent.
const TRIAL_SESSION_LABELS = {
  'oa-2026-10-04': 'Sun 4 Oct, 1:00-2:30 PM (Cranbourne North)',
  'oa-2026-10-05': 'Mon 5 Oct, 5:30-7:00 PM (Mickleham)',
};
const sessionLabel = (id) => TRIAL_SESSION_LABELS[id] || id;

// Spin Club club keys -> where that block actually runs.
// Source: CLUBS in src/components/spin-club/scOptions.js.
const SPIN_CLUB_CENTRES = {
  north: 'Spin Club North — Mickleham Indoor Sports Centre',
  south: 'Spin Club South — Elite Cricket Centre, Cranbourne North',
};

// Tour window ids -> the words the player actually chose on the form.
// Source: TOURS in src/components/india-tour-2026/itCopy.js.
const TOUR_WINDOWS = {
  '2026-12-late-dec-jan': 'Late December 2026 to early January 2027',
  '2027-04-april': '27 March \u2013 10 April 2027',
};

// How many rows this sync will read from any one source. PostgREST silently
// caps an unbounded select at 1,000 and still returns 200 OK, so "unbounded"
// is not the safe option — an explicit, generous cap that is CHECKED after the
// read is. Largest source is performance_squad_leads at 240 (30 Sep 2026).
const ROW_CAP = 5000;

let _supabase = null;
const getSupabase = () => {
  if (_supabase) return _supabase;
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://pudldzgmluwoocwxtzhw.supabase.co';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set in Vercel env vars for this deployment');
  _supabase = createClient(url, key);
  return _supabase;
};

let _stripe = null;
const getStripe = () => (_stripe ||= new Stripe(process.env.STRIPE_SECRET_KEY));

// ============================================================
// Stripe
// ============================================================

// Every configured URL across every program, mapped url -> { program, ...meta }.
const allConfiguredLinks = () => {
  const out = new Map();
  for (const [program, links] of Object.entries(PROGRAM_PAYMENT_LINKS)) {
    for (const [url, meta] of Object.entries(links)) out.set(url, { program, ...meta });
  }
  return out;
};

// Map Payment Link URL -> plink id. A configured URL Stripe has never heard of
// takes money nowhere — the Pay button leads to a dead Stripe screen and the
// player quietly gives up. Silence is the dangerous outcome, so name the misses.
export async function resolvePaymentLinkIds(stripe) {
  const configured = allConfiguredLinks();
  if (configured.size === 0) return { ids: new Map(), missing: [], inactive: [] };

  const ids = new Map();          // plink id -> { program, centre, sessions, url, active }
  const seenUrls = new Set();
  let params = { limit: 100 };
  for (let page = 0; page < 10; page++) {
    const res = await stripe.paymentLinks.list(params);
    for (const link of res.data) {
      const meta = configured.get(link.url);
      if (!meta) continue;
      seenUrls.add(link.url);
      ids.set(link.id, { ...meta, url: link.url, active: link.active !== false });
    }
    if (!res.has_more) break;
    params = { ...params, starting_after: res.data[res.data.length - 1].id };
  }
  const missing = [...configured.keys()].filter((u) => !seenUrls.has(u));
  const inactive = [...ids.values()].filter((m) => !m.active).map((m) => m.url);
  return { ids, missing, inactive };
}

// One plain-English line per configured link, for the guide tab.
export function describeLinkHealth({ ids, inactive = [] }) {
  const configured = allConfiguredLinks();
  if (configured.size === 0) return [];
  // Derive each verdict from what Stripe actually returned, NOT from a
  // separately-computed "missing" list. Absence of evidence is the whole signal
  // here, and defaulting an unrecognised link to "working" would hide exactly
  // the fault this section exists to catch.
  const byUrl = new Map([...ids.values()].map((m) => [m.url, m]));
  return [...configured.entries()].map(([url, meta]) => {
    const centre = CENTRE_NAMES[meta.centre] || meta.centre || meta.program;
    const what = meta.label
      ? `${PROGRAM_LABELS[meta.program] || meta.program} — ${meta.label} ($${(meta.feeCents || 0) / 100})`
      : `${PROGRAM_LABELS[meta.program] || meta.program} — ${centre}, `
        + `${meta.sessions} session${meta.sessions > 1 ? 's' : ''} ($${meta.sessions * TRIAL_FEE_CENTS / 100})`;
    if (!byUrl.has(url)) return `${what}: BROKEN — Stripe has no payment link at this address.`;
    if (inactive.includes(url)) return `${what}: TURNED OFF in Stripe — it will not take a payment.`;
    return `${what}: working.`;
  });
}

// Walk Checkout Sessions and keep the paid ones that came from a configured
// link. `sinceUnix` bounds the walk — there is no reason to page back through
// years of unrelated sessions.
export async function fetchPayments(stripe, sinceUnix) {
  const health = await resolvePaymentLinkIds(stripe);
  if (health.ids.size === 0) return { payments: [], health };

  const payments = [];
  let params = { limit: 100, created: { gte: sinceUnix } };
  for (let page = 0; page < 25; page++) {
    const res = await stripe.checkout.sessions.list(params);
    for (const s of res.data) {
      if (!s.payment_link || !health.ids.has(s.payment_link)) continue;
      if (s.payment_status !== 'paid') continue;
      const meta = health.ids.get(s.payment_link);
      payments.push({
        sessionId: s.id,
        paidAt: new Date((s.created || 0) * 1000).toISOString(),
        payerName: s.customer_details?.name || '',
        payerEmail: s.customer_details?.email || '',
        amountCents: s.amount_total ?? null,
        clientReferenceId: s.client_reference_id || null,
        program: meta.program,
        centre: meta.centre,
        sessions: meta.sessions,
      });
    }
    if (!res.has_more) break;
    params = { ...params, starting_after: res.data[res.data.length - 1].id };
  }
  return { payments, health };
}

// A payment can land a little before the registration row it belongs to —
// clock skew, or a player who opened the link then finished the form.
const PAYMENT_GRACE_MS = 5 * 60 * 1000;

// Give every payment to ONE registration, instead of giving every registration
// the lifetime total for its email address. This matters because the open age
// trial reuses the September squad-trial Stripe links: someone who paid $30 in
// September and books a $30 open age session in October would otherwise read as
// fully PAID for October without paying for it.
//
// A payment goes to the most recent registration made at or before it. A
// payment that predates every registration for that email goes to the first
// one. An email with exactly one registration is therefore unchanged.
export function allocatePayments(records, payments) {
  const byEmail = new Map();
  for (const r of records || []) {
    const k = emailKey(r.email);
    if (!k) continue;
    if (!byEmail.has(k)) byEmail.set(k, []);
    byEmail.get(k).push(r);
  }
  for (const list of byEmail.values()) {
    list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  }

  const byRecordId = new Map();     // record id -> paid summary
  const recordByPayment = new Map(); // stripe session id -> { id, player, program }

  for (const p of payments) {
    const k = emailKey(p.payerEmail);
    const regs = k ? byEmail.get(k) : null;
    if (!regs || !regs.length) continue;

    const paidAt = new Date(p.paidAt).getTime();
    let target = regs[0];
    for (const r of regs) {
      if (new Date(r.created_at).getTime() <= paidAt + PAYMENT_GRACE_MS) target = r;
      else break;
    }

    recordByPayment.set(p.sessionId, {
      id: target.id,
      player: target.player_name || '',
      program: target.program_type || '',
    });

    const prev = byRecordId.get(target.id);
    if (!prev) {
      byRecordId.set(target.id, {
        amountCents: p.amountCents || 0, paidAt: p.paidAt, count: 1,
      });
      continue;
    }
    prev.amountCents += p.amountCents || 0;
    prev.count += 1;
    if (new Date(p.paidAt) < new Date(prev.paidAt)) prev.paidAt = p.paidAt;
  }

  return { byRecordId, recordByPayment };
}

// Lower Plenty morning: the form sends the row id to Stripe as
// client_reference_id, so a payment carrying one goes to exactly that row.
// Payments without one (a link opened by hand) fall back to email matching.
export function allocateLpJrDay(records, payments) {
  const rows = (records || []).map((r) => ({
    ...r, player_name: [r.player_first_name, r.player_last_name].filter(Boolean).join(' '),
    program_type: 'Lower Plenty Junior Royals Day',
  }));
  const ids = new Set(rows.map((r) => r.id));
  const byRecordId = new Map();
  const recordByPayment = new Map();
  const rest = [];
  for (const p of payments || []) {
    if (p.clientReferenceId && ids.has(p.clientReferenceId)) {
      const r = rows.find((x) => x.id === p.clientReferenceId);
      const prev = byRecordId.get(r.id);
      byRecordId.set(r.id, prev
        ? { ...prev, amountCents: prev.amountCents + (p.amountCents || 0), count: prev.count + 1 }
        : { amountCents: p.amountCents || 0, paidAt: p.paidAt, count: 1 });
      recordByPayment.set(p.sessionId, { id: r.id, player: r.player_name, program: r.program_type });
    } else {
      rest.push(p);
    }
  }
  const byEmail = allocatePayments(rows.filter((r) => !byRecordId.has(r.id)), rest);
  for (const [k, v] of byEmail.byRecordId) byRecordId.set(k, v);
  for (const [k, v] of byEmail.recordByPayment) recordByPayment.set(k, v);
  return { byRecordId, recordByPayment };
}

// Does what Stripe took line up with what the form said they owe? This exists
// because email matching cannot see siblings: one parent paying for two children
// from a single email address makes the first look OVERPAID and the second look
// UNPAID, and the obvious reaction — chase the second family — would be wrong.
export const paymentCheck = (dueCents, pay) => {
  if (!pay) return dueCents ? 'Not paid yet' : '';
  const paid = pay.amountCents || 0;
  if (!dueCents) return `Paid ${money(paid)} — the form recorded no sessions, check what they booked`;
  if (paid === dueCents) return 'OK';
  if (paid > dueCents) {
    return `Paid ${money(paid - dueCents)} more than due — likely covers a sibling registered `
      + 'under a different email. Check before chasing anyone.';
  }
  return `Short ${money(dueCents - paid)} — paid ${money(paid)} of ${money(dueCents)}`;
};

// ============================================================
// The four tabs. One row per person, plain column names, no codes.
// ============================================================
export const PROGRAM_LABELS = {
  'open-trial': 'Open Trial',
  'spin-club': 'Spin Club',
  'sid-juniors': 'Juniors with Sid',
  'tour-interest': 'Tour Interest',
  'jr-term4': 'Junior Royals Term 4',
  'lp-jr-day': 'Lower Plenty Junior Royals Day',
  'power-league': 'Power League',
  'elite-program-2027': 'Elite Program 2027',
  'ravenhall-invitation': 'Ravenhall Invitation List',
};
const tabName = (key) => `${PROGRAM_LABELS[key]}${DNE}`;

// ── Open Trial ──────────────────────────────────────────────
export const OPEN_TRIAL_HEADERS = [
  'Registration ID',
  'Registered (Melbourne)',
  'Player Name',
  'Age',
  'Parent / Guardian',
  'Email',
  'Phone',
  'Club',
  'Centre',
  'Sessions Booked',
  'Session Dates',
  'Fee Due (AUD)',
  'Paid in Stripe?',
  'Amount Paid (AUD)',
  'Paid At (Melbourne)',
  'Payment Check',
];

export const openTrialRow = (r, pay) => {
  const sessions = Number(r.trial_sessions) || 0;
  const dates = Array.isArray(r.trial_session_dates)
    ? r.trial_session_dates.map(sessionLabel).join(', ')
    : '';
  const dueCents = sessions * TRIAL_FEE_CENTS;
  return [
    r.id || '',
    asText(fmtMelb(r.created_at)),
    r.player_name || '',
    asText(r.player_age ?? ''),
    r.parent_name || '',
    r.email || '',
    asText(r.phone || ''),
    r.club || '',
    CENTRE_NAMES[r.preferred_centre] || r.preferred_centre || '',
    asText(sessions || ''),
    dates,
    sessions ? money(dueCents) : '',
    pay ? 'Yes' : 'No',
    pay ? money(pay.amountCents) : '',
    pay ? asText(fmtMelb(pay.paidAt)) : '',
    paymentCheck(dueCents, pay),
  ];
};

// ── Spin Club ───────────────────────────────────────────────
export const SPIN_CLUB_HEADERS = [
  'Registration ID',
  'Registered (Melbourne)',
  'Player Name',
  'Age',
  'Parent / Guardian',
  'Email',
  'Phone',
  'Current Club',
  'Type of Spin They Bowl',
  'Already in a Performance Squad?',
  'Which Spin Club',
  'What They Told Us',
  'Payment',
];

// The form appends "Intends to accept an offer if selected: yes" to whatever the
// parent typed. That line is on every single row, so it tells a reader nothing
// and only buries the note that does. Strip it and keep the person's own words.
const ACCEPT_LINE = /\n*Intends to accept an offer if selected: yes\s*$/;

// The subscription started 27 Nov 2026. Sign-ups before it bought single
// nights or the 8-week block through one-off links this sheet never tracked.
const SPIN_SUB_START = '2026-11-27';

const SPIN_STATUS_WORDS = {
  active: 'Subscribed',
  paused: 'Paused',
  payment_failed: 'PAYMENT FAILED',
  cancelled: 'Cancelled',
};

// One plain line for the Payment column. `sub` is this row's v_spin_club_members
// row (matched on application_id, else parent email), or undefined.
export const spinClubPaymentLine = (r, sub) => {
  if (sub) {
    const weeks = Number(sub.weeks_paid || 0);
    const last = sub.last_paid_at ? `, last paid ${fmtMelb(sub.last_paid_at).split(' ')[0]}` : '';
    return `${SPIN_STATUS_WORDS[sub.status] || sub.status} — ${weeks} week${weeks === 1 ? '' : 's'} paid (${money(sub.total_paid_cents || 0)})${last}`;
  }
  if (String(r.created_at || '') >= SPIN_SUB_START) return 'Not started — no subscription payment yet';
  return 'Before the subscription — paid per night or block, not tracked here';
};

export const spinClubRow = (r, subsByApp = new Map(), subsByEmail = new Map()) => ([
  r.id || '',
  asText(fmtMelb(r.created_at)),
  [r.first_name, r.last_name].filter(Boolean).join(' '),
  asText(r.age ?? ''),
  r.parent1_name || '',
  r.email || '',
  asText(r.phone || ''),
  r.club || '',
  r.cricket_type || '',
  r.experience_level || '',
  SPIN_CLUB_CENTRES[r.location] || r.program || r.location || '',
  (r.bio || '').replace(ACCEPT_LINE, '').trim(),
  spinClubPaymentLine(r, subsByApp.get(r.id) || subsByEmail.get(String(r.email || '').toLowerCase())),
]);

// ── Power League (Sunday 25 October 2026) ───────────────────
export const POWER_LEAGUE_HEADERS = [
  'Nomination ID',
  'Nominated (Melbourne)',
  'Player Name',
  'Date of Birth',
  'Age on Match Day',
  'Club',
  'Highest Weekend Level',
  'Grade / Team',
  'Role',
  'Parent / Guardian',
  'Email',
  'Phone',
  'Medical or Injuries',
  'Photo/Video Consent',
  'Wants Squad Trial News',
  'What They Told Us',
  'Payment',
];

// The form writes labelled lines into `bio`. Pull the two a coach acts on into
// their own columns and keep only the person's own words for the notes column.
const bioLine = (bio, label) => {
  const hit = (bio || '').split(/\n+/).find((l) => l.startsWith(`${label}: `));
  return hit ? hit.slice(label.length + 2).trim() : '';
};

export const powerLeagueRow = (r) => ([
  r.id || '',
  asText(fmtMelb(r.created_at)),
  [r.first_name, r.last_name].filter(Boolean).join(' '),
  asText(r.dob || ''),
  asText(r.age ?? ''),
  r.club || '',
  r.experience_level || '',
  r.history || '',
  r.cricket_type || '',
  r.parent1_name || '',
  r.email || '',
  asText(r.phone || ''),
  bioLine(r.bio, 'Medical or injuries'),
  r.accept_social_media ? 'Yes' : 'No',
  bioLine(r.bio, 'Also wants to hear about Performance Squad trials') ? 'Yes' : '',
  bioLine(r.bio, 'Notes'),
  NO_PAYMENT_LINE['power-league'],
]);

// ── Elite Program 2027 ─────────────────────────────────────
export const ELITE_HEADERS = [
  'Booking ID',
  'Booked (Melbourne)',
  'Status',
  'Player Name',
  'Age at April 2027',
  'Club',
  'Highest Representative Level',
  'Highest Club Grade',
  'Meets Playing Standard (auto check)',
  'Representative History',
  'PlayHQ / MyCricket Link',
  'Venue',
  'Preferred Sessions (weeknight + weekend)',
  'Booked By',
  'Contact Name',
  'Email',
  'Phone',
  'Payment Option',
  'Rate',
  'Program Price',
  'Paid So Far',
  'Instalments Paid',
  'Last Instalment Failed',
  'Training Shirt',
  'Free Kit (pay in full)',
  'Photo/Video Consent',
  'How They Heard',
];

const ELITE_STATUS = {
  pending: 'Started — not paid',
  sent_to_stripe: 'At payment — not paid yet',
  paid: 'PAID — place secured',
  cancelled: 'Cancelled',
};
const ELITE_VENUES = { ravenhall: 'Ravenhall (M9 Sports Centre)', mickleham: 'Mickleham (Mickleham Indoor Sports Centre)', hallam: 'Hallam (Elite Cricket Centre)' };

export const eliteRow = (r) => ([
  r.id || '',
  asText(fmtMelb(r.created_at)),
  ELITE_STATUS[r.status] || r.status || '',
  [r.player_first_name, r.player_last_name].filter(Boolean).join(' '),
  asText(r.player_age ?? ''),
  r.player_club || '',
  r.rep_level || 'None yet',
  r.club_grade || '',
  r.meets_standard === true ? 'Yes' : r.meets_standard === false ? 'NO — coach review' : '',
  r.rep_history || '',
  r.profile_link || '',
  ELITE_VENUES[r.venue] || r.venue || '',
  r.preferred_session || r.preferred_weekend ? preferenceLine(r) : '',
  r.booked_by === 'participant' ? 'Participant (18+)' : r.booked_by === 'parent' ? 'Parent / guardian' : '',
  r.parent_name || '',
  r.email || '',
  asText(r.phone || ''),
  r.plan === 'full' ? 'Paid in full' : `Deposit + ${Math.max((r.schedule || []).length - 1, 0)} monthly instalments`,
  r.member_rate ? `MEMBER early bird — check: ${r.member_program || 'no program given'}` : 'Standard',
  money(r.program_total_cents || 0),
  money(r.amount_paid_cents || 0),
  r.plan === 'full' ? 'n/a' : `${r.later_payments_made || 0} of ${Math.max((r.schedule || []).length - 1, 0)}`,
  r.last_payment_failed_at ? asText(fmtMelb(r.last_payment_failed_at)) : '',
  r.shirt_has ? 'Has one' : `ORDER size ${r.shirt_size || '?'}`,
  r.free_kit_summary || '',
  r.accept_social_media ? 'Yes' : 'No',
  r.heard || '',
]);

// ── Juniors with Sid ────────────────────────────────────────
export const SID_HEADERS = [
  'Booking ID',
  'Booked (Melbourne)',
  'Session',
  'Centre',
  'Player Name',
  'Age',
  'Parent / Guardian',
  'Email',
  'Phone',
  'Club',
  'Photo/Video Consent',
  'What They Told Us',
  'Payment',
  'Amount Paid (AUD)',
  'Paid At (Melbourne)',
];

// The slug carries the centre: 'sid-juniors-2026-10-04-cranbourne-north[-request]'.
export const sidCentre = (slug) => {
  const s = String(slug || '');
  if (s.includes('cranbourne-north')) return 'Cranbourne North';
  if (s.includes('mickleham')) return 'Mickleham';
  return '';
};

export const sidRow = (r, pay) => {
  // A '-request' slug is a booking request: details saved, no money taken, no
  // place held. Anything else came through a Stripe payment link.
  const isRequest = String(r.match_slug || '').endsWith('-request');
  const paidLine = pay
    ? 'Paid'
    : (isRequest ? NO_PAYMENT_LINE['sid-juniors'] : `Not paid yet — ${money(r.amount ? r.amount * 100 : 0)} due`);
  return [
    r.id || '',
    asText(fmtMelb(r.created_at)),
    r.match_name || r.match_slug || '',
    sidCentre(r.match_slug),
    r.player_name || '',
    asText(r.player_age ?? ''),
    r.parent_name || '',
    r.email || '',
    asText(r.phone || ''),
    r.club || '',
    r.accept_social_media === true ? 'Yes' : r.accept_social_media === false ? 'No' : '',
    r.notes || '',
    paidLine,
    pay ? money(pay.amountCents) : '',
    pay ? asText(fmtMelb(pay.paidAt)) : '',
  ];
};

// ── Tour Interest ───────────────────────────────────────────
export const TOUR_HEADERS = [
  'Entry ID',
  'Registered (Melbourne)',
  'Player Name',
  'Date of Birth',
  'Age',
  'Email',
  'Phone',
  'Parent / Guardian',
  'Parent Email',
  'Parent Phone',
  'Current Club',
  'Highest Level Played',
  'Main Skill',
  'Tours They Want',
  'Registered Via',
  'Payment',
];

// The live /tours page writes an applications row.
export const tourRowFromApplication = (r) => ([
  r.id || '',
  asText(fmtMelb(r.created_at)),
  [r.first_name, r.last_name].filter(Boolean).join(' '),
  asText(r.dob || ''),
  asText(r.age ?? ''),
  r.email || '',
  asText(r.phone || ''),
  r.parent1_name || '',
  r.parent1_email || '',
  asText(r.parent1_phone || ''),
  r.club || '',
  r.experience_level || '',
  r.cricket_type || '',
  (Array.isArray(r.tour_interest) ? r.tour_interest : [])
    .map((id) => TOUR_WINDOWS[id] || id).join(', '),
  'Tour page (rramelbourne.com/tours)',
  NO_PAYMENT_LINE['tour-interest'],
]);

// The 2026 referral-gated EOI form. It stopped taking entries on 10 Aug 2026,
// but the people who filled it in are the same list of "who wants to tour", and
// leaving them out would make this tab read as if almost nobody is interested.
// The "Registered Via" column keeps the two apart.
export const tourRowFromEoi = (r) => ([
  r.id || '',
  asText(fmtMelb(r.created_at)),
  r.player_name || '',
  asText(r.player_dob || ''),
  asText(r.player_age ?? ''),
  r.player_email || '',
  asText(r.player_phone || ''),
  r.guardian1_name || '',
  r.guardian1_email || '',
  asText(r.guardian1_phone || ''),
  r.current_club || '',
  r.highest_level || '',
  r.primary_skill || '',
  '',
  'India Tour 2026 EOI form (closed 10 Aug 2026)',
  NO_PAYMENT_LINE['tour-interest'],
]);

// ── Junior Royals Term 4 ────────────────────────────────────
// Entries from /junior-royals. Nothing is paid and no place is held — the page
// says so, and so does this tab.
//
// THE POINT OF THE "RUNNING IN TERM 4?" COLUMN.
// Until 27 Sep 2026 the form still offered Hallam and Williamstown. Alex
// confirmed that day that neither has a Term 4 program, and the form now offers
// Mickleham and Cranbourne North only — but the entries taken before that are
// still in the table, and 16 of the 29 on the list picked a centre that will
// not run. Listing them without saying so puts a coach on the phone to a family
// about a session that does not exist. So every row states it in words.
//
// Deliberately NOT done here: proposing the other centre. Mickleham and
// Cranbourne North are about 70km apart, and a same-centre offer is the
// standing rule — who gets called, and what they are offered, is Alex's call
// and not a column in a spreadsheet.
export const JR_TERM4_HEADERS = [
  'Entry ID',
  'Registered (Melbourne)',
  'Player Name',
  'Age',
  'Parent / Guardian',
  'Parent Email',
  'Parent Phone',
  'Centre They Chose',
  'Running in Term 4?',
  'Night They Chose',
  'Group and Time',
  'Payment',
];

// Centres that actually run Junior Royals in Term 4. Source of truth is
// WAITLIST_CENTRES in src/components/junior-royals-t3/JRT3RegistrationForm.jsx.
// If a centre is added or dropped there, change it here in the same commit.
const JR_TERM4_CENTRES = {
  'mickleham': 'Mickleham Indoor Sports Centre',
  'cranbourne-north': 'Elite Cricket Centre, Cranbourne North',
  // The south-east program MOVED from Hallam to Cranbourne North (Alex, 30 Sep
  // 2026: "cranbourne north is the centre"). These families are NOT stranded —
  // their program runs — but they entered when it was at Hallam and have to be
  // told the venue has changed before 28 October. Treating 'hallam' as closed
  // would have told 12 families there is no program when there is one; treating
  // it as a plain rename would have let them turn up at the wrong address.
  'hallam': 'Elite Cricket Centre, Cranbourne North',
};
// Centres the form used to offer that genuinely have no Term 4 program. Named
// rather than lumped into an "unknown" bucket, so a stale value and a genuinely
// unrecognised one do not read the same.
const JR_TERM4_CLOSED_CENTRES = {
  williamstown: 'Williamstown',
};

// Night and dates per centre (Alex, 19 Oct 2026): Mickleham MONDAYS 26 Oct – 14 Dec,
// Cranbourne North WEDNESDAYS 28 Oct – 16 Dec. The hour is in "Group and Time".
// Source of truth: centres[] in jrTerm4Data.js.
const JR_TERM4_WHEN = {
  'mickleham': 'Mondays, 26 October to 14 December',
  'cranbourne-north': 'Wednesdays, 28 October to 16 December',
  'hallam': 'Wednesdays, 28 October to 16 December',
};

// GROUP AND TIME (Alex, 20 Oct 2026): 5pm = ages 7–9, 6pm = ages 10–12, at both
// centres and on any night asked for. Mirrors GROUPS in jrTerm4Data.js; change both
// together. The form saves the group it showed in source ("|group=5pm"); older
// rows fall back to the age.
const JR_TERM4_GROUPS = {
  '5pm': { time: '5:00pm – 6:00pm', ages: '7–9', min: 7, max: 9 },
  '6pm': { time: '6:00pm – 7:00pm', ages: '10–12', min: 10, max: 12 },
};
export const jrTerm4Group = (r) => {
  const key = /\|group=(5pm|6pm)/.exec(r.source || '')?.[1]
    || Object.keys(JR_TERM4_GROUPS).find((k) => {
      const g = JR_TERM4_GROUPS[k];
      return Number(r.player_age) >= g.min && Number(r.player_age) <= g.max;
    });
  if (key) {
    const g = JR_TERM4_GROUPS[key];
    return `${g.time} (ages ${g.ages})${jrTerm4RequestDay(r) ? ', on the night they asked for' : ''}`;
  }
  if (r.player_age == null || r.player_age === '') return 'No age given — check with the family';
  return `NO GROUP — age ${r.player_age} is outside 7 to 12. Check with Alex before booking`;
};

export const jrTerm4CentreStatus = (centre, day = null) => {
  if (centre === 'hallam') {
    return `Yes — ${JR_TERM4_WHEN.hallam}, but AT A `
      + 'DIFFERENT VENUE. They entered when the south-east program ran at Hallam; it '
      + 'now runs at the Elite Cricket Centre, Cranbourne North. Tell them where to go '
      + 'before 28 October.';
  }
  if (centre === 'mickleham' && day === 'wednesday') {
    return `Yes — but MICKLEHAM IS NOW ON MONDAYS (${JR_TERM4_WHEN.mickleham}). `
      + 'They entered for a Wednesday: tell them the night has changed.';
  }
  if (JR_TERM4_CENTRES[centre]) {
    return `Yes — ${JR_TERM4_WHEN[centre]}`;
  }
  if (JR_TERM4_CLOSED_CENTRES[centre]) {
    return `NO — there is no Term 4 program at ${JR_TERM4_CLOSED_CENTRES[centre]}. `
      + 'They entered before the centres were confirmed and have not been told yet.';
  }
  return `Centre "${centre || '(blank)'}" is not one we recognise — check this row by hand`;
};

// The night saved with a booking: Monday at Mickleham, Wednesday at Cranbourne North
// (19 Oct 2026). Older entries were made when the form asked which night they wanted.
const JR_TERM4_NIGHTS = {
  wednesday: 'Wednesday (Cranbourne North\'s night)',
  monday: 'Monday (Mickleham\'s night from 26 October)',
};

// What the family did about payment (19 Oct 2026). Bookings carry the option in
// source ("junior-royals-term4-booking|pay=upfront"); the webhook fills paid,
// paid_at and amount_paid_cents. The amount is the first checkout, shirt included.
const centsToDollars = (c) => `$${(Number(c || 0) / 100).toFixed(2)}`;
// A different night (20 Oct 2026): "junior-royals-term4-night-request|day=tuesday".
// Standby only: nothing paid, no place held, the night they asked for isn't running.
export const jrTerm4RequestDay = (r) => {
  const m = /^junior-royals-term4-night-request\|day=([a-z]+)/.exec(r.source || '');
  return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : null;
};
const JR_TERM4_RUNS = { 'mickleham': 'Mondays', 'cranbourne-north': 'Wednesdays', 'hallam': 'Wednesdays' };

// MANDATORY SHIRT (9 Nov 2026, src/lib/kit/trainingShirt.js): bookings record
// "|shirt=has" or "|shirt=order-28". Shown after the payment so whoever hands out
// shirts sees the size; bookings before 9 Nov carry no answer.
export const jrTerm4Shirt = (r) => {
  const m = /\|shirt=(has|order-([^|]+))/.exec(r.source || '');
  if (!m) return '';
  return m[1] === 'has' ? ' · Shirt: has their own' : ` · Shirt: ORDER size ${m[2]}`;
};

export const jrTerm4Payment = (r) => {
  if (jrTerm4RequestDay(r)) return 'Nothing to pay — standby request for another night';
  const opt = /\|pay=(upfront|weekly)/.exec(r.source || '')?.[1];
  const how = opt === 'weekly' ? 'weekly plan, first payment' : opt === 'upfront' ? 'upfront, all 8 weeks' : 'paid';
  if (r.paid) return `PAID ${centsToDollars(r.amount_paid_cents)} (${how}) on ${fmtMelb(r.paid_at)}${jrTerm4Shirt(r)}`;
  if (opt) return `NOT PAID — went to Stripe (${opt}) but no payment has come through. Place not booked.${jrTerm4Shirt(r)}`;
  return NO_PAYMENT_LINE['jr-term4'];
};

// The Term 4 form's fallback (5 Oct 2026): when the database CHECK refused a
// centre value, the entry was saved as preferred_centre 'any' with the real
// centre in source ("junior-royals-term4-entry|centre=cranbourne-north").
// Read the real centre back so the row shows where the family actually chose.
export const jrTerm4Centre = (r) => {
  if (r.preferred_centre === 'any') {
    const m = /\|centre=([a-z-]+)/.exec(r.source || '');
    if (m) return m[1];
  }
  return r.preferred_centre;
};

export const jrTerm4Row = (r) => ([
  r.id || '',
  asText(fmtMelb(r.created_at)),
  r.player_name || '',
  asText(r.player_age ?? ''),
  r.parent_name || '',
  r.parent_email || '',
  asText(r.parent_phone || ''),
  jrTerm4Centre(r) === 'hallam'
    ? `${JR_TERM4_CENTRES.hallam} (they entered when it ran at Hallam)`
    : JR_TERM4_CENTRES[jrTerm4Centre(r)]
      || JR_TERM4_CLOSED_CENTRES[jrTerm4Centre(r)]
      || jrTerm4Centre(r) || '',
  jrTerm4RequestDay(r)
    ? `STANDBY — asked for ${jrTerm4RequestDay(r)} nights; this centre runs ${JR_TERM4_RUNS[jrTerm4Centre(r)] || 'another night'} only`
    : jrTerm4CentreStatus(jrTerm4Centre(r), r.preferred_day),
  jrTerm4RequestDay(r)
    ? `Asked for ${jrTerm4RequestDay(r)} instead (standby)`
    : JR_TERM4_NIGHTS[r.preferred_day]
      || (r.preferred_day ? r.preferred_day : 'Not asked — they entered before the form asked about nights'),
  jrTerm4Group(r),
  jrTerm4Payment(r),
]);

// ── Lower Plenty Junior Royals Day ──────────────────────────
// "Junior Royals are coming to Lower Plenty" — Lower Plenty Cricket Club, Sunday 25 October
// 2026, 9:00–11:00am, players 7 to 12, $10 per player (Alex, 16 Oct 2026).
// A row is a registration; the place is booked once the $10 is paid. Paid comes
// from the row itself (the webhook sets it via client_reference_id) or, as a
// fallback, from Stripe matched by the row id, then by email.
// The database caps it at 60 rows (paid or not) and stops taking rows at 9pm
// Friday 23 October. A family that cancels, or never pays: set cancelled_at on
// their row — it stays on this tab marked CANCELLED and the place frees up.
export const LP_JR_DAY_HEADERS = [
  'Registration ID',
  'Registered (Melbourne)',
  'Player First Name',
  'Player Last Name',
  'Age on the Day',
  'Club',
  'Notes for Coaches (medical etc.)',
  'Parent / Guardian',
  'Email',
  'Phone',
  'Suburb',
  'Photos OK (Academy)?',
  'Photos OK (Royals)?',
  'Wants Junior Royals News?',
  'Paid $10?',
  'Amount Paid (AUD)',
  'Paid At (Melbourne)',
  'Place',
];

const LP_JR_DAY_CLUB = {
  'lower-plenty': 'Lower Plenty Cricket Club',
  'no-club': 'Not at a club yet',
};

export const lpJrDayClub = (r) => {
  if (r.club_status === 'other-club') return r.club_name ? `Another club: ${r.club_name}` : 'Another club (name not given)';
  return LP_JR_DAY_CLUB[r.club_status] || r.club_status || '';
};

const yesNo = (v) => (v ? 'Yes' : 'No');

export const LP_JR_DAY_FEE_CENTS = 1000;

// Paid summary for one row: the webhook's columns first, Stripe matching second.
export const lpJrDayPaid = (r, pay) => {
  if (r.paid) return { amountCents: r.amount_paid_cents ?? LP_JR_DAY_FEE_CENTS, paidAt: r.paid_at };
  if (pay) return { amountCents: pay.amountCents || 0, paidAt: pay.paidAt };
  return null;
};

export const lpJrDayRow = (r, pay = null) => {
  const paid = lpJrDayPaid(r, pay);
  return [
    r.id || '',
    asText(fmtMelb(r.created_at)),
    r.player_first_name || '',
  r.player_last_name || '',
  asText(r.player_age ?? ''),
  lpJrDayClub(r),
  r.notes || '',
  r.parent_name || '',
  r.email || '',
  asText(r.phone || ''),
  r.suburb || '',
  yesNo(r.photo_consent_academy),
  yesNo(r.photo_consent_royals),
  yesNo(r.marketing_opt_in),
  paid ? 'Yes' : 'NOT PAID',
  paid ? asText(money(paid.amountCents)) : '',
  paid && paid.paidAt ? asText(fmtMelb(paid.paidAt)) : '',
  r.cancelled_at
    ? `CANCELLED ${fmtMelb(r.cancelled_at)} — place given back`
    : paid
      ? 'Booked (paid)'
      : 'Registered, NOT paid — holding one of the 60 places. Chase, or cancel to free it.',
  ];
};

// ── Invitation lists ────────────────────────────────────────
// The invitation-list campaign pages (Andy, 17 Nov 2026) all save to ONE table,
// invitation_list_registrations, with `campaign` = the page's slug
// (src/components/invitation/invitations.js). Each campaign gets its own tab.
// First: 'ravenhall-opening-session' (rramelbourne.com/ravenhall).
// One row = one player put forward. A ROW IS NOT A PLACE and nothing is paid:
// staff choose who is invited (space, then distance from the venue) and set
// `status` on the row in the database.
const INVITATION_TABLE = 'invitation_list_registrations';
//
// extraWorkbookId: a second workbook that gets the same tab on every run. Andy's
// own sheet in the Academy Drive (18 Nov 2026: "set it up in my Rajasthan Royals
// Academy Google Drive ... every 10 minutes"), because the main workbook is not
// shared with him. That sheet must be shared (Editor) with the service account
// in GOOGLE_SERVICE_ACCOUNT_JSON. If it is not, this copy is skipped and logged;
// the main workbook still syncs.
export const INVITATION_TABS = [
  {
    key: 'ravenhall-invitation',
    campaign: 'ravenhall-opening-session',
    extraWorkbookId: '1ggwg6G6DsZylA1dwPhBTKkmy9TluMGllKplk8sF3umg',
  },
];

export const INVITATION_HEADERS = [
  'Registration ID',
  'Registered (Melbourne)',
  'Who Is Attending',
  'Player First Name',
  'Player Last Name',
  'Date of Birth',
  'Age Today',
  'Gender',
  'Cricket Experience',
  'Club',
  'Contact Name',
  'Email',
  'Phone',
  'Lives in Melbourne?',
  'Suburb / City',
  'Postcode',
  'State / Country (if not Melbourne)',
  'Street Address',
  'Notes from Family',
  'Wants Academy News?',
  'Invitation Status',
  'Came From',
];

const INVITATION_EXPERIENCE = {
  new: 'New to cricket',
  social: 'School, backyard or social cricket',
  club: 'Plays for a club',
  representative: 'Representative or Premier level',
};

const INVITATION_STATUS = {
  registered: 'On the list — no decision yet',
  invited: 'INVITED',
  confirmed: 'CONFIRMED — coming',
  declined: 'Declined by family',
  'not-invited': 'Not invited this time',
};

// Whole years between a YYYY-MM-DD date of birth and `now`.
export const invitationAge = (dob, now = new Date()) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dob || '');
  if (!m) return '';
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne' }).format(now).split('-').map(Number);
  let age = today[0] - y;
  if (today[1] < mo || (today[1] === mo && today[2] < d)) age -= 1;
  return age;
};

export const invitationRow = (r, now = new Date()) => {
  const dob = /^(\d{4})-(\d{2})-(\d{2})/.exec(r.player_dob || '');
  return [
    r.id || '',
    asText(fmtMelb(r.created_at)),
    r.attendee_type === 'self' ? 'Themself (adult player)' : 'Their child',
    r.player_first_name || '',
    r.player_last_name || '',
    asText(dob ? `${dob[3]}/${dob[2]}/${dob[1]}` : ''),
    asText(invitationAge(r.player_dob, now)),
    r.player_gender || '',
    INVITATION_EXPERIENCE[r.cricket_experience] || r.cricket_experience || '',
    r.club_name || '',
    r.contact_name || '',
    r.email || '',
    asText(r.phone || ''),
    // "No" always says where, so nobody near Melbourne (Geelong) is passed over (Andy, 18 Nov 2026).
    r.lives_in_melbourne ? 'Yes' : `No — lives in ${[r.suburb, r.country].filter(Boolean).join(', ') || 'place not given'}`,
    r.suburb || '',
    asText(r.postcode || ''),
    r.country || '',
    r.street_address || '',
    r.notes || '',
    yesNo(r.marketing_opt_in),
    INVITATION_STATUS[r.status] || r.status || '',
    [r.utm_source, r.utm_campaign].filter(Boolean).join(' / '),
  ];
};

// ── Payments (Stripe) ───────────────────────────────────────
// Every payment on a configured link, INCLUDING the ones we could not attach to
// a sign-up. An unmatched payment is never dropped — it is listed so a human can
// resolve it, because the alternative is chasing someone who has already paid.
export const PAY_HEADERS = [
  'Stripe Session ID',
  'Paid At (Melbourne)',
  'Payer Name',
  'Payer Email',
  'Amount (AUD)',
  'Paid For',
  'Centre (from payment link)',
  'Matched To',
  'Matched Player',
  'Which Program the Match Belongs To',
];

export const payRow = (p) => ([
  p.sessionId,
  asText(fmtMelb(p.paidAt)),
  p.payerName || '',
  p.payerEmail || '',
  money(p.amountCents),
  PROGRAM_LABELS[p.program] || p.program,
  CENTRE_NAMES[p.centre] || p.centre || '',
  p.matchedId || 'UNMATCHED — no sign-up with this email address',
  p.matchedPlayer || '',
  // Open-trial money and September squad-trial money are the SAME product
  // inside Stripe and cannot be told apart on the payment side. The matched
  // registration's program_type is the only thing that splits them.
  p.matchedProgram || '',
]);

// ============================================================
// The guide tab. Unlike the data tabs this one IS rewritten every run,
// deliberately: it tells people which columns are safe to work in, and when that
// boundary moves a guide frozen at first-write would quietly send someone to put
// their notes in a column the sync overwrites. Generated documentation, not a
// scratchpad — keep your own notes on the data tabs.
// ============================================================
export const guideLines = (linkLines = [], counts = {}) => {
  const safeCol = (headers) => colLetter(headers.length);
  return [
    ['RRA — Program Sign-Ups — how this sheet works'],
    [''],
    ['This sheet fills itself in automatically, every 10 minutes, from the registration'],
    ['forms on rramelbourne.com and from Stripe. You do not need to add anyone by hand —'],
    ['a new sign-up appears on its own within 10 minutes, and so does a payment.'],
    [''],
    ['THE PROGRAM TABS — one per program on the "Register" panel on the home page'],
    [''],
    [`"${PROGRAM_LABELS['open-trial']}" — the open age T20 trial for players 16 to 25 at`],
    ['  rramelbourne.com/performance-squads-open-trial. $30 per player, per session,'],
    ['  paid through Stripe when they book. This is the only program on this sheet that'],
    [`  takes money online. Currently ${counts.openTrial ?? 0} sign-ups.`],
    [''],
    [`"${PROGRAM_LABELS['spin-club']}" — spin bowlers 10 to 25 who signed up before 1 Jan 2027.`],
    ['  Since then rramelbourne.com/spin-club only takes interest, and those families are'],
    [`  in the Home Leads dashboard, not on this tab. Currently ${counts.spinClub ?? 0} sign-ups.`],
    [''],
    [`"${PROGRAM_LABELS['sid-juniors']}" — the junior sessions with Siddhartha Lahiri for`],
    ['  players 8 to 16 at rramelbourne.com/sid-juniors. These are BOOKING REQUESTS:'],
    ['  the details are saved, no money has been taken and no place is held. Someone'],
    ['  has to come back to each family and confirm. If a Stripe payment link is added'],
    [`  to the page later, payments start appearing here on their own. Currently ${counts.sidJuniors ?? 0}.`],
    [''],
    [`"${PROGRAM_LABELS['jr-term4']}" — families who have entered or booked for Term 4 at`],
    ['  rramelbourne.com/junior-royals. From 19 Oct 2026 a Wednesday booking is paid through'],
    ['  Stripe: the PAYMENT column says PAID or NOT PAID. Only PAID rows have a place.'],
    [`  Older entries paid nothing and hold no place. Currently ${counts.jrTerm4 ?? 0} rows.`],
    [''],
    ['  READ THE "RUNNING IN TERM 4?" COLUMN BEFORE YOU RING ANYONE.'],
    ['  Term 4 runs at Mickleham on MONDAYS (26 October to 14 December) and at the Elite'],
    ['  Cricket Centre in Cranbourne North on WEDNESDAYS (28 October to 16 December),'],
    ['  one hour a week. The group is set by age: ages 7 to 9 train 5:00pm to 6:00pm,'],
    ['  ages 10 to 12 train 6:00pm to 7:00pm. The "Group and Time" column shows each'],
    ['  player\'s group, as the family saw it on the form before paying or asking.'],
    [''],
    ['  A "HALLAM" ROW STILL HAS A PROGRAM — AT A NEW VENUE. The south-east program'],
    ['  has moved from Hallam to the Elite Cricket Centre in Cranbourne North. Those'],
    ['  families are not stranded, but they entered expecting Hallam and need to be'],
    ['  told where to turn up before 28 October. Their row says so.'],
    [''],
    [`  Williamstown is the real gap: ${counts.jrTerm4Closed ?? 0} entries on this tab picked it, and there`],
    ['  is no Term 4 program there. Those families have not been told. Do not promise'],
    ['  them a place, and do not offer them another centre off your own bat —'],
    ['  Williamstown to either Term 4 centre is a long way across Melbourne. Ask Alex'],
    ['  what those families should be told.'],
    [''],
    ['  A DIFFERENT NIGHT (STANDBY). A family who can\'t make their centre\'s night can ask'],
    ['  for another one on the form. Those rows say "STANDBY" in "Running in Term 4?" and'],
    ['  "Asked for <day> instead" in "Night They Chose". Nothing is paid and no place is'],
    ['  held: the night they asked for is not running. Filter "Running in Term 4?" for'],
    ['  STANDBY to count how many families want each night, and in which group.'],
    [''],
    [`"${PROGRAM_LABELS['lp-jr-day']}" — Junior Royals are coming to Lower Plenty: a morning at Lower Plenty Cricket`],
    ['  Club, Sunday 25 October 2026, 9:00 to 11:00am, players aged 7 to 12, from'],
    ['  rramelbourne.com/lower-plenty-junior-royals-day. $10 per player (incl. GST), paid by'],
    ['  card through Stripe straight after the form. A player\'s place is booked once the'],
    ['  "Paid $10?" column says Yes. 60 places; the form stops itself when 60 people have'],
    [`  registered and at 9pm on Friday 23 October. Currently ${counts.lpJrDay ?? 0} registered`],
    [`  (cancelled ones not counted), ${counts.lpJrDayPaid ?? 0} of them paid.`],
    ['  An unpaid row still holds one of the 60 places. Chase the family, or cancel the row'],
    ['  in the database (cancelled_at) so the place frees up — deleting it here does nothing.'],
    ['  Read the Notes column before the day: it holds medical details.'],
    [`"${PROGRAM_LABELS['power-league']}" — players 10 to 25 nominated for the Power League T20 game on`],
    ['  Sunday 25 October, 12pm to 7pm, at Montmorency Park (rramelbourne.com/power-league). Games start'],
    ['  at 12pm or 3pm. Nominations close Tuesday 20 October, 9pm; picked players are told by'],
    ['  Wednesday 21 October, 9pm. A NOMINATION'],
    ['  IS NOT A PLACE: nothing is paid until a picked player pays the $35 incl. GST link we send.'],
    [`  Sort by "Highest Weekend Level" and age to pick the sides. Currently ${counts.powerLeague ?? 0} nominations.`],
    [''],
    [`"${PROGRAM_LABELS['ravenhall-invitation']}" — players put forward for the exclusive opening session of the`],
    ["  Rajasthan Royals Academy in Ravenhall, Melbourne's West (rramelbourne.com/ravenhall). One row = one player."],
    ['  A ROW IS NOT A PLACE and nothing is paid: invitations go out based on space and how close the'],
    ['  family lives to Ravenhall. Sort by Postcode and Age Today to choose. "Invitation Status" comes from'],
    [`  the database (status), so changing it here does nothing. Currently ${counts.ravenhallInvitation ?? 0} on the list.`],
    [''],
    [`"${PROGRAM_LABELS['tour-interest']}" — players who want to go on an India tour, from`],
    ['  rramelbourne.com/tours. An expression of interest, not a booking: nothing has'],
    ['  been paid and no place is held.'],
    [''],
    [`  THIS TAB STARTS AT 1 SEPTEMBER 2026. Currently ${counts.tour ?? 0} entries. A further`],
    [`  ${counts.tourBeforeCutoff ?? 0} people registered interest before that date and are NOT shown here —`],
    ['  almost all of them through the older India Tour 2026 EOI form, which closed on'],
    ['  10 August 2026. Nothing has been deleted: those entries are still in the'],
    ['  database and can be put back on this tab whenever you want them.'],
    [''],
    [`"${PAYMENTS_TAB.replace(DNE, '')}" — every payment Stripe has taken on these programs,`],
    ['  including any we could NOT match to a sign-up.'],
    [''],
    ['WHY EVERY TAB SAYS "DO NOT EDIT"'],
    [''],
    ['Every tab here is filled in by the automation, so each one is named'],
    ['"... — DO NOT EDIT". That warning is about the AUTOMATIC COLUMNS, not the whole'],
    ['sheet — there is a safe place to work, and it is right below. Google will also'],
    ['warn you if you start typing into an automatic column; that warning is real, and'],
    ['clicking through it means your typing is replaced within 10 minutes.'],
    [''],
    ['WHERE YOU CAN WORK SAFELY'],
    [''],
    ['On each tab, everything up to and including the last automatic column is'],
    ['rewritten by the update. The first column AFTER it is yours and is never'],
    ['touched — put notes, follow-up status and decisions there. It is labelled'],
    ['"YOUR NOTES — SAFE TO EDIT" so you can find it. Per tab, your first safe column is:'],
    [''],
    [`  ${PROGRAM_LABELS['open-trial']}: column ${safeCol(OPEN_TRIAL_HEADERS)} onwards`],
    [`  ${PROGRAM_LABELS['spin-club']}: column ${safeCol(SPIN_CLUB_HEADERS)} onwards`],
    [`  ${PROGRAM_LABELS['sid-juniors']}: column ${safeCol(SID_HEADERS)} onwards`],
    [`  ${PROGRAM_LABELS['jr-term4']}: column ${safeCol(JR_TERM4_HEADERS)} onwards`],
    [`  ${PROGRAM_LABELS['lp-jr-day']}: column ${safeCol(LP_JR_DAY_HEADERS)} onwards`],
    [`  ${PROGRAM_LABELS['power-league']}: column ${safeCol(POWER_LEAGUE_HEADERS)} onwards`],
    [`  ${PROGRAM_LABELS['ravenhall-invitation']}: column ${safeCol(INVITATION_HEADERS)} onwards`],
    [`  ${PROGRAM_LABELS['tour-interest']}: column ${safeCol(TOUR_HEADERS)} onwards`],
    [`  Payments (Stripe): column ${safeCol(PAY_HEADERS)} onwards`],
    [''],
    ['This guide tab is the one exception: it is rewritten in full every time, so do'],
    ['not keep anything here at all.'],
    [''],
    ['You can sort, filter, colour and hide rows freely. Rows are matched by the ID in'],
    ['column A, not by position, so your notes stay attached to the right person.'],
    [''],
    ['HOW "PAID" IS WORKED OUT'],
    [''],
    ['SPIN CLUB was sold as a weekly subscription ($60) from 27 Nov 2026 to 1 Jan 2027. Its Payment'],
    ['column shows Subscribed / Paused / PAYMENT FAILED / Cancelled and the weeks paid,'],
    ['straight from the Stripe webhook. Older Spin Club rows paid per night and are not tracked.'],
    [''],
    ['The Open Trial and the Lower Plenty Junior Royals Day charge online; Junior Royals'],
    ['Term 4 and Tour Interest take no money at all, and the junior sessions'],
    ['with Sid are booking requests. The Lower Plenty $10 is matched to the exact'],
    ['registration it was paid for. The Open Trial fee is $30 per player, per'],
    ['session, taken through a Stripe payment link. Stripe does not tell our website'],
    ['when someone pays, so this sheet asks Stripe directly and matches a payment to a'],
    ['player BY EMAIL ADDRESS.'],
    [''],
    ['That means: if a parent registers with one email address and pays with a'],
    ['different one, the player shows as not paid, and the payment appears on the'],
    ['Payments tab marked UNMATCHED. It is not lost — it just needs a human to connect'],
    ['the two. Check the Payments tab before chasing anyone for money.'],
    [''],
    ['The Open Trial uses the SAME Stripe links as the September Performance Squads'],
    ['trials, so both kinds of payment show on the Payments tab. The last column says'],
    ['which program the matched sign-up belongs to, so you can tell them apart.'],
    [''],
    ['ARE THE PAYMENT BUTTONS WORKING?'],
    [''],
    ['Checked automatically every time this sheet updates, straight from Stripe:'],
    [''],
    ...(linkLines.length ? linkLines.map((l) => [`  ${l}`]) : [['  (no payment links configured)']]),
    [''],
    ['If any line above does not say "working", the Pay button for that centre and'],
    ['session count is not taking money. Tell Alex — the fix is in Stripe, not here.'],
    [''],
    ['IF A ROW LOOKS WRONG'],
    [''],
    ['The sheet mirrors what the person typed into the form. If a detail is wrong, it'],
    ['was entered wrong — correct it in your own columns, or ask for it to be fixed at'],
    ['the source. Deleting a row here does not delete the sign-up; it comes back on'],
    ['the next update.'],
  ];
};

async function ensureGuideTab(sheets, spreadsheetId, linkLines, counts) {
  const created = await ensureTab(sheets, spreadsheetId, GUIDE_TAB);
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${GUIDE_TAB}!A1`,
    valueInputOption: 'RAW',
    requestBody: { values: guideLines(linkLines, counts) },
  });
  try {
    await ensureProtectedRange(
      sheets, spreadsheetId, GUIDE_TAB, null,
      'This whole tab is rewritten automatically on every update. Anything you type here is replaced.',
    );
  } catch (err) {
    console.warn('sync-program-signups: could not protect the guide tab:', err.message);
  }
  return created ? 'created' : 'refreshed';
}

// ============================================================
// Where the workbook id comes from. Env wins (an operator override); otherwise
// the holiday_program_sheets config row, so the target can be repointed with one
// SQL update and no redeploy.
// ============================================================
export async function resolveWorkbookId(sb) {
  if (process.env.PROGRAM_SIGNUPS_SHEET_ID) {
    return { id: process.env.PROGRAM_SIGNUPS_SHEET_ID, from: 'env' };
  }
  const { data, error } = await sb
    .from('holiday_program_sheets')
    .select('workbook_id')
    .eq('source_table', SOURCE_TABLE)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  if (!data?.workbook_id) return { id: null, from: 'none' };
  return { id: data.workbook_id, from: 'holiday_program_sheets' };
}

// ============================================================
// The whole job.
// ============================================================
export async function reconcileProgramSignups(sheets, spreadsheetId, sb = null, stripe = null) {
  sb = sb || getSupabase();
  stripe = stripe || getStripe();

  // ── Read every source. Ordered oldest-first so allocation is deterministic.
  //
  // Every select is explicitly bounded. PostgREST silently caps an unbounded
  // select at 1,000 rows and returns 200 OK, so a table crossing that line
  // would quietly stop putting people on a coach's tab with nothing to show it
  // had happened. ROW_CAP is well above any of these (240 in
  // performance_squad_leads at 30 Sep 2026) and hitting it is logged loudly.
  const [squadLeads, spinClub, sidBookings, tourApps, tourEois, jrTerm4, lpJrDayRaw, powerLeague, invitationsRaw, spinSubsRaw, eliteRaw] = await Promise.all([
    // ALL performance_squad_leads, not just the open-trial ones: payments are
    // allocated across the whole table so this workbook and the Performance
    // Squads workbook can never disagree about who has paid. Filtered down to
    // open-trial rows only after allocation.
    sb.from('performance_squad_leads').select('*').order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from('applications').select('*').eq('program_type', SPIN_CLUB_PROGRAM).order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from('match_registrations').select('*').like('match_slug', `${SID_SLUG_PREFIX}%`).order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from('applications').select('*').eq('source', TOUR_SOURCE).order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from('india_tour_2026_eoi').select('*').order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from(JR_TERM4_TABLE).select('*').order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from(LP_JR_DAY_TABLE).select('*').order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from('applications').select('*').eq('program_type', POWER_LEAGUE_PROGRAM).eq('is_test', false).order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from(INVITATION_TABLE).select('*').order('created_at', { ascending: true }).limit(ROW_CAP),
    sb.from('v_spin_club_members').select('*').limit(ROW_CAP),
    sb.from(ELITE_TABLE).select('*').order('created_at', { ascending: true }).limit(ROW_CAP),
  ]);
  // Spin Club subscriptions (27 Nov 2026). Missing view → payment column falls
  // back to words; the rest of the sync is untouched.
  const spinSubs = spinSubsRaw.error
    ? (console.warn(`sync-program-signups: v_spin_club_members unavailable (${spinSubsRaw.error.code}) — Spin Club payment column uses words only`), [])
    : (spinSubsRaw.data || []);
  const spinSubsByApp = new Map(spinSubs.filter((s) => s.application_id).map((s) => [s.application_id, s]));
  const spinSubsByEmail = new Map(spinSubs.filter((s) => s.parent_email).map((s) => [String(s.parent_email).toLowerCase(), s]));
  // The newest source: if its table is ever missing (a fresh database, a
  // rename), the other tabs must still sync. Every other error still throws.
  const lpJrDay = lpJrDayRaw.error && ['42P01', 'PGRST205'].includes(lpJrDayRaw.error.code)
    ? (console.warn(`sync-program-signups: ${LP_JR_DAY_TABLE} not found — tab skipped this run`), { data: [], error: null, missing: true })
    : lpJrDayRaw;
  // Same rule for the invitation lists: a missing table skips its tabs, nothing else.
  const invitations = invitationsRaw.error && ['42P01', 'PGRST205'].includes(invitationsRaw.error.code)
    ? (console.warn(`sync-program-signups: ${INVITATION_TABLE} not found — tabs skipped this run`), { data: [], error: null, missing: true })
    : invitationsRaw;
  // Elite Program 2027: a missing table skips its tab, nothing else.
  const elite = eliteRaw.error && ['42P01', 'PGRST205'].includes(eliteRaw.error.code)
    ? (console.warn(`sync-program-signups: ${ELITE_TABLE} not found — tab skipped this run`), { data: [], error: null, missing: true })
    : eliteRaw;
  const sources = {
    performance_squad_leads: squadLeads,
    'applications (Spin Club)': spinClub,
    'match_registrations (Sid)': sidBookings,
    'applications (Tour)': tourApps,
    india_tour_2026_eoi: tourEois,
    jr_term4_waitlist: jrTerm4,
    [LP_JR_DAY_TABLE]: lpJrDay,
    'applications (Power League)': powerLeague,
    [INVITATION_TABLE]: invitations,
    [ELITE_TABLE]: elite,
  };
  for (const [name, r] of Object.entries(sources)) {
    if (r.error) throw r.error;
    if ((r.data || []).length >= ROW_CAP) {
      console.error(
        `sync-program-signups: ${name} returned ${r.data.length} rows, at or above the `
        + `${ROW_CAP} cap. People are being LEFT OFF the sheet. Raise ROW_CAP or page the read.`,
      );
    }
  }

  // ── Stripe, from a month before the earliest record on a paying program.
  // Comfortably covers anyone who paid before finishing the form.
  const payingRecords = [...(squadLeads.data || []), ...(sidBookings.data || []), ...(lpJrDay.data || [])];
  const earliest = payingRecords.length
    ? Math.min(...payingRecords.map((r) => new Date(r.created_at).getTime()))
    : Date.now();
  const sinceUnix = Math.floor((earliest - 30 * 24 * 3600 * 1000) / 1000);
  const { payments, health } = await fetchPayments(stripe, sinceUnix);
  const linkLines = describeLinkHealth(health);
  if (health.missing.length || health.inactive.length) {
    console.warn('sync-program-signups: payment link problem —', JSON.stringify({
      missing: health.missing, inactive: health.inactive,
    }));
  }

  // Allocate each program's payments against that program's own records only, so
  // a Sid payment can never be credited to an open-trial booking.
  const byProgram = (key) => payments.filter((p) => p.program === key);
  const openTrialAlloc = allocatePayments(squadLeads.data, byProgram('open-trial'));
  const sidAlloc = allocatePayments(sidBookings.data, byProgram('sid-juniors'));
  const lpAlloc = allocateLpJrDay(lpJrDay.data, byProgram('lp-jr-day'));

  const paidById = new Map([...openTrialAlloc.byRecordId, ...sidAlloc.byRecordId, ...lpAlloc.byRecordId]);
  const matchByPayment = new Map([...openTrialAlloc.recordByPayment, ...sidAlloc.recordByPayment, ...lpAlloc.recordByPayment]);

  // ── Build each tab.
  const openTrialLeads = (squadLeads.data || []).filter((r) => r.program_type === OPEN_TRIAL_PROGRAM);

  const tabs = [
    {
      key: 'open-trial',
      headers: OPEN_TRIAL_HEADERS,
      rows: openTrialLeads.map((r) => openTrialRow(r, paidById.get(r.id) || null)),
    },
    {
      key: 'spin-club',
      headers: SPIN_CLUB_HEADERS,
      rows: (spinClub.data || []).map((r) => spinClubRow(r, spinSubsByApp, spinSubsByEmail)),
    },
    {
      key: 'sid-juniors',
      headers: SID_HEADERS,
      rows: (sidBookings.data || []).map((r) => sidRow(r, paidById.get(r.id) || null)),
    },
    {
      key: 'jr-term4',
      headers: JR_TERM4_HEADERS,
      rows: (jrTerm4.data || []).map(jrTerm4Row),
    },
    ...(lpJrDay.missing ? [] : [{
      key: 'lp-jr-day',
      headers: LP_JR_DAY_HEADERS,
      rows: (lpJrDay.data || []).map((r) => lpJrDayRow(r, paidById.get(r.id) || null)),
    }]),
    {
      key: 'power-league',
      headers: POWER_LEAGUE_HEADERS,
      rows: (powerLeague.data || []).map(powerLeagueRow),
    },
    ...(elite.missing ? [] : [{
      key: 'elite-program-2027',
      headers: ELITE_HEADERS,
      // Every started booking, so the team can follow up anyone who stopped at payment.
      rows: (elite.data || []).map(eliteRow),
    }]),
    ...(invitations.missing ? [] : INVITATION_TABS.map((t) => ({
      key: t.key,
      headers: INVITATION_HEADERS,
      rows: (invitations.data || []).filter((r) => r.campaign === t.campaign).map((r) => invitationRow(r)),
    }))),
    {
      key: 'tour-interest',
      headers: TOUR_HEADERS,
      rows: [
        ...(tourApps.data || []).filter((r) => isTourEntryInWindow(r.created_at)).map(tourRowFromApplication),
        ...(tourEois.data || []).filter((r) => isTourEntryInWindow(r.created_at)).map(tourRowFromEoi),
      ],
    },
  ];

  const tabResults = [];
  for (const t of tabs) {
    tabResults.push(await reconcileTab(
      sheets, spreadsheetId, tabName(t.key), t.headers, t.rows, SAFE_COL_LABEL,
    ));
  }

  // ── Invitation lists also go to their own workbook, where one is set. Never
  // allowed to break the main sync: a sheet that is not shared with the service
  // account is logged and skipped.
  const extraCopies = [];
  if (!invitations.missing) {
    for (const t of INVITATION_TABS.filter((x) => x.extraWorkbookId)) {
      try {
        const rows = (invitations.data || []).filter((r) => r.campaign === t.campaign).map((r) => invitationRow(r));
        const res = await reconcileTab(sheets, t.extraWorkbookId, tabName(t.key), INVITATION_HEADERS, rows, SAFE_COL_LABEL);
        extraCopies.push({ key: t.key, workbook: t.extraWorkbookId, ok: true, ...res });
      } catch (err) {
        console.warn(`sync-program-signups: could not write ${t.key} to workbook ${t.extraWorkbookId}:`, err.message);
        extraCopies.push({ key: t.key, workbook: t.extraWorkbookId, ok: false, error: err.message });
      }
    }
  }

  // ── Payments tab, including unmatched, which is the whole point of listing it.
  const payRows = payments.map((p) => {
    const hit = matchByPayment.get(p.sessionId);
    return payRow({
      ...p,
      matchedId: hit?.id || null,
      matchedPlayer: hit?.player || '',
      matchedProgram: hit?.program || '',
    });
  });
  const payResult = await reconcileTab(
    sheets, spreadsheetId, PAYMENTS_TAB, PAY_HEADERS, payRows, SAFE_COL_LABEL,
  );

  const guide = await ensureGuideTab(sheets, spreadsheetId, linkLines, {
    openTrial: openTrialLeads.length,
    spinClub: (spinClub.data || []).length,
    sidJuniors: (sidBookings.data || []).length,
    tour: [...(tourApps.data || []), ...(tourEois.data || [])]
      .filter((r) => isTourEntryInWindow(r.created_at)).length,
    tourBeforeCutoff: [...(tourApps.data || []), ...(tourEois.data || [])]
      .filter((r) => !isTourEntryInWindow(r.created_at)).length,
    jrTerm4: (jrTerm4.data || []).length,
    lpJrDay: (lpJrDay.data || []).filter((r) => !r.cancelled_at).length,
    lpJrDayPaid: (lpJrDay.data || []).filter((r) => !r.cancelled_at && lpJrDayPaid(r, paidById.get(r.id) || null)).length,
    powerLeague: (powerLeague.data || []).length,
    ravenhallInvitation: (invitations.data || []).filter((r) => r.campaign === 'ravenhall-opening-session').length,
    jrTerm4Closed: (jrTerm4.data || [])
      .filter((r) => !JR_TERM4_CENTRES[r.preferred_centre]).length,
  });

  await sb
    .from('holiday_program_sheets')
    .update({ last_synced_at: new Date().toISOString() })
    .eq('source_table', SOURCE_TABLE);

  return {
    programs: tabResults,
    extraCopies,
    payments: {
      ...payResult,
      stripePaymentsFound: payments.length,
      paymentLinks: { working: health.ids.size, missing: health.missing, inactive: health.inactive },
      unmatched: payRows.filter((r) => String(r[7]).startsWith('UNMATCHED')).length,
    },
    guide,
  };
}

// Authorise: a Vercel Cron call (shared CRON_SECRET) or an active dashboard
// admin (JWT). Same contract as sync-performance-squads.js / sync-pgp-leads.js.
async function authorise(req) {
  const authz = req.headers.authorization || '';
  const token = authz.startsWith('Bearer ') ? authz.slice(7) : null;
  if (token && process.env.CRON_SECRET && token === process.env.CRON_SECRET) return 'cron';
  if (!token) throw new Error('unauthorized');
  const sb = getSupabase();
  const { data: { user } = {}, error } = await sb.auth.getUser(token);
  if (error || !user?.email) throw new Error('unauthorized');
  const { data: admin } = await sb
    .from('dashboard_users')
    .select('email')
    .eq('email', user.email)
    .eq('active', true)
    .maybeSingle();
  if (!admin) throw new Error('forbidden');
  return user.email;
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    await authorise(req);
  } catch (e) {
    return res.status(e.message === 'forbidden' ? 403 : 401).json({ error: e.message });
  }

  let sb;
  try {
    sb = getSupabase();
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }

  let workbook;
  try {
    workbook = await resolveWorkbookId(sb);
  } catch (err) {
    return res.status(500).json({ error: `workbook lookup failed: ${err.message}` });
  }
  if (!workbook.id) {
    return res.status(503).json({
      error: 'No Program Sign-Ups workbook configured. Create the workbook in Alex\'s own '
        + 'Drive, share it to the sync service account as Editor, then add a '
        + `holiday_program_sheets row with source_table='${SOURCE_TABLE}' and workbook_id set, `
        + 'or set PROGRAM_SIGNUPS_SHEET_ID.',
    });
  }

  let sheets;
  try {
    sheets = getSheets();
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }

  try {
    const result = await reconcileProgramSignups(sheets, workbook.id);
    return res.status(200).json({ ok: true, workbook: workbook.from, programSignups: result });
  } catch (err) {
    console.error('sync-program-signups: reconcile failed:', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
}
