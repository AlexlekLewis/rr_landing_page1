// Tests for the Program Sign-Ups sheet sync. These cover the parts that have
// actually broken in this codebase before: number/text coercion in Sheets, rows
// looking "changed" on every run, payments being attached to the wrong person
// (or silently dropped), and a tab quietly emptying because a program
// identifier drifted away from the form that writes it.
import { describe, it, expect } from 'vitest';
import {
  OPEN_TRIAL_HEADERS,
  SPIN_CLUB_HEADERS,
  SID_HEADERS,
  TOUR_HEADERS,
  PAY_HEADERS,
  PROGRAM_LABELS,
  PROGRAM_PAYMENT_LINKS,
  openTrialRow,
  spinClubRow,
  sidRow,
  sidCentre,
  tourRowFromApplication,
  tourRowFromEoi,
  payRow,
  paymentCheck,
  JR_TERM4_HEADERS,
  jrTerm4Row,
  POWER_LEAGUE_HEADERS,
  powerLeagueRow,
  jrTerm4CentreStatus,
  LP_JR_DAY_HEADERS,
  lpJrDayRow,
  INVITATION_HEADERS,
  invitationRow,
  invitationAge,
  lpJrDayClub,
  allocateLpJrDay,
  isTourEntryInWindow,
  allocatePayments,
  describeLinkHealth,
  guideLines,
} from './sync-program-signups.js';
import { sameRow, colLetter } from './_lib/sheetReconcile.js';

// ------------------------------------------------------------
// Fixtures, shaped like the real rows these tables hold.
// ------------------------------------------------------------
// Shaped like a row src/components/power-league/PLForm.jsx writes.
const plNom = (over = {}) => ({
  id: 'pl-1',
  created_at: '2026-10-19T09:30:00.000Z',
  first_name: 'Sample',
  last_name: 'Player',
  dob: '2012-03-04',
  age: 14,
  email: 'parent@example.com',
  phone: '0412345678',
  club: 'Sample CC',
  experience_level: 'Junior club cricket (Under 10 to Under 18)',
  history: 'Under 14 Division 1',
  cricket_type: 'Spin bowler',
  parent1_name: 'Sample Parent',
  accept_social_media: true,
  bio: 'Nominated for Power League, Sunday 25 October\n\nPlays: Spin bowler\n\nMedical or injuries: Asthma\n\nAlso wants to hear about Performance Squad trials: yes\n\nNotes: Bowls leg spin',
  ...over,
});

const trialLead = (over = {}) => ({
  id: 'oa-1',
  created_at: '2026-09-29T02:25:48.705Z',
  player_name: 'Sample Player',
  player_age: '19',
  parent_name: '',
  email: 'Player@Example.com',
  phone: '0412345678',
  club: 'Sample CC',
  preferred_centre: 'south-east-melbourne',
  program_type: 'performance-squads-open-age-2026',
  trial_sessions: 1,
  trial_session_dates: ['oa-2026-10-04'],
  ...over,
});

const spinLead = (over = {}) => ({
  id: 'sc-1',
  created_at: '2026-09-27T07:59:11.746Z',
  first_name: 'Aarav',
  last_name: 'Bhatia',
  age: 13,
  email: 'parent@example.com',
  phone: '0478603260',
  club: null,
  parent1_name: 'Mohit Bhatia',
  cricket_type: 'Leg spin',
  experience_level: 'Yes — I am in a Performance Squad',
  location: 'south',
  program: 'Spin Club South',
  bio: 'Intends to accept an offer if selected: yes',
  ...over,
});

const sidBooking = (over = {}) => ({
  id: 'sid-1',
  created_at: '2026-09-30T07:17:19.011Z',
  match_slug: 'sid-juniors-2026-10-04-cranbourne-north-request',
  match_name: 'Junior session with Siddhartha Lahiri, Sun 4 Oct 2026, Cranbourne North',
  player_name: 'Junior Player',
  player_age: 11,
  parent_name: 'A Parent',
  email: 'parent@example.com',
  phone: '0400000000',
  club: 'Sample CC',
  notes: null,
  accept_social_media: true,
  amount: null,
  ...over,
});

const jrT4 = (over = {}) => ({
  id: 'jr-1',
  created_at: '2026-09-28T02:00:00.000Z',
  player_name: 'Junior Player',
  player_age: 9,
  parent_name: 'A Parent',
  parent_email: 'parent@example.com',
  parent_phone: '0400111222',
  preferred_centre: 'mickleham',
  preferred_day: 'wednesday',
  ...over,
});

const lpReg = (over = {}) => ({
  id: 'lp-1',
  created_at: '2026-10-17T00:30:00.000Z',
  player_first_name: 'Junior',
  player_last_name: 'Player',
  player_age: 9,
  club_status: 'lower-plenty',
  club_name: 'Lower Plenty Cricket Club',
  notes: 'Asthma — carries a puffer',
  parent_name: 'A Parent',
  email: 'parent@example.com',
  phone: '0400111222',
  suburb: 'Montmorency',
  photo_consent_academy: true,
  photo_consent_royals: false,
  marketing_opt_in: true,
  cancelled_at: null,
  ...over,
});

const payment = (over = {}) => ({
  sessionId: 'cs_test_1',
  paidAt: '2026-09-29T03:00:00.000Z',
  payerName: 'A Payer',
  payerEmail: 'Player@Example.com',
  amountCents: 3000,
  program: 'open-trial',
  centre: 'south-east-melbourne',
  sessions: 1,
  ...over,
});

