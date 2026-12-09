import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, Mail } from 'lucide-react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { SMS_NUMBER, SMS_DISPLAY, INFO_EMAIL } from '../../lib/academyContact';
import { PROGRAM_NAME, FULL_NAME, PROGRAM_DATES_LABEL, PLAN_LABELS, MEMBER_LABEL, money, dueLabel, venueName, preferenceLine, PREFERENCE_PROMISE } from '../../lib/eliteProgram2027';

// /elite-royals/confirmed — where Stripe sends every Elite Program 2027 payment (CLAUDE.md:
// confirmation page + Purchase pixel). Reads the booking from the server (works on any
// device), fires the Meta Purchase pixel once with the amount paid today (eventID = Stripe
// session id), and says what happens next and who to contact.

const EliteSuccess = () => {
    const { search } = useLocation();
    const params = new URLSearchParams(search);
    const sessionId = params.get('session_id');
    const bookingId = params.get('b');
    const local = useMemo(() => { try { return JSON.parse(sessionStorage.getItem('elite_program_booking') || '{}'); } catch { return {}; } }, []);
    const [info, setInfo] = useState(null);
    const [loadFailed, setFailed] = useState(false);
    const failed = loadFailed || !sessionId || !bookingId;
    const fired = useRef(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = `You're in: ${PROGRAM_NAME} | Rajasthan Royals Academy Melbourne`;
        if (!sessionId || !bookingId) return undefined;
        let stop = false;
        const load = () => fetch(`/api/elite-program-booking?b=${encodeURIComponent(bookingId)}&session_id=${encodeURIComponent(sessionId)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        (async () => {
            let j = await load();
            if (!j?.paid) { await new Promise((r) => setTimeout(r, 3000)); j = (await load()) || j; }
            if (stop) return;
            if (j) setInfo(j); else setFailed(true);
        })();
        return () => { stop = true; };
    }, [sessionId, bookingId]);

    // Meta Purchase pixel, once per Stripe session, with the amount actually paid today.
    useEffect(() => {
        if (!sessionId || fired.current) return undefined;
        const fire = (value) => {
            if (fired.current) return;
            fired.current = true;
            try {
                const key = `elite_program_purchase_${sessionId}`;
                if (typeof window.fbq === 'function' && !sessionStorage.getItem(key)) {
                    window.fbq('track', 'Purchase', { content_name: PROGRAM_NAME, content_category: 'Program', value: Number(value) || 0, currency: 'AUD' }, { eventID: sessionId });
                    sessionStorage.setItem(key, '1');
                }
            } catch { /* never blocks the page */ }
        };
        if (info?.paid && info.amountPaidCents) { fire(info.amountPaidCents / 100); return undefined; }
        // Fallback if the server can't say yet: what the family saw before paying.
        const t = setTimeout(() => fire((local.dueToday || 0) / 100), 9000);
        return () => clearTimeout(t);
    }, [sessionId, info, local]);

    const paid = info?.paid;
    const player = info?.playerFirst || local.player;
    const later = (info?.schedule || []).slice(1);

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <Navbar variant="performance-squads" navLinksOverride={[]} ctaLabelOverride="WHAT HAPPENS NEXT" ctaTargetOverride="next" />
            <main className="flex-1 bg-rr-dark pt-32 pb-24 px-4 sm:px-6" data-confirmation>
                <div className="max-w-xl mx-auto">
                    <div className="text-center">
                        <span className="mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-6 bg-rr-pink">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                        </span>
                        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight leading-none mb-5">
                            {failed && !info ? 'Almost there' : `Thank you${info?.parentFirst ? `, ${info.parentFirst}` : ''}`}
                        </h1>
                        <p className="text-white/85 font-medium leading-relaxed mb-10">
                            {failed && !info
                                ? 'We couldn’t load your booking on this page. If you completed payment, your confirmation email is on its way. Any questions, text or email us below.'
                                : <>{player ? `${player} is` : 'You’re'} in the <b className="text-white">{FULL_NAME}</b>, {PROGRAM_DATES_LABEL}. {paid === false ? 'We’re just confirming your payment with Stripe.' : 'A confirmation email is on its way.'}</>}
                        </p>
                    </div>

                    {info && (
                        <div className="bg-white rounded-2xl p-6 md:p-8 mb-6" data-booking-summary>
                            <p className="text-xs font-black uppercase tracking-[0.25em] text-rr-pink mb-4">Your booking</p>
                            <dl className="space-y-3 text-sm">
                                <div className="flex justify-between gap-4"><dt className="text-rr-charcoal/70 font-medium">Preferred venue</dt><dd className="font-bold text-rr-dark text-right">{venueName(info.venue)}</dd></div>
                                {(info.preferredSession || info.preferredWeekend) && <div className="flex justify-between gap-4"><dt className="text-rr-charcoal/70 font-medium">Preferred sessions</dt><dd className="font-bold text-rr-dark text-right">{preferenceLine({ venue: info.venue, preferred_session: info.preferredSession, preferred_weekend: info.preferredWeekend, preferred_weekend_venue: info.preferredWeekendVenue })}</dd></div>}
                                <div className="flex justify-between gap-4"><dt className="text-rr-charcoal/70 font-medium">Payment option</dt><dd className="font-bold text-rr-dark text-right">{PLAN_LABELS[info.plan]}</dd></div>
                                <div className="flex justify-between gap-4"><dt className="text-rr-charcoal/70 font-medium">Program price{info.memberRate ? ` (${MEMBER_LABEL})` : ''}</dt><dd className="font-bold text-rr-dark tabular-nums">{money(info.programTotalCents)} incl. GST</dd></div>
                                <div className="flex justify-between gap-4"><dt className="text-rr-charcoal/70 font-medium">Royals training kit</dt><dd className="font-bold text-rr-dark text-right">{info.kitLine}</dd></div>
                                {info.amountPaidCents > 0 && <div className="flex justify-between gap-4 pt-3 border-t border-slate-100"><dt className="font-black text-rr-dark">Paid today</dt><dd className="font-black text-rr-dark tabular-nums">{money(info.amountPaidCents)}</dd></div>}
                                {later.map((s) => (
                                    <div key={s.due} className="flex justify-between gap-4"><dt className="text-rr-charcoal/70 font-medium">{dueLabel(s.due)}</dt><dd className="font-bold text-rr-dark tabular-nums">{money(s.cents)}</dd></div>
                                ))}
                            </dl>
                            {later.length > 0 && <p className="mt-4 text-xs text-rr-charcoal/70 font-medium">Later payments are taken automatically from the card you used, at 9am on each date. Nothing after the last one.</p>}
                        </div>
                    )}

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 mb-6" id="next">
                        <p className="text-xs font-black uppercase tracking-[0.25em] text-rr-pink mb-4">What happens next</p>
                        <ol className="space-y-3 text-sm text-white/85 font-medium list-decimal pl-5">
                            <li>Check your inbox for your confirmation email and Stripe receipt.</li>
                            <li>Your weeknight and weekend sessions are preferences, subject to final availability. We’ll confirm them before the program starts on Tuesday 13 April 2027. {PREFERENCE_PROMISE}</li>
                            <li>Kit is handed out at the first session.</li>
                        </ol>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8">
                        <p className="text-xs font-black uppercase tracking-[0.25em] text-rr-pink mb-4">Questions?</p>
                        <p className="text-sm text-white/80 font-medium mb-4">Alex Lewis, Director of Cricket and Head Coach, and the Academy team are here to help.</p>
                        <div className="flex flex-wrap gap-3">
                            <a href={`sms:${SMS_NUMBER}`} className="inline-flex items-center gap-2 bg-rr-pink hover:bg-rr-light-pink text-white text-xs font-black uppercase tracking-widest px-5 py-3 rounded-full"><MessageCircle className="w-4 h-4" />Text us {SMS_DISPLAY}</a>
                            <a href={`mailto:${INFO_EMAIL}`} className="inline-flex items-center gap-2 border border-white/30 hover:border-rr-pink text-white text-xs font-black uppercase tracking-widest px-5 py-3 rounded-full"><Mail className="w-4 h-4" />{INFO_EMAIL}</a>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default EliteSuccess;
