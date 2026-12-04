import React from 'react';
import { motion } from 'framer-motion';
import ITSectionHeader from './ITSectionHeader';

// "What To Bring" (Andy, 1 Dec 2026): Royals kit every day (not in the price),
// whites and spikes for a possible match, travel essentials, and compulsory
// travel insurance that covers cricket.
const ITWhatToBring = ({ copy }) => {
    const c = copy.packing;
    return (
        <section className="py-16 md:py-20 bg-white">
            <div className="max-w-6xl mx-auto px-6">
                <ITSectionHeader eyebrow={c.eyebrow} heading={c.heading} accent={c.headingAccent} lead={c.lead} />

                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
                    {c.groups.map((g, i) => (
                        <motion.div
                            key={g.title}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.05 * i }}
                            className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
                        >
                            <h3 className="text-lg font-black text-rr-dark uppercase tracking-wide">{g.title}</h3>
                            <p className="mt-1 text-sm text-rr-charcoal/80 font-medium leading-relaxed">{g.note}</p>
                            <ul className="mt-4 space-y-2.5">
                                {g.items.map((it) => (
                                    <li key={it} className="flex items-start gap-3 text-sm md:text-base text-rr-dark font-semibold leading-snug">
                                        <span className="mt-0.5 w-5 h-5 rounded-full bg-rr-pink flex items-center justify-center shrink-0" aria-hidden="true">
                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </span>
                                        {it}
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mt-5 rounded-2xl bg-rr-navy p-6 md:p-7 flex flex-col md:flex-row md:items-start gap-4"
                    data-insurance
                >
                    <span className="w-11 h-11 rounded-xl bg-rr-pink flex items-center justify-center shrink-0" aria-hidden="true">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
                        </svg>
                    </span>
                    <div>
                        <h3 className="text-lg md:text-xl font-black text-white uppercase tracking-wide">{c.insuranceTitle}</h3>
                        <p className="mt-1.5 text-sm md:text-base text-white/80 font-medium leading-relaxed">{c.insuranceBody}</p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default ITWhatToBring;