const invite = (over = {}) => ({
  id: 'inv-1', created_at: '2026-11-18T01:00:00.000Z', campaign: 'ravenhall-opening-session',
  attendee_type: 'child', player_first_name: 'Arjun', player_last_name: 'Sharma', player_dob: '2014-03-02',
  cricket_experience: 'club', club_name: 'Caroline Springs CC', contact_name: 'Priya Sharma',
  email: 'priya@example.com', phone: '0400111222', lives_in_australia: true, lives_in_melbourne: true,
  country: 'Australia', suburb: 'Caroline Springs', postcode: '3023', status: 'registered',
  ...over,
});

// ------------------------------------------------------------
// Program identifiers. A tab that silently empties is the worst failure here,
// because it looks exactly like "nobody has signed up".
// ------------------------------------------------------------
describe('program identifiers', () => {
  it('every program has a label and a payment-link entry, even an empty one', () => {
    for (const key of Object.keys(PROGRAM_LABELS)) {
      expect(PROGRAM_PAYMENT_LINKS[key], `no payment-link entry for ${key}`).toBeDefined();
    }
    for (const key of Object.keys(PROGRAM_PAYMENT_LINKS)) {
      expect(PROGRAM_LABELS[key], `no label for ${key}`).toBeTruthy();
    }
  });

  it('only the open trial takes money online today', () => {
    // If this fails, a payment link was added — good. Update the guide tab's
    // "Only the Open Trial charges anything online" line in the same change.
    expect(Object.keys(PROGRAM_PAYMENT_LINKS['open-trial'])).toHaveLength(4);
    expect(Object.keys(PROGRAM_PAYMENT_LINKS['spin-club'])).toHaveLength(0);
    expect(Object.keys(PROGRAM_PAYMENT_LINKS['sid-juniors'])).toHaveLength(0);
    expect(Object.keys(PROGRAM_PAYMENT_LINKS['tour-interest'])).toHaveLength(0);
  });
});

// ------------------------------------------------------------
// Row shape. A row longer or shorter than its header block writes into, or
// leaves a gap in, somebody's notes column.
// ------------------------------------------------------------
describe('row width matches its header block', () => {
  it.each([
    ['open trial', openTrialRow(trialLead(), null), OPEN_TRIAL_HEADERS],
    ['spin club', spinClubRow(spinLead()), SPIN_CLUB_HEADERS],
    ['sid juniors', sidRow(sidBooking(), null), SID_HEADERS],
    ['tour (page)', tourRowFromApplication({ id: 't1' }), TOUR_HEADERS],
    ['tour (old EOI)', tourRowFromEoi({ id: 't2' }), TOUR_HEADERS],
    ['jr term 4', jrTerm4Row(jrT4()), JR_TERM4_HEADERS],
    ['lower plenty jr day', lpJrDayRow(lpReg()), LP_JR_DAY_HEADERS],
    ['power league', powerLeagueRow(plNom()), POWER_LEAGUE_HEADERS],
    ['invitation list', invitationRow(invite()), INVITATION_HEADERS],
    ['payments', payRow(payment()), PAY_HEADERS],
  ])('%s', (_name, row, headers) => {
    expect(row).toHaveLength(headers.length);
  });
});

// ------------------------------------------------------------
// Sheets coercion. A phone number that loses its leading 0, or an age that
// renders as a 1900s date, is the bug this codebase keeps re-learning.
// ------------------------------------------------------------
describe('text coercion', () => {
  it('keeps the leading zero on a phone number', () => {
    const row = openTrialRow(trialLead(), null);
    expect(row[OPEN_TRIAL_HEADERS.indexOf('Phone')]).toBe("'0412345678");
  });

  it('writes age as text so Sheets cannot date-format it', () => {
    const row = openTrialRow(trialLead(), null);
    expect(row[OPEN_TRIAL_HEADERS.indexOf('Age')]).toBe("'19");
  });

  it('writes a date of birth as text', () => {
    const row = tourRowFromApplication({ id: 't1', dob: '2009-12-25' });
    expect(row[TOUR_HEADERS.indexOf('Date of Birth')]).toBe("'2009-12-25");
  });

  it('a row read back from Sheets without its apostrophes is still "unchanged"', () => {
    // This is what made an earlier sync rewrite every row on every run.
    const built = openTrialRow(trialLead(), null);
    const asSheetsReturnsIt = built.map((c) => (String(c).startsWith("'") ? String(c).slice(1) : c));
    expect(sameRow(asSheetsReturnsIt, built, OPEN_TRIAL_HEADERS.length)).toBe(true);
  });
});

// ------------------------------------------------------------
// Open trial
// ------------------------------------------------------------
describe('open trial rows', () => {
  it('turns a session id into something a coach can read', () => {
    const row = openTrialRow(trialLead(), null);
    expect(row[OPEN_TRIAL_HEADERS.indexOf('Session Dates')]).toBe('Sun 4 Oct, 1:00-2:30 PM (Cranbourne North)');
    expect(row[OPEN_TRIAL_HEADERS.indexOf('Centre')]).toBe('Cranbourne North');
  });

  it('shows an unknown session id rather than hiding it', () => {
    const row = openTrialRow(trialLead({ trial_session_dates: ['oa-2027-01-01'] }), null);
    expect(row[OPEN_TRIAL_HEADERS.indexOf('Session Dates')]).toBe('oa-2027-01-01');
  });

  it('charges $30 a session and says who has not paid', () => {
    const unpaid = openTrialRow(trialLead(), null);
    expect(unpaid[OPEN_TRIAL_HEADERS.indexOf('Fee Due (AUD)')]).toBe('$30.00');
    expect(unpaid[OPEN_TRIAL_HEADERS.indexOf('Paid in Stripe?')]).toBe('No');
    expect(unpaid[OPEN_TRIAL_HEADERS.indexOf('Payment Check')]).toBe('Not paid yet');

    const paid = openTrialRow(trialLead(), { amountCents: 3000, paidAt: '2026-09-29T03:00:00.000Z' });
    expect(paid[OPEN_TRIAL_HEADERS.indexOf('Paid in Stripe?')]).toBe('Yes');
    expect(paid[OPEN_TRIAL_HEADERS.indexOf('Amount Paid (AUD)')]).toBe('$30.00');
    expect(paid[OPEN_TRIAL_HEADERS.indexOf('Payment Check')]).toBe('OK');
  });
});

