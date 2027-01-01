import React, { useRef, useState } from 'react';
import { signupFetch } from '../../lib/journey';
import { Link } from 'react-router-dom';
import { Check, Loader2, Send } from 'lucide-react';
import { getAttribution } from '../../lib/attribution';
import { track as pixel } from '../../lib/metaPixel';
import { validateQuestion, ROLES, MAX } from '../../lib/hpcQuestion';
import { BOOK_HREF } from './hpcHubCopy';

// "Ask us anything" on /hpc. POSTs to /api/hpc-question, which saves it (hpc_camp_questions),
// emails Andy and Alex (reply-to the asker) and sends the asker an acknowledgement.
// FREE, so no training-shirt step and no governance boxes (CLAUDE.md scope).

const label = 'block text-xs font-black text-rr-dark uppercase tracking-widest mb-2';
const inputCls = (err) =>
    `w-full bg-slate-50 border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-base placeholder-slate-400`;
const Err = ({ id, children }) => (children ? <p id={id} role="alert" className="text-red-500 text-xs font-medium mt-1.5">{children}</p> : null);
const Optional = () => <span className="normal-case tracking-normal font-medium text-rr-charcoal/50">(optional)</span>;
const Req = () => <span className="text-rr-pink">*</span>;

const Field = ({ id, title, value, onChange, error, type = 'text', placeholder, optional, autoComplete, inputMode, maxLength }) => (
    <div data-error={!!error}>
        <label htmlFor={id} className={label}>{title} {optional ? <Optional /> : <Req />}</label>
        <input
            id={id} name={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
            autoComplete={autoComplete} inputMode={inputMode} maxLength={maxLength} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
            className={inputCls(error)}
        />
        <Err id={`${id}-err`}>{error}</Err>
    </div>
);

const EMPTY = { name: '', email: '', mobile: '', role: '', question: '', website: '' };

const HpcQuestionForm = ({ onTrack }) => {
    const [f, setF] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(null); // { id, name }
    const started = useRef(false);
    const leadSent = useRef(false);
    const top = useRef(null);

    const track = (type, data) => { try { onTrack?.(type, { form: 'hpc-question', ...data }); } catch { /* never blocks */ } };
    const onFirstTouch = () => { if (!started.current) { started.current = true; track('form_start'); } };
    const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined })); };

    if (done) {
        const first = done.name.split(/\s+/)[0];
        return (
            <div ref={top} className="bg-white rounded-2xl border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-7 sm:p-9 text-center" data-question-sent role="status">
                <span className="mx-auto flex items-center justify-center w-14 h-14 rounded-full bg-rr-pink text-white"><Check className="w-7 h-7" strokeWidth={3} /></span>
                <h3 className="mt-5 text-2xl md:text-3xl font-black text-rr-dark tracking-tight">Thanks, {first}. Question sent.</h3>
                <p className="mt-3 text-rr-charcoal font-medium leading-relaxed">
                    Andy or Alex will reply within one business day, by email to <span className="block font-bold text-rr-dark [overflow-wrap:anywhere]">{done.email}</span>
                </p>
                <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                    <button type="button" onClick={() => document.getElementById('info-night')?.scrollIntoView({ behavior: 'smooth' })} data-cta="hpc-question-sent-infonight"
                        className="inline-flex items-center justify-center bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest text-sm px-7 py-4 rounded-full transition-colors">
                        Join a free Info Night
                    </button>
                    <Link to={BOOK_HREF} data-cta="hpc-question-sent-secure" className="inline-flex items-center justify-center border-2 border-slate-200 hover:border-rr-pink text-rr-dark font-black uppercase tracking-widest text-sm px-7 py-4 rounded-full transition-colors">
                        Secure your place
                    </Link>
                </div>
                <button type="button" onClick={() => { setDone(null); setF((x) => ({ ...x, question: '' })); }} className="mt-6 text-sm font-bold text-rr-pink hover:underline">
                    Ask another question
                </button>
            </div>
        );
    }

    const submit = async (e) => {
        e.preventDefault();
        setFormError('');
        const { errors: errs } = validateQuestion(f);
        if (Object.keys(errs).length) {
            setErrors(errs);
            setFormError('Please fix the highlighted fields.');
            setTimeout(() => document.querySelector('[data-question-form] [data-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30);
            return;
        }
        setBusy(true);
        track('form_submit', { role: f.role });
        try {
            const a = getAttribution();
            const r = await signupFetch('/api/hpc-question', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...f,
                    page_referrer: (typeof document !== 'undefined' && document.referrer) || null,
                    attribution: { utm_source: a.utm_source, utm_medium: a.utm_medium, utm_campaign: a.utm_campaign, utm_content: a.utm_content, utm_term: a.utm_term, fbclid: a.fbclid, fbc: a.fbc, fbp: a.fbp },
                }),
            });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || !j.ok) {
                if (j.errors) setErrors(j.errors);
                setFormError(j.error || 'Something went wrong. Please try again.');
                setBusy(false);
                return;
            }
            if (!leadSent.current) {
                leadSent.current = true;
                pixel('Lead', { content_name: 'HPC Camp question', content_category: 'hpc-question' }, { eventID: j.id });
            }
            setDone({ id: j.id, name: f.name.trim(), email: f.email.trim().toLowerCase() });
            setBusy(false);
            setTimeout(() => document.getElementById('ask')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
        } catch {
            setFormError('We couldn’t reach our server. Please check your connection and try again.');
            setBusy(false);
        }
    };

    const left = MAX.question - f.question.length;

    return (
        <form onSubmit={submit} onFocusCapture={onFirstTouch} onPointerDownCapture={onFirstTouch} noValidate className="relative bg-white rounded-2xl border border-slate-200 shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-5 sm:p-8 space-y-5" data-question-form>
            <div data-error={!!errors.role}>
                <p id="q-role" className={label}>Who’s asking? <Req /></p>
                <div role="radiogroup" aria-labelledby="q-role" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ROLES.map((o) => {
                        const on = f.role === o.value;
                        return (
                            <button
                                key={o.value} type="button" role="radio" aria-checked={on} onClick={() => set('role')(o.value)} data-value={o.value}
                                className={`h-12 rounded-xl border-2 text-sm font-black transition-colors ${on ? 'border-rr-pink bg-rr-pink text-white' : `${errors.role ? 'border-red-300' : 'border-slate-200'} bg-slate-50 text-rr-dark hover:border-rr-pink/60`}`}
                            >
                                {o.label}
                            </button>
                        );
                    })}
                </div>
                <Err>{errors.role}</Err>
            </div>

            <div data-error={!!errors.question}>
                <label htmlFor="q-question" className={label}>Your question <Req /></label>
                <textarea
                    id="q-question" rows={4} value={f.question} onChange={(e) => set('question')(e.target.value)} maxLength={MAX.question}
                    aria-invalid={!!errors.question} aria-describedby="q-question-help"
                    placeholder="Ask us anything about the camp"
                    className={`${inputCls(errors.question)} resize-y`}
                />
                <div className="flex justify-between gap-3">
                    <Err>{errors.question}</Err>
                    <p id="q-question-help" className={`ml-auto text-xs font-medium mt-1.5 ${left < 100 ? 'text-rr-pink' : 'text-rr-charcoal/50'}`}>{left.toLocaleString('en-AU')} characters left</p>
                </div>
            </div>

            <Field id="q-name" title="Your name" value={f.name} onChange={set('name')} error={errors.name} placeholder="Your full name" autoComplete="name" maxLength={MAX.name} />
            <Field id="q-email" title="Email" type="email" inputMode="email" value={f.email} onChange={set('email')} error={errors.email} placeholder="you@example.com" autoComplete="email" maxLength={MAX.email} />
            <Field id="q-mobile" title="Mobile" optional type="tel" inputMode="tel" value={f.mobile} onChange={set('mobile')} error={errors.mobile} placeholder="0412 345 678" autoComplete="tel" maxLength={MAX.mobile} />

            {/* Honeypot: hidden from people, bots fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                <label htmlFor="q-website">Website</label>
                <input id="q-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set('website')(e.target.value)} />
            </div>

            {formError && <p role="alert" className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3">{formError}</p>}

            <button type="submit" disabled={busy} data-cta="hpc-question-submit"
                className="w-full inline-flex items-center justify-center gap-3 bg-rr-pink hover:bg-rr-light-pink disabled:opacity-70 text-white font-black uppercase tracking-widest text-base px-8 py-4 rounded-full transition-all duration-300 hover:shadow-[0_0_28px_rgba(225,31,143,0.45)]">
                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" aria-hidden="true" />}
                Send my question
            </button>
            <p className="text-center text-xs text-rr-charcoal/60 font-medium -mt-2">
                Andy or Alex will reply within one business day. We use your details to answer your question. <a href="/privacy-policy" target="_blank" rel="noreferrer" className="text-rr-pink font-bold hover:underline">Privacy Policy</a>
            </p>
        </form>
    );
};

export default HpcQuestionForm;
