import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import DateOfBirthInput from '../DateOfBirthInput';
import { getPlayerTypes, TOURS, TOUR_STATUS, MIN_AGE, TOUR_START_ISO } from './itCopy';

// Where an expression of interest goes: the shared applications table only, the
// same home as every other website EOI (Spin Club, Private Coaching, …).
//
// NOT india_tour_2026_eoi. The portal's hourly sync-india-tour job mirrors every
// row of that table into the finished India 2026 tour, and provision-tour-accounts
// then creates a portal login for each one — so an enquiry about the NEXT tour
// written there would be enrolled in a tour that has already run. The 2026 rows
// stay where they are. Tour answers with no column in applications travel in
// `bio`, one per line.
//
// Which tour(s) the family wants goes in BOTH places: the tour ids in
// `tour_interest` (a text[] column, for filtering), and a readable "Tours:" line
// at the top of `bio`, so anyone reading the enquiry sees it without the ids.
const SOURCE_TAG = 'india-tour-eoi';
const PROGRAM_LABEL = 'India Tour';

// Plain labels for the admin view, whichever reading level the family saw.
const PLAYER_TYPE_LABEL = {
    royals_program: 'Already in an RRA program',
    external: 'New to the academy',
};

const getUTMParams = () => {
    const params = new URLSearchParams(window.location.search);
    return {
        utm_source: params.get('utm_source') || null,
        utm_medium: params.get('utm_medium') || null,
        utm_campaign: params.get('utm_campaign') || null,
    };
};

const calcAge = (dob, on = new Date()) => {
    if (!dob) return null;
    const birth = new Date(dob);
    if (isNaN(birth.getTime())) return null;
    const today = on;
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
};

const RELATIONSHIP_OPTIONS = ['Mother', 'Father', 'Guardian', 'Other'];
const SKILL_OPTIONS = ['Batsman', 'Wicketkeeper', 'Fast bowler', 'Off spinner', 'Leg spinner'];

const labelClass = 'block text-xs font-black text-rr-dark uppercase tracking-widest mb-2';
const helperClass = 'text-xs text-rr-charcoal/60 font-medium mt-1';
const sectionHeading = 'text-base font-black text-rr-dark uppercase tracking-widest mb-5 pb-3 border-b border-slate-100';

const Field = ({ label, name, value, onChange, error, type = 'text', placeholder, required, optional, helper }) => {
    const inputClass = `w-full bg-slate-50 border ${error ? 'border-red-400' : 'border-slate-200'} rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-sm placeholder-slate-400`;
    return (
        <div data-error={!!error}>
            <label className={labelClass}>
                {label} {required && <span className="text-rr-pink">*</span>}
                {optional && <span className="normal-case font-medium text-rr-charcoal/50">(optional)</span>}
            </label>
            <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} className={inputClass} />
            {helper && <p className={helperClass}>{helper}</p>}
            {error && <p className="text-red-500 text-xs font-medium mt-1">{error}</p>}
        </div>
    );
};

const GuardianFields = ({ idx, data, onChange, errors, required }) => {
    const p = `guardian${idx}`;
    const selectClass = 'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-sm appearance-none cursor-pointer';
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Parent / Guardian Name" name={`${p}_name`} value={data[`${p}_name`]} onChange={onChange} error={errors[`${p}_name`]} placeholder="e.g. Jane Smith" required={required} />
                <div>
                    <label className={labelClass}>Relationship {required && <span className="text-rr-pink">*</span>}</label>
                    <select name={`${p}_relationship`} value={data[`${p}_relationship`]} onChange={onChange} className={selectClass}>
                        <option value="">Select…</option>
                        {RELATIONSHIP_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Email" type="email" name={`${p}_email`} value={data[`${p}_email`]} onChange={onChange} error={errors[`${p}_email`]} placeholder="jane@email.com" required={required} />
                <Field label="Phone" type="tel" name={`${p}_phone`} value={data[`${p}_phone`]} onChange={onChange} error={errors[`${p}_phone`]} placeholder="0412 345 678" required={required} />
            </div>
        </div>
    );
};