describe('paymentCheck', () => {
  it('never tells anyone to chase a family that has overpaid for a sibling', () => {
    const msg = paymentCheck(3000, { amountCents: 6000 });
    expect(msg).toContain('sibling');
    expect(msg).toContain('Check before chasing');
  });

  it('names the shortfall in dollars', () => {
    expect(paymentCheck(6000, { amountCents: 3000 })).toBe('Short $30.00 — paid $30.00 of $60.00');
  });
});

// ------------------------------------------------------------
// Spin Club
// ------------------------------------------------------------
describe('spin club rows', () => {
  it('says a pre-subscription sign-up is not tracked here', () => {
    const row = spinClubRow(spinLead());
    expect(row[SPIN_CLUB_HEADERS.indexOf('Payment')]).toBe('Before the subscription — paid per night or block, not tracked here');
  });

  it('says a new sign-up with no payment has not started', () => {
    const row = spinClubRow(spinLead({ created_at: '2026-11-28T01:00:00Z' }));
    expect(row[SPIN_CLUB_HEADERS.indexOf('Payment')]).toBe('Not started — no subscription payment yet');
  });

  it('shows the subscription matched by the sign-up id, then by email', () => {
    const sub = { application_id: 'sc-1', parent_email: 'parent@example.com', status: 'active', weeks_paid: 2, total_paid_cents: 12000, last_paid_at: '2026-12-10T08:00:00Z' };
    const byApp = new Map([['sc-1', sub]]);
    const line = spinClubRow(spinLead({ created_at: '2026-11-28T01:00:00Z' }), byApp)[SPIN_CLUB_HEADERS.indexOf('Payment')];
    expect(line).toMatch(/^Subscribed — 2 weeks paid \(\$120(\.00)?\), last paid 2026-12-10$/);
    const byEmail = new Map([['parent@example.com', { ...sub, status: 'payment_failed', weeks_paid: 1, total_paid_cents: 6000 }]]);
    expect(spinClubRow(spinLead({ id: 'other' }), new Map(), byEmail)[SPIN_CLUB_HEADERS.indexOf('Payment')]).toMatch(/^PAYMENT FAILED — 1 week paid/);
  });

  it('names the venue, not the "north"/"south" code', () => {
    expect(spinClubRow(spinLead())[SPIN_CLUB_HEADERS.indexOf('Which Spin Club')])
      .toBe('Spin Club South — Elite Cricket Centre, Cranbourne North');
    expect(spinClubRow(spinLead({ location: 'north' }))[SPIN_CLUB_HEADERS.indexOf('Which Spin Club')])
      .toBe('Spin Club North — Mickleham Indoor Sports Centre');
  });

  it('drops the boilerplate line the form appends to every single row', () => {
    expect(spinClubRow(spinLead())[SPIN_CLUB_HEADERS.indexOf('What They Told Us')]).toBe('');
  });

  it('keeps what the parent actually wrote', () => {
    const bio = 'He bowls wrist spin.\n\nIntends to accept an offer if selected: yes';
    expect(spinClubRow(spinLead({ bio }))[SPIN_CLUB_HEADERS.indexOf('What They Told Us')])
      .toBe('He bowls wrist spin.');
  });
});

// ------------------------------------------------------------
// Juniors with Sid
// ------------------------------------------------------------
describe('sid juniors rows', () => {
  it('reads the centre out of the slug', () => {
    expect(sidCentre('sid-juniors-2026-10-04-cranbourne-north-request')).toBe('Cranbourne North');
    expect(sidCentre('sid-juniors-2026-10-05-mickleham')).toBe('Mickleham');
    expect(sidCentre(null)).toBe('');
  });

  it('never implies a place is held when only a request was made', () => {
    const row = sidRow(sidBooking(), null);
    const line = row[SID_HEADERS.indexOf('Payment')];
    expect(line).toBe('Booking request — no payment has been taken and no place is held');
  });

  it('shows a payment once a Stripe link exists and someone pays', () => {
    const row = sidRow(
      sidBooking({ match_slug: 'sid-juniors-2026-10-05-mickleham', amount: 30 }),
      { amountCents: 3000, paidAt: '2026-10-01T03:00:00.000Z' },
    );
    expect(row[SID_HEADERS.indexOf('Payment')]).toBe('Paid');
    expect(row[SID_HEADERS.indexOf('Amount Paid (AUD)')]).toBe('$30.00');
  });
});

