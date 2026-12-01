import React from 'react';
import { motion } from 'framer-motion';

// A full-width quote band between sections (Andy, 2 Dec 2026): one big line, the
// second half in pink, and an optional quiet line under it.
const ITQuote = ({ quote, tone = 'dark' }) => {
    if (!quote) return null;
    const dark = tone === 'dark';
    return (
        <section
            className={`relative overflow-hidden py-16 md:py-24 ${
                dark ? 'bg-gradient-to-br from-rr-dark via-rr-navy to-rr-dark' : 'bg-white'
            }`}
            data-quote
        >
            <div className="absolute -top-24 right-0 w-96 h-96 bg-rr-pink/10 rounded-full blur-[120px] pointer-events-none" />
            <motion.blockquote
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="relative max-w-5xl mx-auto px-6 text-center"
            >
                <span className="block mx-auto w-12 h-1 bg-rr-pink mb-6" aria-hidden="true" />
                <p
                    className={`text-4xl sm:text-5xl md:text-7xl font-black uppercase tracking-tighter leading-[0.95] [text-wrap:balance] ${
                        dark ? 'text-white' : 'text-rr-dark'
                    }`}
                >
                    {quote.line} <span className="block text-rr-pink">{quote.accent}</span>
                </p>
                {quote.sub && (
                    <p
                        className={`mt-6 text-base md:text-xl font-semibold ${
                            dark ? 'text-white/70' : 'text-rr-charcoal'
                        }`}
                    >
                        {quote.sub}
                    </p>
                )}
            </motion.blockquote>
        </section>
    );
};

export default ITQuote;
