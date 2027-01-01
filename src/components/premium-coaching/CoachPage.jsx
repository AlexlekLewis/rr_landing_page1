import React, { useEffect, useState } from 'react';
import { signupFetch } from '../../lib/journey';
import { Link } from 'react-router-dom';
import { MapPin, Phone, MessageCircle, Mail, Check, ArrowLeft, Play, Quote } from 'lucide-react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import { ROUTE, FORMAT_LABELS, FORMAT_BLURBS, coachOf, centreOf, TECH } from './premiumCoachingData';
import { Field, Photo } from './pcUi';
import { input, labelCls, utm, waDigits, telHref } from './pcHelpers';
import { SMS_NUMBER, SMS_DISPLAY, INFO_EMAIL } from '../../lib/academyContact';
import HomeMedia from '../home-page/HomeMedia';
import { BowlingMap, HeatMap } from './TechVisuals';
import { coachMediaFor, COACH_MEDIA_INTRO, COACH_FILM } from './coachMedia';

// A coach's own page (Andy, 22 Nov 2026, coach-led like the "cash coach" economy):
// /private-coaching-<coach>. Their bio, usual times, terms and specialities. No prices on
// the page (Andy, 23 Nov 2026: enquire about pricing). Enquire now → the family leaves basic details → we show the coach's contact details and
// tell the coach (email, and text once Twilio is set up). The coach then agrees the times
// with the family and the centre, and sends a pay link from their coach page.

const EMPTY = { format_pref: '', parent_name: '', player_name: '', email: '', phone: '', suburb: '', website: '' };

const Enquire = ({ coach, onDone }) => {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState('');
    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
    const first = coach.name.split(' ')[0];

    const submit = async (e) => {
        e.preventDefault();
        const err = {};
        if (!form.format_pref) err.format_pref = 'Please choose one.';
        if (form.parent_name.trim().length < 2) err.parent_name = 'Please enter your name.';
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) err.email = 'Please enter a valid email address.';
        if (form.phone.replace(/\D/g, '').length < 8) err.phone = 'Please enter a valid phone number.';
        if (form.suburb.trim().length < 2) err.suburb = 'Please enter your suburb.';
        setErrors(err);
        if (Object.keys(err).length) return;
        setBusy(true); setFailed('');
        try {
            const r = await signupFetch('/api/private-coaching-enquiry', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ coach: coach.slug, ...form, ...utm(), page_referrer: document.referrer || null }),
            });
            const out = await r.json().catch(() => ({}));
            if (!r.ok) { setErrors(out.errors || {}); throw new Error(out.error || 'Something went wrong.'); }
            try { if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: `Private coaching: ${coach.name}` }); } catch { /* optional */ }
            onDone({ contact: out.contact, name: form.parent_name.trim().split(' ')[0] });
        } catch (x) {
            setFailed(x.message || 'Something went wrong. Please try again.');
            setBusy(false);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-4" data-enquiry>
            <p className="text-sm text-rr-charcoal font-medium">A few details, then we’ll show you {first}’s number so you can arrange your times. We’ll let {first} know you’re coming too.</p>
            <div id="f-format_pref">
                <p className={labelCls}>What are you looking for? *</p>
                <div className="grid sm:grid-cols-3 gap-2" role="radiogroup" aria-label="What are you looking for?">
                    {[['1-1', '1-to-1', 'One coach, your player'], ['1-2', 'Training partner session', 'Your player and a partner'], ['not-sure', 'Not sure yet', 'Talk it through']].map(([v, label, sub]) => (
                        <button key={v} type="button" role="radio" aria-checked={form.format_pref === v} data-pref={v} onClick={() => { setForm((f) => ({ ...f, format_pref: v })); setErrors((x) => ({ ...x, format_pref: undefined })); }}
                            className={`text-left rounded-xl border-2 px-4 py-3 transition-colors ${form.format_pref === v ? 'border-rr-pink bg-rr-pink/5' : errors.format_pref ? 'border-red-300' : 'border-slate-200 hover:border-rr-pink/50'}`}>
                            <span className="block text-sm font-black text-rr-dark">{label}</span>
                            <span className="block text-xs font-semibold text-slate-500">{sub}</span>
                        </button>
                    ))}
                </div>
                {errors.format_pref && <p className="text-red-500 text-xs font-medium mt-1">{errors.format_pref}</p>}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
                <Field id="parent_name" label="Your name" error={errors.parent_name}><input id="parent_name" value={form.parent_name} onChange={set('parent_name')} className={input(errors.parent_name)} autoComplete="name" /></Field>
                <Field id="player_name" label="Player’s name, if different" optional><input id="player_name" value={form.player_name} onChange={set('player_name')} className={input(false)} /></Field>
                <Field id="email" label="Email" error={errors.email}><input id="email" type="email" value={form.email} onChange={set('email')} className={input(errors.email)} autoComplete="email" /></Field>
                <Field id="phone" label="Mobile" error={errors.phone}><input id="phone" type="tel" value={form.phone} onChange={set('phone')} className={input(errors.phone)} autoComplete="tel" /></Field>
                <Field id="suburb" label="Suburb you live in" error={errors.suburb}><input id="suburb" value={form.suburb} onChange={set('suburb')} className={input(errors.suburb)} autoComplete="address-level2" /></Field>
            </div>
            <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            {failed && <p className="text-red-600 text-sm font-semibold">{failed}</p>}
            <button type="submit" disabled={busy} className="w-full bg-rr-pink hover:bg-rr-light-pink disabled:opacity-60 text-white font-black uppercase tracking-widest px-8 py-4 rounded-full transition-colors">
                {busy ? 'One moment…' : `Get ${first}’s contact details`}
            </button>
        </form>
    );
};