// ------------------------------------------------------------
// Tour interest
// ------------------------------------------------------------
describe('tour interest rows', () => {
  it('says which form each person came through', () => {
    expect(tourRowFromApplication({ id: 't1' })[TOUR_HEADERS.indexOf('Registered Via')])
      .toBe('Tour page (rramelbourne.com/tours)');
    expect(tourRowFromEoi({ id: 't2' })[TOUR_HEADERS.indexOf('Registered Via')])
      .toContain('closed 10 Aug 2026');
  });

  it('turns tour window ids into the words on the form', () => {
    const row = tourRowFromApplication({ id: 't1', tour_interest: ['2026-12-late-dec-jan', '2027-04-april'] });
    expect(row[TOUR_HEADERS.indexOf('Tours They Want')])
      .toBe('Late December 2026 to early January 2027, 27 March \u2013 10 April 2027');
  });

  it('never implies money has been taken', () => {
    for (const row of [tourRowFromApplication({ id: 't1' }), tourRowFromEoi({ id: 't2' })]) {
      expect(row[TOUR_HEADERS.indexOf('Payment')]).toBe('Nothing to pay — this is an expression of interest only');
    }
  });
});

// ------------------------------------------------------------
// Payment allocation. The open trial reuses the September squad-trial Stripe
// links, so an email-for-all-time total would mark October as paid off a
// September payment.
// ------------------------------------------------------------
describe('allocatePayments', () => {
  const sept = { id: 'sep', created_at: '2026-09-01T00:00:00.000Z', email: 'p@example.com', player_name: 'P', program_type: 'squads' };
  const oct = { id: 'oct', created_at: '2026-09-29T00:00:00.000Z', email: 'P@Example.com', player_name: 'P', program_type: 'performance-squads-open-age-2026' };

  it('settles each payment against one registration, not every one for that email', () => {
    const { byRecordId } = allocatePayments([sept, oct], [
      payment({ sessionId: 'cs_sep', payerEmail: 'p@example.com', paidAt: '2026-09-02T00:00:00.000Z' }),
    ]);
    expect(byRecordId.get('sep')?.amountCents).toBe(3000);
    expect(byRecordId.has('oct')).toBe(false);
  });

  it('gives a later payment to the later registration', () => {
    const { byRecordId, recordByPayment } = allocatePayments([sept, oct], [
      payment({ sessionId: 'cs_sep', payerEmail: 'p@example.com', paidAt: '2026-09-02T00:00:00.000Z' }),
      payment({ sessionId: 'cs_oct', payerEmail: 'p@example.com', paidAt: '2026-09-29T06:00:00.000Z' }),
    ]);
    expect(byRecordId.get('oct')?.amountCents).toBe(3000);
    expect(recordByPayment.get('cs_oct')?.program).toBe('performance-squads-open-age-2026');
  });

  it('matches on email case-insensitively', () => {
    const { byRecordId } = allocatePayments([oct], [payment({ payerEmail: '  PLAYER@example.COM  ', paidAt: '2026-09-30T00:00:00.000Z' })]);
    expect(byRecordId.size).toBe(0); // different address entirely — must NOT match
    const { byRecordId: hit } = allocatePayments([oct], [payment({ payerEmail: '  P@Example.COM  ', paidAt: '2026-09-30T00:00:00.000Z' })]);
    expect(hit.get('oct')?.amountCents).toBe(3000);
  });

  it('adds up two payments from the same address against the same registration', () => {
    const { byRecordId } = allocatePayments([oct], [
      payment({ sessionId: 'a', payerEmail: 'p@example.com', paidAt: '2026-09-30T00:00:00.000Z' }),
      payment({ sessionId: 'b', payerEmail: 'p@example.com', paidAt: '2026-09-30T01:00:00.000Z' }),
    ]);
    expect(byRecordId.get('oct')?.amountCents).toBe(6000);
    // The earliest payment is when they committed.
    expect(byRecordId.get('oct')?.paidAt).toBe('2026-09-30T00:00:00.000Z');
  });

  it('a payment we cannot attach is left unattached, never guessed at', () => {
    const { byRecordId, recordByPayment } = allocatePayments([oct], [payment({ payerEmail: 'someone.else@example.com' })]);
    expect(byRecordId.size).toBe(0);
    expect(recordByPayment.size).toBe(0);
  });
});

describe('payments tab', () => {
  it('spells out an unmatched payment instead of leaving a blank', () => {
    const row = payRow({ ...payment(), matchedId: null });
    expect(row[PAY_HEADERS.indexOf('Matched To')]).toContain('UNMATCHED');
  });

  it('carries the matched program, so open-trial money is distinguishable from squad money', () => {
    const row = payRow({ ...payment(), matchedId: 'oct', matchedPlayer: 'P', matchedProgram: 'performance-squads-open-age-2026' });
    expect(row[PAY_HEADERS.indexOf('Which Program the Match Belongs To')]).toBe('performance-squads-open-age-2026');
  });
});

// ------------------------------------------------------------
// Payment-link health. A configured URL Stripe has never heard of takes money
// nowhere, and the player quietly gives up. Silence is the dangerous outcome.
// ------------------------------------------------------------
describe('describeLinkHealth', () => {
  // Every configured link, across every program that takes money.
  const urls = Object.values(PROGRAM_PAYMENT_LINKS).flatMap((links) => Object.keys(links));
  const live = (list) => ({
    ids: new Map(list.map((u, i) => [`plink_${i}`, { url: u, program: 'open-trial', centre: 'south-east-melbourne', sessions: 1 }])),
    inactive: [],
  });

  it('calls a link Stripe does not have BROKEN', () => {
    const lines = describeLinkHealth(live(urls.slice(1)));
    expect(lines.filter((l) => l.includes('BROKEN'))).toHaveLength(1);
  });

  it('calls a switched-off link out too', () => {
    const lines = describeLinkHealth({ ...live(urls), inactive: [urls[0]] });
    expect(lines.filter((l) => l.includes('TURNED OFF'))).toHaveLength(1);
  });

  it('says "working" only for links Stripe actually returned', () => {
    const lines = describeLinkHealth(live(urls));
    expect(lines.every((l) => l.endsWith('working.'))).toBe(true);
  });
});

