import React from 'react';
import { motion } from 'framer-motion';
import ITSectionHeader from './ITSectionHeader';
import ITRegisterButton from './ITRegisterButton';
import { TAKE_HOME_PHOTOS } from './itMedia';

// "What You Take Home": a photo mosaic with the words over each photo (Andy,
// 1 Dec 2026: "not world class … use images like in the box where the text is").
// Four equal photo boxes, one photo each (Andy: "I don't want large … just one in
// each of the boxes"): 2 across on phones, 4 across on desktop. Photos live in assets/india-tour-2026/take-home/.

const ITBenefits = ({ copy }) => {
    const c = copy.benefits;
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="max-w-6xl mx-auto px-6">
                <ITSectionHeader eyebrow={c.eyebrow} heading={c.heading} accent={c.headingAccent} />

                <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                    {c.items.map((b, i) => (
                        <motion.li
                            key={b.title}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.06 * i }}
                            className="group relative overflow-hidden rounded-2xl bg-rr-navy aspect-[4/5]"
                        >
                            {TAKE_HOME_PHOTOS[i] && (
                                <img
                                    src={TAKE_HOME_PHOTOS[i]}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-rr-navy via-rr-navy/40 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 p-3.5 md:p-5">
                                <span className="block w-7 h-0.5 bg-rr-pink mb-2" />
                                <h3 className="text-base sm:text-lg md:text-xl font-black text-white uppercase tracking-tight leading-[1.05] drop-shadow break-words">
                                    {b.title}
                                </h3>
                                <p className="mt-1 text-[11px] md:text-sm text-white/85 font-semibold leading-snug">
                                    {b.body}
                                </p>
                            </div>
                        </motion.li>
                    ))}
                </ul>
                <p className="mt-4 text-xs text-rr-charcoal/70 font-medium">{c.note}</p>

                <div className="mt-8">
                    <ITRegisterButton label={copy.hero.cta} id="benefits-register" />
                </div>
            </div>
        </section>
    );
};

export default ITBenefits;