const Contact = ({ coach, done }) => {
    const first = coach.name.split(' ')[0];
    const c = done.contact;
    const msg = encodeURIComponent(`Hi ${first}, it's ${done.name}. I've just enquired about private coaching on the Royals Academy website.`);
    const btn = 'flex items-center justify-center gap-2 rounded-full px-5 py-3.5 font-black uppercase tracking-widest text-sm text-white';
    return (
        <div className="space-y-4" data-contact>
            <div className="flex items-start gap-3"><Check className="w-6 h-6 text-green-600 shrink-0" /><p className="font-bold text-rr-dark">Thanks {done.name}. {first} has your details and will be in touch.</p></div>
            {c ? (
                <>
                    <p className="text-sm text-rr-charcoal font-medium">Want to get started sooner? Contact {first} now to arrange your times:</p>
                    <div className="rounded-2xl bg-slate-50 p-4 space-y-1">
                        {c.mobile && <p className="text-lg font-black text-rr-dark">{c.mobile}</p>}
                        {c.email && <p className="text-sm font-semibold text-rr-charcoal break-all">{c.email}</p>}
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2">
                        {c.mobile && <a href={telHref(c.mobile)} className={`${btn} bg-rr-dark`}><Phone className="w-4 h-4" />Call</a>}
                        {c.mobile && <a href={`https://wa.me/${waDigits(c.mobile)}?text=${msg}`} target="_blank" rel="noreferrer" className={`${btn} bg-[#1A9E52]`}><MessageCircle className="w-4 h-4" />WhatsApp</a>}
                        {c.email && <a href={`mailto:${c.email}?subject=${encodeURIComponent('Private coaching')}`} className={`${btn} bg-rr-pink`}><Mail className="w-4 h-4" />Email</a>}
                    </div>
                </>
            ) : (
                <>
                    <p className="text-sm text-rr-charcoal font-medium">We’ve passed your details to {first}. To get started sooner, text or email the Academy and we’ll put you in touch:</p>
                    <div className="rounded-2xl bg-slate-50 p-4 space-y-1">
                        <p className="text-lg font-black text-rr-dark">{SMS_DISPLAY}</p>
                        <p className="text-sm font-semibold text-rr-charcoal break-all">{INFO_EMAIL}</p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                        <a href={`sms:${SMS_NUMBER}?&body=${encodeURIComponent(`Hi, it's ${done.name}. I've just enquired about private coaching with ${coach.name}.`)}`} className={`${btn} bg-rr-pink`}><MessageCircle className="w-4 h-4" />Text us</a>
                        <a href={`mailto:${INFO_EMAIL}?subject=${encodeURIComponent(`Private coaching with ${coach.name}`)}`} className={`${btn} bg-rr-dark`}><Mail className="w-4 h-4" />Email us</a>
                    </div>
                </>
            )}
            <p className="text-xs text-slate-500 font-medium">{coach.payLinks ? `Once you’ve agreed your times, ${first} books the lane and sends you a link to confirm and pay.` : `Once you’ve agreed your times, ${first} books the lane and confirms your sessions with you.`}</p>
        </div>
    );
};

// An "Enquire now" in every section (Andy, 8 Dec 2026).
const EnquireButton = ({ onClick, first }) => (
    <button type="button" onClick={onClick} data-cta="enquire-section"
        className="bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest px-8 py-4 rounded-full transition-colors">
        Enquire now with {first}
    </button>
);