// ------------------------------------------------------------
// The guide tab tells people where their notes are safe. A stale figure here
// sends someone to type into a column that gets overwritten.
// ------------------------------------------------------------
describe('guide tab', () => {
  it('points at the first column each tab never touches', () => {
    const text = guideLines([], {}).map((r) => r[0]).join('\n');
    expect(text).toContain(`${PROGRAM_LABELS['open-trial']}: column ${colLetter(OPEN_TRIAL_HEADERS.length)} onwards`);
    expect(text).toContain(`${PROGRAM_LABELS['spin-club']}: column ${colLetter(SPIN_CLUB_HEADERS.length)} onwards`);
    expect(text).toContain(`${PROGRAM_LABELS['sid-juniors']}: column ${colLetter(SID_HEADERS.length)} onwards`);
    expect(text).toContain(`${PROGRAM_LABELS['tour-interest']}: column ${colLetter(TOUR_HEADERS.length)} onwards`);
  });

  it('reports the live counts rather than a fixed number', () => {
    const text = guideLines([], {
      openTrial: 17, spinClub: 4, sidJuniors: 9, tour: 2, tourBeforeCutoff: 22, jrTerm4: 29,
    }).map((r) => r[0]).join('\n');
    expect(text).toContain('Currently 17 sign-ups');
    expect(text).toContain('Currently 4 sign-ups');
    expect(text).toContain('Currently 9.');
    expect(text).toContain('Currently 2 entries');
    expect(text).toContain('Currently 29 rows');
  });

  it('says plainly that a Sid booking holds no place', () => {
    const text = guideLines([], {}).map((r) => r[0]).join('\n');
    expect(text).toContain('no money has been taken and no place is held');
  });
});

