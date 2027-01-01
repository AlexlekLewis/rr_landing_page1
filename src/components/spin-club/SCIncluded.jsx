import React from 'react';
import { INCLUDED, SQUAD_NOTE } from './scOptions';

// What a night includes. No price here: Spin Club is register your interest only (Andy, 1 Jan 2027).
const SCIncluded = () => (
    <section className="bg-white py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-3xl md:text-5xl font-black text-rr-dark uppercase tracking-tight leading-none mb-10">
                What you get
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {INCLUDED.map(([title, detail]) => (
                    <div key={title} className="border-t-2 border-rr-pink/30 pt-4">
                        <p className="text-base font-black text-rr-dark uppercase tracking-wide mb-1.5">{title}</p>
                        <p className="text-[14px] text-rr-dark/65 font-medium leading-relaxed">{detail}</p>
                    </div>
                ))}
            </div>
            <div className="rounded-3xl bg-slate-50 border border-slate-200 p-8">
                <p className="text-base font-black text-rr-dark uppercase tracking-wide mb-2">{SQUAD_NOTE.joiners}</p>
                <p className="text-[14px] text-rr-dark/65 font-medium leading-relaxed mb-5">
                    Performance Squads are our season-long training groups. Spin Club sits
                    alongside them, it does not replace them.
                </p>
                <a href={SQUAD_NOTE.href} className="text-rr-blue hover:text-rr-pink font-black uppercase tracking-widest text-sm transition-colors duration-300">
                    {SQUAD_NOTE.linkLabel} &rarr;
                </a>
            </div>
        </div>
    </section>
);

export default SCIncluded;