const ITForm = ({ copy, referralCode, referralName }) => {
    const fc = copy.form;

    // Applications closed: the form must not accept anything. Returned before any
    // form state is set up, so there is no way to submit from this page.
    if (TOUR_STATUS === 'closed') {
        const c = copy.hero;
        return (
            <section className="py-24 bg-rr-navy">
                <div className="max-w-3xl mx-auto px-6 text-center">
                    <span className="inline-flex items-center gap-2 bg-rr-pink rounded-full px-4 py-2.5 mb-6">
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        <span className="text-xs font-black text-white uppercase tracking-[0.2em]">
                            {c.closedBadge}
                        </span>
                    </span>
                    <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight leading-none">
                        {c.closedHeading}
                    </h2>
                    <p className="text-base md:text-lg text-white/75 font-medium leading-relaxed mt-5">
                        {c.closedBody}
                    </p>
                    <p className="text-lg md:text-xl font-black text-rr-pink uppercase tracking-wide mt-8">
                        {c.closedNext}
                    </p>
                    <p className="text-sm text-white/60 font-medium mt-6">
                        Questions in the meantime? Email{' '}
                        <a href="mailto:info@rramelbourne.com" className="text-white underline">
                            info@rramelbourne.com
                        </a>
                    </p>
                </div>
            </section>
        );
    }

    const PLAYER_TYPES = getPlayerTypes(copy);
    // With only one tour on offer there is nothing to choose: it is pre-selected and
    // shown as a fixed card instead of a checkbox.
    const singleTour = TOURS.length === 1;
    const [form, setForm] = useState({
        tours: singleTour ? [TOURS[0].id] : [], // TOURS ids the family ticked; at least one required
        player_type: '',
        player_name: '',
        player_dob: '',
        current_club: '',
        highest_level: '',
        primary_skill: '',
        secondary_skill: '',
        player_email: '',
        player_phone: '',
        guardian1_name: '', guardian1_relationship: '', guardian1_email: '', guardian1_phone: '',
        guardian2_name: '', guardian2_relationship: '', guardian2_email: '', guardian2_phone: '',
    });
    const [showGuardian2, setShowGuardian2] = useState(false);
    const [consent, setConsent] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const age = calcAge(form.player_dob);
    // Age on the day the tour starts: the minimum is 12 then (Andy, 1 Dec 2026).
    const ageAtTour = calcAge(form.player_dob, new Date(`${TOUR_START_ISO}T00:00:00`));
    const isMinor = age !== null && age < 18;
    const isAdult = age !== null && age >= 18;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
    };

    // Tick or untick one tour. The stored list always follows TOURS order, so
    // several tours are recorded the same way whichever box was ticked first.
    const toggleTour = (id) => {
        setForm(prev => {
            const picked = new Set(prev.tours);
            if (picked.has(id)) picked.delete(id);
            else picked.add(id);
            return { ...prev, tours: TOURS.map(t => t.id).filter(t => picked.has(t)) };
        });
        if (errors.tours) setErrors(prev => ({ ...prev, tours: undefined }));
    };

    const selectedTours = TOURS.filter(t => form.tours.includes(t.id));

    const validate = () => {
        const next = {};
        if (selectedTours.length === 0) next.tours = fc.toursError;
        if (!form.player_type) next.player_type = fc.playerTypeError;
        if (!form.player_name.trim()) next.player_name = "Player's full name is required.";
        if (!form.player_dob || age === null) next.player_dob = 'Please enter a valid date of birth.';
        else if (ageAtTour < MIN_AGE) next.player_dob = fc.minAgeError;
        if (!form.current_club.trim()) next.current_club = 'Current club is required.';
        if (!form.highest_level.trim()) next.highest_level = 'Highest level played is required.';
        if (!form.primary_skill) next.primary_skill = 'Please select a primary skill.';

        if (isMinor) {
            if (!form.guardian1_name.trim()) next.guardian1_name = 'Parent/guardian name is required.';
            if (!form.guardian1_email.trim() || !/\S+@\S+\.\S+/.test(form.guardian1_email)) next.guardian1_email = 'A valid parent/guardian email is required.';
            if (!form.guardian1_phone.trim()) next.guardian1_phone = 'Parent/guardian phone is required.';
        }
        if (isAdult) {
            if (!form.player_email.trim() || !/\S+@\S+\.\S+/.test(form.player_email)) next.player_email = 'A valid email is required.';
            if (!form.player_phone.trim()) next.player_phone = 'Phone number is required.';
        }
        if (!consent) next.consent = 'Please agree to be contacted.';

        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) {
            setTimeout(() => {
                const el = document.querySelector('[data-error="true"]');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 80);
            return;
        }
        setSubmitting(true);

        try {
            const utm = getUTMParams();
            const nameParts = form.player_name.trim().split(' ');
            const bio = [
                `Tours: ${selectedTours.map(t => t.window).join('; ')}`,
                form.player_type && `Player type: ${PLAYER_TYPE_LABEL[form.player_type]}`,
                form.secondary_skill && `Secondary skill: ${form.secondary_skill}`,
                form.guardian1_relationship && `Parent/guardian 1: ${form.guardian1_relationship}`,
                form.guardian2_relationship && `Parent/guardian 2: ${form.guardian2_relationship}`,
                referralCode && `Referral: ${referralCode}${referralName ? ` (${referralName})` : ''}`,
                'Agreed to be contacted about India tours: yes',
            ].filter(Boolean).join('\n');

            const { error: insertError } = await supabase.from('applications').insert([{
                first_name: nameParts[0] || '',
                last_name: nameParts.slice(1).join(' ') || '',
                dob: form.player_dob || null,
                age,
                club: form.current_club.trim() || null,
                experience_level: form.highest_level.trim() || null,
                cricket_type: form.primary_skill || null,
                email: (form.player_email || form.guardian1_email).trim() || null,
                phone: (form.player_phone || form.guardian1_phone).trim() || null,
                parent1_name: form.guardian1_name.trim() || null,
                parent1_email: form.guardian1_email.trim() || null,
                parent1_phone: form.guardian1_phone.trim() || null,
                parent2_name: form.guardian2_name.trim() || null,
                parent2_email: form.guardian2_email.trim() || null,
                parent2_phone: form.guardian2_phone.trim() || null,
                source: SOURCE_TAG,
                program: PROGRAM_LABEL,
                program_type: SOURCE_TAG,
                tour_interest: selectedTours.map(t => t.id),
                bio,
                page_referrer: document.referrer || null,
                ...utm,
            }]);
            if (insertError) throw insertError;

            setSubmitted(true);
            window.scrollTo({ top: document.getElementById('register')?.offsetTop || 0, behavior: 'smooth' });
        } catch (err) {
            console.error('India Tour EOI submission error:', err);
            setErrors({ form: 'Something went wrong. Please try again, or email info@rramelbourne.com.' });
        } finally {
            setSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <section className="py-24 bg-rr-navy">
                <div className="max-w-2xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="bg-white rounded-2xl p-10 text-center"
                    >
                        <div className="w-16 h-16 rounded-full bg-rr-pink/10 border border-rr-pink/30 flex items-center justify-center mx-auto mb-6">
                            <svg className="w-8 h-8 text-rr-pink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-black text-rr-dark uppercase tracking-wide mb-4">You're On The List</h2>
                        <div className="w-16 h-1 rounded-full bg-rr-pink mx-auto mb-6" />
                        <p className="text-rr-charcoal font-medium leading-relaxed">
                            Thanks <strong>{form.player_name.split(' ')[0]}</strong>. You have registered interest in:
                        </p>
                        <ul className="mt-3 space-y-1">
                            {selectedTours.map(t => (
                                <li key={t.id} className="text-rr-dark font-black">{t.window}</li>
                            ))}
                        </ul>
                        <p className="text-rr-charcoal font-medium leading-relaxed mt-4">
                            We will write to you with the exact price and what it includes. You have not
                            paid anything, and no place is held.
                        </p>
                    </motion.div>
                </div>
            </section>
        );
    }

    return (
        <section className="py-24 bg-rr-navy">
            <div className="max-w-3xl mx-auto px-6">
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 bg-rr-pink/10 border border-rr-pink/30 rounded-full px-4 py-2 mb-6"
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-rr-pink animate-pulse" />
                        <span className="text-xs font-bold text-rr-pink uppercase tracking-widest">{fc.badge}</span>
                    </motion.div>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.05 }}
                        className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight mb-4"
                    >
{fc.heading} <span className="text-rr-pink">{fc.headingAccent}</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-white/70 font-medium"
                    >
{fc.lead}
                    </motion.p>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.12 }}
                    className="bg-white rounded-2xl p-8 md:p-10"
                >
                    <form onSubmit={handleSubmit} noValidate>
                        {/* Which tour. With several tours: real checkboxes (visually hidden, still
                            focusable), at least one required. With one tour: a fixed card. */}
                        <div
                            role="group"
                            aria-labelledby="tours-heading"
                            aria-describedby="tours-lead"
                            className="mb-8"
                            data-error={!!errors.tours}
                        >
                            <h3 id="tours-heading" className={sectionHeading}>{fc.toursHeading}</h3>
                            <p id="tours-lead" className="text-sm text-rr-charcoal font-medium leading-relaxed -mt-2 mb-5">
                                {fc.toursLead}
                            </p>
                            {singleTour ? (
                                <div className="rounded-xl border-2 border-rr-pink bg-rr-pink/5 p-5" data-tour={TOURS[0].id}>
                                    <span className="block text-sm font-black text-rr-dark uppercase tracking-wide leading-snug">
                                        {TOURS[0].window}
                                    </span>
                                    <span className="block text-xs text-rr-charcoal/70 font-medium mt-1">
                                        {copy.hero.tourLength}
                                    </span>
                                </div>
                            ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {TOURS.map((t) => {
                                    const checked = form.tours.includes(t.id);
                                    return (
                                        <label
                                            key={t.id}
                                            className={`relative block cursor-pointer rounded-xl border-2 p-5 transition-all focus-within:ring-2 focus-within:ring-rr-pink/40 ${
                                                checked
                                                    ? 'border-rr-pink bg-rr-pink/5'
                                                    : errors.tours
                                                        ? 'border-red-300 bg-slate-50 hover:border-rr-pink/60'
                                                        : 'border-slate-200 bg-slate-50 hover:border-rr-pink/60'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                name="tour_interest"
                                                value={t.id}
                                                checked={checked}
                                                onChange={() => toggleTour(t.id)}
                                                className="sr-only"
                                                data-tour={t.id}
                                            />
                                            <span className="flex items-start gap-3">
                                                <span
                                                    aria-hidden="true"
                                                    className={`mt-0.5 w-5 h-5 rounded shrink-0 border-2 flex items-center justify-center transition-all ${
                                                        checked ? 'bg-rr-pink border-rr-pink' : 'border-slate-300 bg-white'
                                                    }`}
                                                >
                                                    {checked && (
                                                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    )}
                                                </span>
                                                <span>
                                                    <span className="block text-sm font-black text-rr-dark uppercase tracking-wide leading-snug">
                                                        {t.window}
                                                    </span>
                                                    <span className="block text-xs text-rr-charcoal/70 font-medium mt-1">
                                                        {copy.hero.tourLength}
                                                    </span>
                                                </span>
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                            )}
                            {errors.tours && <p role="alert" className="text-red-500 text-xs font-medium mt-2">{errors.tours}</p>}
                        </div>

                        {/* Does the player already train with us — a plain question now, no price. */}
                        <div className="mb-8" data-error={!!errors.player_type}>
                            <h3 className={sectionHeading}>{fc.playerTypeHeading}</h3>
                            <p className="text-sm text-rr-charcoal font-medium leading-relaxed -mt-2 mb-5">
{fc.playerTypeLead}
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {PLAYER_TYPES.map((t) => {
                                    const selected = form.player_type === t.key;
                                    return (
                                        <button
                                            type="button"
                                            key={t.key}
                                            onClick={() => {
                                                setForm(prev => ({ ...prev, player_type: t.key }));
                                                if (errors.player_type) setErrors(prev => ({ ...prev, player_type: undefined }));
                                            }}
                                            aria-pressed={selected}
                                            className={`text-left rounded-xl border-2 p-5 transition-all ${
                                                selected
                                                    ? 'border-rr-pink bg-rr-pink/5'
                                                    : errors.player_type
                                                        ? 'border-red-300 bg-slate-50 hover:border-rr-pink/60'
                                                        : 'border-slate-200 bg-slate-50 hover:border-rr-pink/60'
                                            }`}
                                        >
                                            <span className="flex items-center gap-3">
                                                <span
                                                    className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                                                        selected ? 'border-rr-pink' : 'border-slate-300'
                                                    }`}
                                                >
                                                    {selected && <span className="w-2.5 h-2.5 rounded-full bg-rr-pink" />}
                                                </span>
                                                <span className="text-sm font-black text-rr-dark uppercase tracking-wide">
                                                    {t.heading}
                                                </span>
                                            </span>
                                            <span className="block text-sm text-rr-charcoal font-medium leading-relaxed mt-3">
                                                {t.who}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.player_type && <p className="text-red-500 text-xs font-medium mt-2">{errors.player_type}</p>}
                        </div>

                        {/* Player details */}
                        <div className="mb-8">
                            <h3 className={sectionHeading}>Player Details</h3>
                            <div className="space-y-5">
                                <Field label="Player's Full Name" name="player_name" value={form.player_name} onChange={handleChange} error={errors.player_name} placeholder="e.g. Sam Smith" required />

                                <div data-error={!!errors.player_dob}>
                                    <DateOfBirthInput value={form.player_dob} onChange={(v) => { setForm(prev => ({ ...prev, player_dob: v })); if (errors.player_dob) setErrors(prev => ({ ...prev, player_dob: undefined })); }} required />
                                    {age !== null && (
                                        <div className="-mt-3 mb-1 flex items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 bg-rr-pink/10 text-rr-pink text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                                                Age: {age}
                                            </span>
                                            <span className="text-xs text-rr-charcoal/60 font-medium">
                                                {isMinor ? 'Under 18 — parent/guardian details required below.' : '18 or over — parent/guardian details optional.'}
                                            </span>
                                        </div>
                                    )}
                                    {errors.player_dob && <p className="text-red-500 text-xs font-medium mt-1">{errors.player_dob}</p>}
                                </div>

                                <Field label="Current Club" name="current_club" value={form.current_club} onChange={handleChange} error={errors.current_club} placeholder="e.g. Northcote CC" required />

                                <Field
                                    label="Highest Level of Cricket Played"
                                    name="highest_level"
                                    value={form.highest_level}
                                    onChange={handleChange}
                                    error={errors.highest_level}
                                    placeholder="e.g. Premier Cricket U16, District representative…"
                                    helper="Tell us the highest level where you've played more than six games."
                                    required
                                />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div data-error={!!errors.primary_skill}>
                                        <label className={labelClass}>Primary Skill <span className="text-rr-pink">*</span></label>
                                        <select
                                            name="primary_skill"
                                            value={form.primary_skill}
                                            onChange={handleChange}
                                            className={`w-full bg-slate-50 border ${errors.primary_skill ? 'border-red-400' : 'border-slate-200'} rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-sm appearance-none cursor-pointer`}
                                        >
                                            <option value="">Select…</option>
                                            {SKILL_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                                        </select>
                                        {errors.primary_skill && <p className="text-red-500 text-xs font-medium mt-1">{errors.primary_skill}</p>}
                                    </div>
                                    <div>
                                        <label className={labelClass}>Secondary Skill <span className="normal-case font-medium text-rr-charcoal/50">(optional)</span></label>
                                        <select
                                            name="secondary_skill"
                                            value={form.secondary_skill}
                                            onChange={handleChange}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-rr-dark font-medium focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 transition-all text-sm appearance-none cursor-pointer"
                                        >
                                            <option value="">Select…</option>
                                            {SKILL_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Player contact */}
                        <div className="mb-8">
                            <h3 className={sectionHeading}>Player Contact</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <Field label="Player Email" type="email" name="player_email" value={form.player_email} onChange={handleChange} error={errors.player_email} placeholder="player@email.com" required={isAdult} optional={!isAdult} />
                                <Field label="Player Phone" type="tel" name="player_phone" value={form.player_phone} onChange={handleChange} error={errors.player_phone} placeholder="0412 345 678" required={isAdult} optional={!isAdult} />
                            </div>
                        </div>

                        {/* Parent / guardian */}
                        <div className="mb-8">
                            <h3 className={sectionHeading}>
                                Parent / Guardian {isMinor ? '' : <span className="normal-case font-medium text-rr-charcoal/50">(optional for over-18s)</span>}
                            </h3>
                            <GuardianFields idx={1} data={form} onChange={handleChange} errors={errors} required={isMinor} />

                            <AnimatePresence initial={false}>
                                {showGuardian2 && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                                        className="overflow-hidden"
                                    >
                                        <div className="pt-6 mt-6 border-t border-slate-100">
                                            <p className="text-xs font-black text-rr-charcoal uppercase tracking-widest mb-4">Second Parent / Guardian</p>
                                            <GuardianFields idx={2} data={form} onChange={handleChange} errors={errors} required={false} />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {!showGuardian2 && (
                                <button type="button" onClick={() => setShowGuardian2(true)} className="mt-4 text-sm font-bold text-rr-pink hover:text-rr-light-pink uppercase tracking-wide inline-flex items-center gap-2">
                                    <span className="text-lg leading-none">+</span> Add a second parent / guardian
                                </button>
                            )}
                        </div>

                        {/* Consent */}
                        <div className="mb-8 pt-6 border-t border-slate-100">
                            <label className="flex items-start gap-3 cursor-pointer group">
                                <span
                                    onClick={() => setConsent(v => !v)}
                                    className={`mt-0.5 w-5 h-5 rounded shrink-0 border-2 flex items-center justify-center transition-all ${consent ? 'bg-rr-pink border-rr-pink' : 'border-slate-300 bg-white group-hover:border-rr-pink'}`}
                                >
                                    {consent && (
                                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </span>
                                <span className="text-rr-charcoal text-sm font-medium leading-relaxed">
                                    I agree to be contacted by Rajasthan Royals Academy Melbourne about India tours
                                    and consent to my information being stored in line with the{' '}
                                    <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-rr-pink hover:underline font-bold">privacy policy</a>.
                                </span>
                            </label>
                            {errors.consent && <p className="text-red-500 text-xs font-medium mt-1 ml-8">{errors.consent}</p>}
                        </div>

                        {errors.form && (
                            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                                <p className="text-red-600 text-sm font-medium">{errors.form}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            data-cta="submit-eoi"
                            className="w-full bg-rr-pink hover:bg-rr-light-pink disabled:opacity-60 disabled:cursor-not-allowed text-white font-black uppercase tracking-widest py-4 rounded-full transition-all duration-300 hover:shadow-[0_0_28px_rgba(229,6,149,0.45)] flex items-center justify-center gap-3"
                        >
                            {submitting ? (
                                <>
                                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                    </svg>
                                    Submitting…
                                </>
                            ) : (
                                <>
                                    {copy.hero.cta}
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                    </svg>
                                </>
                            )}
                        </button>
                    </form>
                </motion.div>
            </div>
        </section>
    );
};

export default ITForm;
