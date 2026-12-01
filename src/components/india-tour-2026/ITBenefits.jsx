import React from 'react';
import { motion } from 'framer-motion';
import ITSectionHeader from './ITSectionHeader';
import ITRegisterButton from './ITRegisterButton';
import { TAKE_HOME_PHOTOS } from './itMedia';

// "What You Take Home": a photo mosaic with the words over each photo (Andy,
// 1 Dec 2026: "not world class … use images like in the box where the text is").
// Desktop: one large feature tile, one wide tile, two square tiles.
// Phone: full-width photo cards. Photos live in assets/india-tour-2026/take-home/.
const LAYOUT = [
    'md:col-span-2 md:row-span-2',
    'md:col-span-2',
    '',
    '',
];

const ITBenefits = ({ copy }) => {
    const c = copy.benefits;
    return (
        <section className="py-16 md:py-24 bg-white">
            <div className="max-w-6xl mx-auto px-6">
                <ITSectionHeader eyebrow={c.eyebrow} heading={c.heading} accent={c.headingAccent} />

                <ul className="mt-8 grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-3 md:gap-4 md:h-[620px]">
                    {c.items.map((b, i) => (
                        <motion.li
                            key={b.title}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.06 * i }}
                            className={`group relative overflow-hidden rounded-2xl bg-rr-navy aspect-[4/3] md:aspect-auto ${LAYOUT[i] || ''}`}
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
                            <div className={`absolute inset-x-0 bottom-0 ${i === 0 ? 'p-6 md:p-9' : 'p-5 md:p-6'}`}>
                                <span className="block w-9 h-1 rounded-full bg-rr-pink mb-3" />
                                <h3 className={`font-black text-white uppercase tracking-tight leading-[0.95] drop-shadow ${i === 0 ? 'text-3xl md:text-5xl' : i === 1 ? 'text-2xl md:text-3xl' : 'text-2xl md:text-[1.65rem] break-words'}`}>
                                    {b.title}
                                </h3>
                                <p className={`mt-2 text-white/85 font-semibold leading-snug max-w-md ${i === 0 ? 'text-base md:text-lg' : 'text-sm md:text-base'}`}>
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