const CoachPage = ({ slug }) => {
    usePageAnalytics();
    const coach = coachOf(slug);
    const [open, setOpen] = useState(false);
    const [done, setDone] = useState(null);
    useEffect(() => { window.scrollTo(0, 0); }, []);
    if (!coach) return null;
    const first = coach.name.split(' ')[0];
    const media = coachMediaFor(coach.slug);
    const film = COACH_FILM[coach.slug];
    const book = () => { setOpen(true); setTimeout(() => document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); };

    const profile = coach.profile;
    const [firstName, ...rest] = coach.name.split(' ');
    const watch = () => {
        const v = document.getElementById('coach-film');
        v?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => { try { v?.play(); } catch { /* the viewer taps play */ } }, 500);
    };
    const eyebrow = 'text-xs font-black uppercase tracking-[0.3em] mb-3';

    return (
        <div className="min-h-screen bg-white text-rr-dark font-sans flex flex-col">
            <Navbar variant="private-coaching" navLinksOverride={[]} ctaLabelOverride="ENQUIRE NOW" ctaTargetOverride="book" />
            <main className="flex-1 w-full">
                {/* HERO: who he is, and him coaching, straight away (Andy, 8 Dec 2026) */}
                <section className="relative overflow-hidden bg-rr-dark text-white pt-28 md:pt-32 pb-14 md:pb-20" data-coach-hero>
                    <div aria-hidden="true" className="absolute -top-40 -right-40 w-[38rem] h-[38rem] rounded-full opacity-40 blur-3xl" style={{ backgroundImage: 'var(--image-gradient-rr)' }} />
                    <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
                        <Link to={`${ROUTE}#coaches`} className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-rr-light-pink mb-6"><ArrowLeft className="w-4 h-4" />All coaches</Link>
                        <div className="grid md:grid-cols-12 gap-10 md:gap-12 items-center">
                            <div className="md:col-span-7">
                                <p className={`${eyebrow} text-rr-light-pink`}>Royals Private Coaching · {coach.centres.map((c) => centreOf(c)?.suburb).join(' & ')}</p>
                                <h1 className="font-black uppercase tracking-tighter leading-[0.85] text-6xl sm:text-7xl lg:text-8xl mb-5">
                                    {firstName}<br /><span className="text-rr-pink">{rest.join(' ')}</span>
                                </h1>
                                {coach.role && <p className="text-lg md:text-xl font-bold text-white mb-2">{coach.role}</p>}
                                {profile?.tagline && <p className="text-white/75 font-medium md:text-lg leading-relaxed mb-6 max-w-xl">{profile.tagline}</p>}
                                {profile?.specialties && (
                                    <ul className="flex flex-wrap gap-2 mb-8">
                                        {profile.specialties.map((x) => <li key={x} className="text-xs font-black uppercase tracking-wider bg-white/10 border border-white/15 rounded-full px-3 py-1.5">{x}</li>)}
                                    </ul>
                                )}
                                <div className="flex flex-wrap gap-3">
                                    <button type="button" onClick={book} className="bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest px-8 py-4 rounded-full transition-colors" data-cta="book-now">Enquire now with {first}</button>
                                    {film && <button type="button" onClick={watch} className="inline-flex items-center gap-2 border-2 border-white/30 hover:border-white text-white font-black uppercase tracking-widest px-7 py-4 rounded-full transition-colors" data-cta="watch-film"><Play className="w-4 h-4" />Watch {first} coach</button>}
                                </div>
                            </div>
                            <div className="md:col-span-5">
                                {film ? (
                                    <div className="relative max-w-[340px] mx-auto">
                                        <div aria-hidden="true" className="absolute -inset-3 rounded-[2.2rem] opacity-60 blur-xl" style={{ backgroundImage: 'var(--image-gradient-rr)' }} />
                                        <video id="coach-film" src={film.src} poster={film.poster} controls playsInline preload="none"
                                            className="relative w-full aspect-[9/16] rounded-[2rem] bg-black object-cover border-4 border-white/10" aria-label={`${film.title}: ${coach.name} coaching, with sound`} />
                                        <p className="relative mt-3 text-center text-xs font-bold uppercase tracking-widest text-white/60">{film.line}</p>
                                    </div>
                                ) : (
                                    <div className="aspect-square rounded-3xl overflow-hidden max-w-sm mx-auto"><Photo c={coach} /></div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* CREDENTIALS */}
                {profile?.credentials && (
                    <section className="bg-rr-navy text-white" data-coach-credentials>
                        <ul className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4">
                            {profile.credentials.map((c) => (
                                <li key={c.top} className="py-6 md:py-8 px-3 md:px-5 border-t-4 border-rr-pink">
                                    <p className="text-lg md:text-2xl font-black uppercase tracking-tight leading-tight">{c.top}</p>
                                    <p className="text-sm font-semibold text-white/70 mt-1">{c.sub}</p>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {/* ABOUT */}
                <section className="py-14 md:py-20 bg-white" data-coach-about>
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-12 gap-8 md:gap-12 items-center">
                        <div className="md:col-span-4"><div className="aspect-square rounded-3xl overflow-hidden max-w-xs mx-auto md:max-w-none"><Photo c={coach} /></div></div>
                        <div className="md:col-span-8">
                            <p className={`${eyebrow} text-rr-pink`}>About {first}</p>
                            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-[0.95] mb-5">{coach.role || 'Royals Academy Coach'}</h2>
                            {coach.bio && <p className="text-rr-charcoal md:text-lg font-medium leading-relaxed mb-6">{coach.bio}</p>}
                            <p className="flex items-start gap-1.5 text-sm font-semibold text-rr-charcoal mb-7"><MapPin className="w-4 h-4 mt-0.5 shrink-0 text-rr-pink" />{coach.centres.map((c) => { const x = centreOf(c); return `${x.name}${x.address ? `, ${x.address}` : ''}`; }).join(' · ')}</p>
                            <EnquireButton onClick={book} first={first} />
                        </div>
                    </div>
                </section>

                {/* THE TECH (Andy, 8 Dec 2026): everything the Elite program uses is in this coach's lane */}
                <section className="py-14 md:py-20 bg-rr-navy text-white" data-coach-tech>
                    <div className="max-w-6xl mx-auto px-4 sm:px-6">
                        <div className="max-w-3xl mb-8 md:mb-10">
                            <p className={`${eyebrow} text-rr-light-pink`}>The tools in {first}’s lane</p>
                            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-[0.95] mb-4">Elite program technology, every session</h2>
                            <p className="text-white/80 font-medium md:text-lg leading-relaxed">Everything our Elite program players train with, {first} uses with your player: the Match Centre, Full Track AI, Str8bat, bowling maps and heat maps. Your player sees the numbers in the lane, and compares them session to session.</p>
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
                            {TECH.items.map((t) => (
                                <div key={t.key} className="bg-rr-dark border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                                    <div className="aspect-[4/5] bg-[#0b1b4d] flex items-center justify-center overflow-hidden">
                                        {t.visual.startsWith('photo:')
                                            ? <img src={t.visual.slice(6)} alt={t.caption} loading="lazy" className="w-full h-full object-cover" />
                                            : <div className={`h-full py-3 ${t.visual === 'bowling-map' ? 'w-[58%]' : 'w-[92%]'} flex items-center`}>{t.visual === 'bowling-map' ? <BowlingMap /> : <HeatMap />}</div>}
                                    </div>
                                    <div className="p-3 md:p-4 flex-1">
                                        <h3 className="text-sm md:text-base font-black uppercase tracking-tight mb-1">{t.title}</h3>
                                        <p className="text-xs md:text-[13px] text-white/75 font-medium leading-snug">{t.body}</p>
                                        {t.logos && <div className="flex flex-wrap items-center gap-2 mt-3">{t.logos.map((l) => <span key={l.name} className="bg-white rounded-lg h-7 px-2 flex items-center"><img src={l.src} alt={l.name} className="max-h-4 w-auto" /></span>)}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-10"><EnquireButton onClick={book} first={first} /></div>
                    </div>
                </section>

                {/* IN HIS WORDS: quotes from his coaching footage */}
                {profile?.quotes && (
                    <section className="py-14 md:py-20 bg-rr-dark text-white" data-coach-quotes>
                        <div className="max-w-6xl mx-auto px-4 sm:px-6">
                            <p className={`${eyebrow} text-rr-light-pink`}>In the lane, in his own words</p>
                            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-[0.95] mb-10">How {first} coaches</h2>
                            <div className="grid md:grid-cols-3 gap-5">
                                {profile.quotes.map((q) => (
                                    <figure key={q.text} className="rounded-3xl bg-white/5 border border-white/10 p-6 md:p-7 flex flex-col">
                                        <Quote className="w-8 h-8 text-rr-pink mb-4" aria-hidden="true" />
                                        <blockquote className="text-xl md:text-2xl font-black leading-snug flex-1">“{q.text}”</blockquote>
                                        <figcaption className="mt-5 text-xs font-black uppercase tracking-widest text-white/60">{q.about}</figcaption>
                                    </figure>
                                ))}
                            </div>
                            <div className="mt-10"><EnquireButton onClick={book} first={first} /></div>
                        </div>
                    </section>
                )}

                {/* PHOTOS & VIDEOS: same carousel as every page */}
                {media.length > 0 && (
                    <HomeMedia items={media} idPrefix={`coach-media-${coach.slug}`} eyebrow="Photos & videos"
                        title={<>{first} <span className="text-rr-pink">in the lane</span></>}
                        label={`Photos and videos of ${coach.name} coaching`} intro={COACH_MEDIA_INTRO[coach.slug]} sectionClass="pt-14 md:pt-20 pb-6 bg-white" />
                )}
                {media.length > 0 && <div className="bg-white pb-14 md:pb-20"><div className="max-w-6xl mx-auto px-6"><EnquireButton onClick={book} first={first} /></div></div>}

                {/* SESSIONS, WHERE, HOW IT WORKS */}
                <section className="py-14 md:py-20 bg-slate-50" data-coach-details>
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
                        <div>
                            <p className={`${eyebrow} text-rr-pink`}>Private coaching with {first}</p>
                            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-[0.95] mb-6">Sessions</h2>
                            <div className="grid sm:grid-cols-2 gap-4">
                                {['1-1', '1-2'].map((f) => (
                                    <div key={f} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
                                        <p className="text-xl font-black uppercase tracking-tight">{FORMAT_LABELS[f]}</p>
                                        <p className="text-sm text-slate-500 font-semibold mt-1">{FORMAT_BLURBS[f]}</p>
                                    </div>
                                ))}
                            </div>
                            <p className="text-sm text-rr-charcoal font-semibold mt-4">One-hour sessions in a secured indoor lane, with the full Elite program technology. <button type="button" onClick={book} className="text-rr-pink underline underline-offset-2">Enquire about pricing</button>.</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-sm font-black uppercase tracking-widest mb-3">What {first} coaches</h3>
                                <ul className="space-y-2 text-sm font-medium text-rr-charcoal">
                                    {coach.specialism && <li className="flex gap-2"><Check className="w-4 h-4 mt-0.5 text-rr-pink shrink-0" />{coach.specialism}</li>}
                                    <li className="flex gap-2"><Check className="w-4 h-4 mt-0.5 text-rr-pink shrink-0" />{coach.allAspects}</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-sm font-black uppercase tracking-widest mb-3">Where and when</h3>
                                <ul className="space-y-2 text-sm font-medium text-rr-charcoal">
                                    {coach.centres.map((c) => { const x = centreOf(c); return <li key={c} className="flex gap-2"><MapPin className="w-4 h-4 mt-0.5 text-rr-pink shrink-0" />{x.name}{x.address ? `, ${x.address}` : ''}</li>; })}
                                    <li className="flex gap-2"><Check className="w-4 h-4 mt-0.5 text-rr-pink shrink-0" />{coach.normalTimes || `Times arranged directly with ${first}.`}</li>
                                </ul>
                            </div>
                        </div>

                        {coach.terms && (
                            <div>
                                <h3 className="text-sm font-black uppercase tracking-widest mb-3">{first}’s terms</h3>
                                <p className="text-sm font-medium text-rr-charcoal leading-relaxed whitespace-pre-line">{coach.terms}</p>
                            </div>
                        )}

                        <div>
                            <h3 className="text-sm font-black uppercase tracking-widest mb-3">How it works</h3>
                            <ol className="grid sm:grid-cols-4 gap-3 text-sm font-medium text-rr-charcoal">
                                {[`Tap Enquire now and leave your details.`, `Contact ${first} (or ${first} contacts you) to agree your times.`, coach.payLinks ? `${first} books the lane and texts you a link to confirm and pay.` : `${first} books the lane and confirms your sessions.`, 'Train. Your player’s own data, every session.'].map((t, i) => (
                                    <li key={t} className="bg-white rounded-2xl border border-slate-200 p-4"><span className="block text-2xl font-black text-rr-pink mb-1">0{i + 1}</span>{t}</li>
                                ))}
                            </ol>
                        </div>
                        <EnquireButton onClick={book} first={first} />
                    </div>
                </section>

                {/* ENQUIRE */}
                <section id="book" className="py-14 md:py-20 scroll-mt-24 bg-white">
                    <div className="max-w-2xl mx-auto px-4 sm:px-6">
                        <p className={`${eyebrow} text-rr-pink`}>Next step</p>
                        <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-5">Enquire now with {first}</h2>
                        {done ? <Contact coach={coach} done={done} />
                            : open ? <Enquire coach={coach} onDone={setDone} />
                                : <button type="button" onClick={() => setOpen(true)} className="w-full bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest px-8 py-4 rounded-full transition-colors">Enquire now</button>}
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
};

export default CoachPage;
