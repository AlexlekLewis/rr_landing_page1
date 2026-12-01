import React from 'react';
import { motion } from 'framer-motion';
import ITSectionHeader from './ITSectionHeader';
import ITRegisterButton from './ITRegisterButton';

// "What You Take Home": a short strip of outcomes (Andy, 1 Dec 2026). The place
// itself is shown in ITHomeOfRoyals (photo tiles); this says what the player gets.
const ITBenefits = ({ copy }) => {
    const c = copy.benefits;
    return (
        <section className="py-16 md:py-20 bg-white">
            <div className="max-w-6xl mx-auto px-6">
                <ITSectionHeader eyebrow={c.eyebrow} heading={c.heading} accent={c.headingAccent} />

                <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {c.items.map((b, i) => (
                        <motion.li
                            key={b.title}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.05 * i }}
                            className="relative rounded-2xl border border-slate-200 bg-slate-50 p-5 md:p-6"
                        >
                            <span className="block text-3xl font-black text-rr-pink leading-none">
                                {String(i + 1).padStart(2, '0')}
                            </span>
                            <h3 className="mt-3 text-base md:text-lg font-black text-rr-dark uppercase tracking-wide leading-snug">
                                {b.title}
                            </h3>
                            <p className="mt-1.5 text-sm text-rr-charcoal font-medium leading-relaxed">{b.body}</p>
                        </motion.li>
                    ))}
                </ol>
                <p className="mt-4 text-xs text-rr-charcoal/70 font-medium">{c.note}</p>

                <div className="mt-8">
                    <ITRegisterButton label={copy.hero.cta} id="benefits-register" />
                </div>
            </div>
        </section>
    );
};

export default ITBenefits;