// ------------------------------------------------------------
// Junior Royals Term 4. The danger here is not a missing row — it is a row that
// reads as normal when the centre that family chose has no Term 4 program at
// all. 16 of the 29 entries are in exactly that position.
// ------------------------------------------------------------
describe('junior royals term 4', () => {
  // 19 Oct 2026: Mickleham moved to Mondays; Cranbourne North stays on Wednesdays.
  it('confirms the night and dates for a centre that IS running', () => {
    expect(jrTerm4CentreStatus('mickleham')).toBe('Yes — Mondays, 26 October to 14 December');
    expect(jrTerm4CentreStatus('cranbourne-north')).toBe('Yes — Wednesdays, 28 October to 16 December');
  });

  it('flags a Mickleham family who entered for a Wednesday: the night has changed', () => {
    const status = jrTerm4Row(jrT4({ preferred_centre: 'mickleham', preferred_day: 'wednesday' }))[JR_TERM4_HEADERS.indexOf('Running in Term 4?')];
    expect(status).toMatch(/^Yes — but MICKLEHAM IS NOW ON MONDAYS/);
    expect(status).toContain('tell them the night has changed');
  });

  // "Hallam" is the Cranbourne North centre under its old name (Alex, 30 Sep
  // 2026). Reading it as a closed centre would tell 12 families there is no
  // program when there is one — the single most damaging thing this tab could do.
  it('says a hallam family still has a program, but at a different venue', () => {
    const status = jrTerm4CentreStatus('hallam');
    expect(status).toMatch(/^Yes/);
    expect(status).toContain('DIFFERENT VENUE');
    expect(status).toContain('Cranbourne North');
    expect(status).toContain('before 28 October');
  });

  // The form's save-anyway fallback (5 Oct 2026): 'any' + the real centre in source.
  it('reads a fallback-saved Cranbourne North entry back as Cranbourne North', () => {
    const r = jrT4({ preferred_centre: 'any', source: 'junior-royals-term4-entry|centre=cranbourne-north' });
    expect(jrTerm4Row(r)[JR_TERM4_HEADERS.indexOf('Centre They Chose')]).toBe('Elite Cricket Centre, Cranbourne North');
    expect(jrTerm4CentreStatus('cranbourne-north')).toMatch(/^Yes/);
  });

  it('shows a hallam row under the venue they must actually attend', () => {
    const cell = jrTerm4Row(jrT4({ preferred_centre: 'hallam' }))[JR_TERM4_HEADERS.indexOf('Centre They Chose')];
    expect(cell).toContain('Cranbourne North');
    expect(cell).toContain('entered when it ran at Hallam');
  });

  it('says NO only for Williamstown, and says the family has not been told', () => {
    const status = jrTerm4CentreStatus('williamstown');
    expect(status).toMatch(/^NO/);
    expect(status).toContain('Williamstown');
    expect(status).toContain('have not been told');
  });

  it('never proposes another centre — that is Alex\'s call, not a column', () => {
    const status = jrTerm4CentreStatus('williamstown');
    expect(status).not.toMatch(/mickleham|cranbourne/i);
  });

  it('flags an unrecognised centre instead of passing it off as fine', () => {
    const status = jrTerm4CentreStatus('bundoora');
    expect(status).toContain('not one we recognise');
    expect(status).not.toMatch(/^Yes/);
  });

  it('a blank centre does not read as a working one', () => {
    expect(jrTerm4CentreStatus('')).toContain('(blank)');
    expect(jrTerm4CentreStatus(undefined)).not.toMatch(/^Yes/);
  });

  it('names whose night each day is', () => {
    expect(jrTerm4Row(jrT4({ preferred_day: 'monday' }))[JR_TERM4_HEADERS.indexOf('Night They Chose')])
      .toBe("Monday (Mickleham's night from 26 October)");
    expect(jrTerm4Row(jrT4({ preferred_centre: 'cranbourne-north' }))[JR_TERM4_HEADERS.indexOf('Night They Chose')])
      .toBe("Wednesday (Cranbourne North's night)");
  });

  it('explains a blank night rather than leaving the cell empty', () => {
    const row = jrTerm4Row(jrT4({ preferred_day: null }));
    expect(row[JR_TERM4_HEADERS.indexOf('Night They Chose')])
      .toContain('entered before the form asked');
  });

  it('never implies a place is held', () => {
    const row = jrTerm4Row(jrT4());
    expect(row[JR_TERM4_HEADERS.indexOf('Payment')])
      .toBe('Nothing to pay — an entry only. No place is held until we confirm one.');
  });

  it('shows a paid booking as PAID with the amount and the plan', () => {
    const row = jrTerm4Row(jrT4({ source: 'junior-royals-term4-booking|pay=upfront', paid: true, amount_paid_cents: 37895, paid_at: '2026-10-19T03:00:00.000Z' }));
    const cell = row[JR_TERM4_HEADERS.indexOf('Payment')];
    expect(cell).toMatch(/^PAID \$378\.95 \(upfront, all 8 weeks\)/);
  });

  it('never lets a booking that went to Stripe unpaid read as booked', () => {
    const cell = jrTerm4Row(jrT4({ source: 'junior-royals-term4-booking|pay=weekly|centre=cranbourne-north', preferred_centre: 'any' }))[JR_TERM4_HEADERS.indexOf('Payment')];
    expect(cell).toMatch(/^NOT PAID/);
    expect(cell).toContain('weekly');
    expect(cell).toContain('Place not booked');
  });

  // 20 Oct 2026: a family can ask for a different night — standby, nothing paid.
  it('shows a different-night request as standby, not a booking', () => {
    const row = jrTerm4Row(jrT4({ preferred_centre: 'mickleham', preferred_day: null, source: 'junior-royals-term4-night-request|day=tuesday' }));
    expect(row[JR_TERM4_HEADERS.indexOf('Running in Term 4?')]).toBe('STANDBY — asked for Tuesday nights; this centre runs Mondays only');
    expect(row[JR_TERM4_HEADERS.indexOf('Night They Chose')]).toBe('Asked for Tuesday instead (standby)');
    expect(row[JR_TERM4_HEADERS.indexOf('Payment')]).toBe('Nothing to pay — standby request for another night');
  });

  // 20 Oct 2026 (Alex): 5pm = ages 7–9, 6pm = ages 10–12, so the sheet shows each group.
  it('shows the group and time the family saw, falling back to the age', () => {
    const col = JR_TERM4_HEADERS.indexOf('Group and Time');
    expect(col).toBe(JR_TERM4_HEADERS.indexOf('Night They Chose') + 1);
    expect(jrTerm4Row(jrT4({ player_age: 8, source: 'junior-royals-term4-booking|pay=upfront|group=5pm' }))[col])
      .toBe('5:00pm – 6:00pm (ages 7–9)');
    expect(jrTerm4Row(jrT4({ player_age: 11, source: 'junior-royals-term4-booking|pay=weekly|group=6pm|centre=cranbourne-north', preferred_centre: 'any' }))[col])
      .toBe('6:00pm – 7:00pm (ages 10–12)');
    // Older rows have no group tag: work it out from the age.
    expect(jrTerm4Row(jrT4({ player_age: 9, source: 'junior-royals-term4-entry' }))[col]).toBe('5:00pm – 6:00pm (ages 7–9)');
    expect(jrTerm4Row(jrT4({ player_age: 10, source: 'junior-royals-term4-entry' }))[col]).toBe('6:00pm – 7:00pm (ages 10–12)');
    expect(jrTerm4Row(jrT4({ player_age: 16, source: 'junior-royals-term4-entry' }))[col]).toMatch(/^NO GROUP — age 16 is outside 7 to 12/);
    // A standby request keeps the group on the night they asked for.
    const req = jrTerm4Row(jrT4({ player_age: 7, preferred_day: null, source: 'junior-royals-term4-night-request|day=thursday|group=5pm' }));
    expect(req[col]).toBe('5:00pm – 6:00pm (ages 7–9), on the night they asked for');
    expect(req[JR_TERM4_HEADERS.indexOf('Night They Chose')]).toBe('Asked for Thursday instead (standby)');
    expect(req[JR_TERM4_HEADERS.indexOf('Payment')]).toBe('Nothing to pay — standby request for another night');
  });

  it('names the venue rather than the slug, for closed centres too', () => {
    expect(jrTerm4Row(jrT4())[JR_TERM4_HEADERS.indexOf('Centre They Chose')])
      .toBe('Mickleham Indoor Sports Centre');
    expect(jrTerm4Row(jrT4({ preferred_centre: 'cranbourne-north' }))[JR_TERM4_HEADERS.indexOf('Centre They Chose')])
      .toBe('Elite Cricket Centre, Cranbourne North');
    expect(jrTerm4Row(jrT4({ preferred_centre: 'williamstown' }))[JR_TERM4_HEADERS.indexOf('Centre They Chose')])
      .toBe('Williamstown');
  });

  it('keeps the leading zero on the parent phone', () => {
    expect(jrTerm4Row(jrT4())[JR_TERM4_HEADERS.indexOf('Parent Phone')]).toBe("'0400111222");
  });
});

