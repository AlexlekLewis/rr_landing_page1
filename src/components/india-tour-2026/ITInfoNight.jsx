import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Video, MessageCircle } from 'lucide-react';
import { SIGNUP_ROUTE, SIGNUPS_OPEN, HOSTS, upcomingSessions, sessionLabel } from '../../lib/hpcInfoNights';
import { SMS_NUMBER } from '../../lib/academyContact';
import ITCallLink from './ITCallLink';
import { callBookingOpen, CALL_ROUTE } from '../../lib/hpcCallBooking';

const SHOW_FIRST = 2; // more nights fold behind a tap, so the block stays short on a phone

// "Not ready to book? Join a free online info night" — straight after the booking form, so
// anyone who isn't ready yet has an easy next step (Andy, 2 Dec 2026).
const ITInfoNight = () => {
    const [allNights, setAllNights] = useState(false);
    const sessions = upcomingSessions();
    if (!sessions.length) return null;
    const shown = allNights ? sessions : sessions.slice(0, SHOW_FIRST);
    const hidden = sessions.length - shown.length;
    const smsBody = encodeURIComponent(`Hi, please save me a place at the HPC Camp info night on ${sessionLabel(sessions[0])}.`);
    return (
        <section className="py-10 md:py-20 bg-white" data-info-night>
            <div className="max-w-5xl mx-auto px-6">
                <div className="rounded-3xl bg-gradient-to-br from-rr-dark via-rr-navy to-rr-blue p-6 md:p-12 text-white grid md:grid-cols-[1.2fr_1fr] gap-6 md:gap-8 items-center">
                    <div>
                        <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.25em] text-rr-pink">
                            <Video className="w-4 h-4" /> Free · Online · 45 minutes
                        </p>
                        <h2 className="mt-3 text-2xl md:text-5xl font-black uppercase tracking-tight leading-[0.95]">
                            Not ready to book? <span className="block text-rr-pink">Join an info night</span>
                        </h2>
                        <p className="hidden md:block mt-5 text-white/80 font-medium leading-relaxed">
                            A live Zoom session with {HOSTS}. The daily program, the coaches, safety and supervision, prices and payment plans, and your questions answered. Players and parents welcome.
                        </p>
                        <div className="hidden md:block mt-6"><ITCallLink cta="tours-call-link" dark /></div>
                    </div>
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-5 md:p-6">
                        <p className="text-xs font-black uppercase tracking-widest text-white/70 mb-3">Choose a night</p>
                        <ul className="space-y-2">
                            {shown.map((s) => (
                                <li key={s.id}>
                                    {SIGNUPS_OPEN ? (
                                        <Link to={`${SIGNUP_ROUTE}?session=${s.id}`} data-cta={`info-night-${s.id}`}
                                            className="flex items-center justify-between rounded-xl bg-white text-rr-dark px-4 py-3 font-black hover:bg-rr-pink hover:text-white transition-colors">
                                            <span>{sessionLabel(s)}</span><span className="text-xs uppercase tracking-widest">Save my place →</span>
                                        </Link>
                                    ) : (
                                        <span className="flex items-center justify-between rounded-xl bg-white/90 text-rr-dark px-4 py-3 font-black">
                                            <span>{sessionLabel(s)}</span>
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                        {hidden > 0 && (
                            <button type="button" onClick={() => setAllNights(true)} data-cta="info-night-more"
                                className="mt-2 w-full rounded-xl border border-white/25 px-4 py-2.5 text-xs font-black uppercase tracking-widest text-white/85 hover:border-rr-pink">
                                Show {hidden} more {hidden === 1 ? 'night' : 'nights'}
                            </button>
                        )}
                        <p className="mt-2 text-[11px] text-white/60 font-medium uppercase tracking-widest">All times Melbourne time</p>
                        {SIGNUPS_OPEN ? (
                            <p className="mt-4 text-xs text-white/70 font-medium">You’ll get the Zoom link by email straight away.</p>
                        ) : (
                            <a href={`sms:${SMS_NUMBER}?&body=${smsBody}`} data-cta="info-night-text"
                                className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-wider text-xs sm:text-sm px-4 py-3.5 rounded-full whitespace-nowrap">
                                <MessageCircle className="w-4 h-4" /> Text us to save a place
                            </a>
                        )}
                        {callBookingOpen() && (
                            <Link to={CALL_ROUTE} data-cta="tours-call-link-phone"
                                className="md:hidden mt-4 block text-center text-sm font-bold text-white underline decoration-rr-pink decoration-2 underline-offset-4">
                                Or book a 15-minute call with Andy
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ITInfoNight;
