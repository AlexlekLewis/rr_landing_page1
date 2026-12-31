import React from 'react';
import { motion } from 'framer-motion';

export const coaches = [
    {
        name: 'Siddhartha Lahiri',
        role: 'Head of International Player Development and Performance Coach',
        org: 'Rajasthan Royals',
        bio: 'With deep roots in the Rajasthan Royals organisation, Siddhartha leads the RRA Melbourne vision — bridging IPL-level performance philosophy with grassroots cricket development across Victoria.',
        image: '/assets/coaches/sid-lahiri-halla.jpg',
        initials: 'SL',
    },
    {
        name: 'Andy Crook',
        role: 'Academy Director',
        org: 'Rajasthan Royals Academy Melbourne',
        bio: 'An experienced professional cricketer, coach and sports executive, Andy oversees the coaching standards and program delivery across all RRA Melbourne programs, ensuring every session reflects the Royals Way.',
        // Natural-light photo against the real RRA Melbourne backdrop (Andy, 26 Nov 2026: the HALLA BOL!
        // version's lighting was poor). Cropped from andy-crook.jpg, with an even exposure reduction over
        // the whole photo (gamma 1.25) and the backdrop pink matched to the others. Never edit the face on
        // its own: the 27 Nov skin-only darkening looked flat and grey (Andy: "looks terrible").
        image: '/assets/coaches/andy-crook-leader-v3.jpg',
        initials: 'AC',
    },
    // Alex Lewis + Alex Thornhill added to the leadership team (Alex, 3 Nov 2026).
    // Bios follow the approved copy in coaches/coachData.js.
    {
        name: 'Alex Lewis',
        role: 'Director of Cricket and Head Coach',
        org: 'Rajasthan Royals Academy Melbourne',
        bio: 'Alex leads the Academy’s program development, talent identification and the running of both centres, and is Head Coach at the Mickleham centre. His focus is giving young players a safe place to chase their growth, without the fear of failure or judgement.',
        image: '/assets/coaches/alex-lewis.jpg',
        initials: 'AL',
    },
    {
        name: 'Alex Thornhill',
        role: 'Cranbourne North · South-East Manager',
        org: 'Rajasthan Royals Academy Melbourne',
        bio: 'Alex runs the Academy’s Cranbourne North centre and manages the South-East Melbourne region. A batting specialist, he has coached in the English county system and at Fitzroy Doncaster in Victorian Premier Cricket, and leads the cricket program at Xavier College.',
        image: '/assets/coaches/alex-thornhill.jpg',
        initials: 'AT',
    },
];

const HomeCoaches = () => {
    return (
        <section id="coaches" className="py-16 md:py-24 bg-white">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-14"
                >
                    <div className="inline-flex items-center gap-2 bg-rr-pink/10 border border-rr-pink/30 rounded-full px-4 py-2 mb-6">
                        <span className="text-xs font-bold text-rr-pink uppercase tracking-widest">Leadership</span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-rr-dark uppercase tracking-wide mb-4">
                        LEADING THE <span className="text-rr-pink">ROYALS ACADEMY</span>
                    </h2>
                    <p className="text-lg text-rr-charcoal font-medium max-w-2xl mx-auto">
                        Our leadership team brings a wealth of global cricket knowledge and IPL franchise experience as well as elite playing and coaching credentials directly to Melbourne cricketers. For more Rajasthan Royals Academy coaches, click on individual programs.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    {coaches.map((coach, i) => (
                        <motion.div
                            key={coach.name}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.15 }}
                            className="flex flex-col items-center text-center bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-8"
                        >
                            {/* Circle photo */}
                            <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-rr-pink/20 shrink-0">
                                {coach.image ? (
                                    <img
                                        src={coach.image}
                                        alt={coach.name}
                                        className="w-full h-full object-cover object-top"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center font-black text-2xl text-white"
                                        style={{ background: 'linear-gradient(135deg, #001D48 0%, #1226AA 40%, #E11F8F 100%)' }}>
                                        {coach.initials}
                                    </div>
                                )}
                            </div>

                            {/* Text */}
                            <div>
                                <h3 className="text-xl font-black text-rr-dark uppercase tracking-wide mb-0.5">{coach.name}</h3>
                                <p className="text-xs font-bold text-rr-charcoal/50 uppercase tracking-widest mb-1">{coach.org}</p>
                                <p className="text-xs sm:text-sm font-bold text-rr-pink uppercase tracking-widest mb-3 leading-tight">{coach.role}</p>
                                <p className="text-sm text-rr-charcoal/80 font-medium leading-relaxed">{coach.bio}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Community photo */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="relative rounded-2xl overflow-hidden"
                >
                    <img
                        src="/assets/community-coaches.jpg"
                        alt="RRA Melbourne — coaches and community"
                        className="w-full object-cover max-h-[480px]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-rr-dark/70 via-transparent to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                        <p className="text-white font-black uppercase tracking-wide text-lg">March Junior Royals Intake</p>
                        <p className="text-white/70 text-sm font-medium mt-1">The coaches, players and families make RRA Melbourne what it is.</p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default HomeCoaches;