describe('guide tab covers term 4', () => {
  it('states the count of families whose centre is not running', () => {
    const text = guideLines([], { jrTerm4: 29, jrTerm4Closed: 4 }).map((r) => r[0]).join('\n');
    expect(text).toContain('Currently 29 rows');
    expect(text).toContain('4 entries on this tab picked it');
    expect(text).toContain('READ THE "RUNNING IN TERM 4?" COLUMN BEFORE YOU RING ANYONE');
  });

  it('tells the reader a "Hallam" row needs the venue explained, not a place found', () => {
    const text = guideLines([], {}).map((r) => r[0]).join('\n');
    expect(text).toContain('A "HALLAM" ROW STILL HAS A PROGRAM — AT A NEW VENUE');
    expect(text).toContain('told where to turn up before 28 October');
  });

  it('warns against offering another centre unprompted', () => {
    const text = guideLines([], {}).map((r) => r[0]).join('\n');
    expect(text).toContain('do not offer them another centre');
    // 19 Oct 2026: bookings are paid; only a PAID row has a place.
    expect(text).toContain('Only PAID rows have a place');
  });
});

// ------------------------------------------------------------
// Tour Interest is capped to entries from 1 September 2026 (Alex, 30 Sep 2026).
// The cutoff is Melbourne midnight, not UTC — getting that wrong would silently
// include or drop anything registered on 31 August evening.
// ------------------------------------------------------------
describe('tour cutoff', () => {
  it('keeps entries from 1 September Melbourne time onward', () => {
    expect(isTourEntryInWindow('2026-09-30T02:36:17.193Z')).toBe(true);   // 30 Sep, live funnel
    expect(isTourEntryInWindow('2026-08-31T14:00:00.000Z')).toBe(true);   // 1 Sep 00:00 Melbourne
  });

  it('drops everything before it, including the closed EOI form', () => {
    expect(isTourEntryInWindow('2026-08-31T13:59:59.000Z')).toBe(false);  // 31 Aug 23:59 Melbourne
    expect(isTourEntryInWindow('2026-08-10T05:58:57.916Z')).toBe(false);  // last EOI row
    expect(isTourEntryInWindow('2026-06-03T23:48:44.937Z')).toBe(false);  // first EOI row
  });

  it('does not treat a missing date as in-window', () => {
    expect(isTourEntryInWindow(null)).toBe(false);
    expect(isTourEntryInWindow(undefined)).toBe(false);
    expect(isTourEntryInWindow('')).toBe(false);
  });

  it('the guide says how many are hidden, and that nothing was deleted', () => {
    const text = guideLines([], { tour: 2, tourBeforeCutoff: 22 }).map((r) => r[0]).join('\n');
    expect(text).toContain('THIS TAB STARTS AT 1 SEPTEMBER 2026');
    expect(text).toContain('Currently 2 entries');
    expect(text).toContain('22 people registered interest before that date');
    expect(text).toContain('Nothing has been deleted');
  });
});

