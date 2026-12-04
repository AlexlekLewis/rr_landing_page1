import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, MessageCircle, Mail } from 'lucide-react';
import HpcQuestionForm from './HpcQuestionForm';
import { faq, scrollToId } from './hpcHubCopy';
import { smsHref } from '../../lib/hpcQuestion';
import { SMS_DISPLAY, INFO_EMAIL } from '../../lib/academyContact';

// /tours#questions: questions & answers for the HPC Camp 2027, plus "Ask us anything" (emails
// Andy and Alex, api/hpc-question.js), text and email, and a nudge to ask live at an Info Night.
// Every answer comes from site copy (./hpcHubCopy.js). Andy, 2 Dec 2026: /tours is the one page.

const Eyebrow = ({ children }) => (
    <p className="text-xs font-black uppercase tracking-[0.25em] text-rr-pink mb-3">{children}</p>
);

const FaqItem = ({ item, open, onToggle }) => (
    <li className="border-b border-slate-200 last:border-0">
        <h3>
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                aria-controls={`faq-${item.id}`}
                id={`faq-${item.id}-q`}
                data-faq={item.id}
                className="w-full flex items-center justify-between gap-4 py-4 md:py-5 text-left"
            >
                <span className="text-base md:text-lg font-black text-rr-dark leading-snug">{item.q}</span>
                <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center transition-colors ${open ? 'bg-rr-pink text-white' : 'bg-slate-100 text-rr-dark'}`}>
                    <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </span>
            </button>
        </h3>
        <div id={`faq-${item.id}`} role="region" aria-labelledby={`faq-${item.id}-q`} hidden={!open} className="pb-5 pr-2 md:pr-12">
            {item.a.map((p) => <p key={p} className="text-[15px] md:text-base text-rr-charcoal font-medium leading-relaxed mb-2 last:mb-0">{p}</p>)}
            {item.link && (
                <a href={item.link.href} data-cta={`tours-faq-${item.id}`} className="mt-3 inline-flex items-center gap-2 text-sm font-black text-rr-pink hover:underline">
                    {item.link.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
            )}
        </div>
    </li>
);

const ITQuestions = ({ onTrack }) => {
    const items = useMemo(() => faq(), []);
    const [open, setOpen] = useState(items[0]?.id || null);
    return (
        <section className="bg-white py-14 md:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="max-w-3xl">
                    <Eyebrow>Questions & answers</Eyebrow>
                    <h2 className="text-4xl md:text-6xl font-black text-rr-dark uppercase tracking-tighter leading-[0.92]">
                        Your questions, <span className="text-rr-pink">answered</span>
                    </h2>
                    <p className="mt-5 text-base md:text-lg text-rr-charcoal font-medium leading-relaxed">
                        Straight answers for players and parents. Can’t see yours? Ask us below.
                    </p>
                </div>

                <ul className="mt-8 md:mt-10 max-w-4xl border-t border-slate-200" data-faq-list>
                    {items.map((item) => (
                        <FaqItem key={item.id} item={item} open={open === item.id} onToggle={() => setOpen(open === item.id ? null : item.id)} />
                    ))}
                </ul>

                <div id="ask" className="mt-14 md:mt-20 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 lg:gap-12 items-start scroll-mt-24">
                    <div>
                        <h3 className="text-3xl md:text-4xl font-black text-rr-dark uppercase tracking-tight leading-none">
                            Ask us <span className="text-rr-pink">anything</span>
                        </h3>
                        <p className="mt-3 mb-6 text-rr-charcoal font-medium">Andy or Alex will reply within one business day.</p>
                        <HpcQuestionForm onTrack={onTrack} />
                    </div>
                    <div className="space-y-4 lg:pt-[92px]">
                        <div className="rounded-2xl bg-gradient-to-br from-rr-dark via-rr-navy to-rr-blue p-6 md:p-8 text-white">
                            <h3 className="text-2xl font-black uppercase tracking-tight">Prefer to text?</h3>
                            <p className="mt-2 text-white/80 font-medium">Send us a text and we’ll get back to you.</p>
                            <a href={smsHref()} data-cta="tours-text" className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest text-sm px-6 py-4 rounded-full transition-colors">
                                <MessageCircle className="w-4 h-4" aria-hidden="true" /> Text {SMS_DISPLAY}
                            </a>
                            <a href={`mailto:${INFO_EMAIL}?subject=${encodeURIComponent('HPC Camp 2027 question')}`} data-cta="tours-email" className="mt-3 w-full inline-flex items-center justify-center gap-2 border border-white/30 hover:border-rr-pink text-white font-black tracking-wide text-sm px-6 py-3.5 rounded-full transition-colors break-all">
                                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" /> {INFO_EMAIL}
                            </a>
                        </div>
                        <button type="button" onClick={() => scrollToId('info-night')} data-cta="tours-ask-live" className="w-full text-left rounded-2xl border border-slate-200 bg-slate-50 hover:border-rr-pink p-5 md:p-6 transition-colors">
                            <span className="block text-base font-black text-rr-dark">Or ask Andy and Alex live at the next Info Night.</span>
                            <span className="mt-1 inline-flex items-center gap-2 text-sm font-black text-rr-pink uppercase tracking-wider">Save a free place <ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ITQuestions;