// ------------------------------------------------------------
// Lower Plenty Junior Royals Day. Free, so a row is a place: the tab must say
// so, keep the phone's leading zero, and show a cancelled row as cancelled
// rather than dropping it.
// ------------------------------------------------------------
describe('lower plenty junior royals day', () => {
  const col = (row, name) => row[LP_JR_DAY_HEADERS.indexOf(name)];

  it('has its one $10 Stripe link configured', () => {
    expect(Object.keys(PROGRAM_PAYMENT_LINKS['lp-jr-day'])).toEqual(['https://buy.stripe.com/5kQdR99zHd4N0uUdI79Zm0W']);
  });

  it('an unpaid row says so, and that it still holds a place', () => {
    const row = lpJrDayRow(lpReg());
    expect(col(row, 'Paid $10?')).toBe('NOT PAID');
    expect(col(row, 'Place')).toMatch(/NOT paid/);
  });

  it('a row the webhook marked paid reads as booked', () => {
    const row = lpJrDayRow(lpReg({ paid: true, amount_paid_cents: 1000, paid_at: '2026-10-17T01:00:00.000Z' }));
    expect(col(row, 'Paid $10?')).toBe('Yes');
    expect(col(row, 'Place')).toBe('Booked (paid)');
    expect(String(col(row, 'Amount Paid (AUD)'))).toContain('10');
  });

  it('matches a Stripe payment to the exact row by client_reference_id, not email', () => {
    const a = lpReg({ id: 'a', email: 'same@example.com', created_at: '2026-10-17T00:00:00.000Z' });
    const b = lpReg({ id: 'b', email: 'same@example.com', created_at: '2026-10-17T00:05:00.000Z' });
    const pay = payment({ sessionId: 'cs_1', payerEmail: 'same@example.com', amountCents: 1000, paidAt: '2026-10-17T00:10:00.000Z', program: 'lp-jr-day', clientReferenceId: 'a' });
    const { byRecordId } = allocateLpJrDay([a, b], [pay]);
    expect(byRecordId.has('a')).toBe(true);
    expect(byRecordId.has('b')).toBe(false);
  });

  it('falls back to email when a payment has no reference', () => {
    const a = lpReg({ id: 'a', email: 'Parent@Example.com' });
    const pay = payment({ sessionId: 'cs_2', payerEmail: 'parent@example.com', amountCents: 1000, paidAt: '2026-10-18T00:00:00.000Z', program: 'lp-jr-day', clientReferenceId: null });
    const { byRecordId } = allocateLpJrDay([a], [pay]);
    expect(byRecordId.get('a').amountCents).toBe(1000);
    expect(col(lpJrDayRow(a, byRecordId.get('a')), 'Paid $10?')).toBe('Yes');
  });

  it('keeps the leading zero on the phone number', () => {
    expect(String(col(lpJrDayRow(lpReg()), 'Phone'))).toContain('0400111222');
  });

  it('shows a cancelled registration instead of dropping it', () => {
    const row = lpJrDayRow(lpReg({ cancelled_at: '2026-10-20T01:00:00.000Z' }));
    expect(col(row, 'Place')).toMatch(/^CANCELLED/);
  });

  it('names the club in words', () => {
    expect(lpJrDayClub(lpReg())).toBe('Lower Plenty Cricket Club');
    expect(lpJrDayClub(lpReg({ club_status: 'other-club', club_name: 'Eltham CC' }))).toBe('Another club: Eltham CC');
    expect(lpJrDayClub(lpReg({ club_status: 'other-club', club_name: null }))).toBe('Another club (name not given)');
    expect(lpJrDayClub(lpReg({ club_status: 'no-club' }))).toBe('Not at a club yet');
  });

  it('turns consents into Yes / No', () => {
    const row = lpJrDayRow(lpReg());
    expect(col(row, 'Photos OK (Academy)?')).toBe('Yes');
    expect(col(row, 'Photos OK (Royals)?')).toBe('No');
    expect(col(row, 'Wants Junior Royals News?')).toBe('Yes');
  });

  it('is on the guide tab with its safe column and live count', () => {
    const text = guideLines([], { lpJrDay: 12 }).map((r) => r[0]).join('\n');
    expect(text).toContain(`${PROGRAM_LABELS['lp-jr-day']}: column ${colLetter(LP_JR_DAY_HEADERS.length)} onwards`);
    expect(text).toContain('Currently 12 registered');
  });
});

describe('power league rows', () => {
  const col = (name) => POWER_LEAGUE_HEADERS.indexOf(name);
  it('pulls medical, squad interest and notes out of the form lines', () => {
    const row = powerLeagueRow(plNom());
    expect(row[col('Medical or Injuries')]).toBe('Asthma');
    expect(row[col('Wants Squad Trial News')]).toBe('Yes');
    expect(row[col('What They Told Us')]).toBe('Bowls leg spin');
    expect(row[col('Highest Weekend Level')]).toContain('Junior club');
  });
  it('leaves the optional columns blank when the form left them out', () => {
    const row = powerLeagueRow(plNom({ bio: 'Nominated for Power League, Sunday 25 October\n\nPlays: Batter' }));
    expect(row[col('Medical or Injuries')]).toBe('');
    expect(row[col('Wants Squad Trial News')]).toBe('');
    expect(row[col('What They Told Us')]).toBe('');
  });
  it('never reads as paid', () => {
    expect(powerLeagueRow(plNom())[col('Payment')]).toMatch(/^Nomination only/);
  });
  it('is on the guide tab with its safe column and live count', () => {
    const text = guideLines([], { powerLeague: 7 }).map((r) => r[0]).join('\n');
    expect(text).toContain(`${PROGRAM_LABELS['power-league']}: column ${colLetter(POWER_LEAGUE_HEADERS.length)} onwards`);
    expect(text).toContain('Currently 7 nominations');
  });
});

// ------------------------------------------------------------
// Invitation lists (Ravenhall opening session). Whoever chooses the invitations
// reads age, postcode and status off this tab.
// ------------------------------------------------------------
describe('invitation list tab', () => {
  const col = (row, name) => row[INVITATION_HEADERS.indexOf(name)];
  const NOW = new Date('2026-11-18T03:00:00.000Z');

  it('shows the age today, the postcode and a plain status', () => {
    const row = invitationRow(invite(), NOW);
    expect(String(col(row, 'Age Today'))).toContain('12');
    expect(String(col(row, 'Date of Birth'))).toContain('02/03/2014');
    expect(String(col(row, 'Postcode'))).toContain('3023');
    expect(col(row, 'Lives in Melbourne?')).toBe('Yes');
    expect(col(row, 'Cricket Experience')).toBe('Plays for a club');
    expect(col(row, 'Invitation Status')).toMatch(/no decision yet/);
  });

  it('says so when an adult registered themself, when they do not live in Melbourne, and when invited', () => {
    const row = invitationRow(invite({ attendee_type: 'self', lives_in_melbourne: false, lives_in_australia: null, country: 'Victoria', suburb: 'Geelong', status: 'invited' }), NOW);
    expect(col(row, 'Who Is Attending')).toMatch(/adult/);
    expect(col(row, 'Lives in Melbourne?')).toBe('No — lives in Geelong, Victoria');
    expect(col(row, 'State / Country (if not Melbourne)')).toBe('Victoria');
    expect(col(row, 'Invitation Status')).toBe('INVITED');
  });

  it('counts a birthday that has not happened yet this year', () => {
    expect(invitationAge('2014-12-25', NOW)).toBe(11);
    expect(invitationAge('', NOW)).toBe('');
  });
});
