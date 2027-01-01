import React, { useEffect } from 'react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import PartnerStack from '../power-game/PartnerStack';
import SCHero from './SCHero';
import SCMedia from './SCMedia';
import SCWhatItIs from './SCWhatItIs';
import SCClubs from './SCClubs';
import SCIncluded from './SCIncluded';
import SCInterest from './SCInterest';
import usePageAnalytics from '../../hooks/usePageAnalytics';

const SECTIONS = ['hero', 'media', 'what-it-is', 'clubs', 'included', 'apply'];

// Anchored sections sit under a fixed navbar — offset them so a jumped-to
// heading lands below the bar instead of behind it.
const ANCHOR = 'scroll-mt-28 md:scroll-mt-32';

const SpinClub = () => {
    usePageAnalytics('/spin-club', { sections: SECTIONS });

    useEffect(() => {
        window.scrollTo(0, 0);
        // <title> managed centrally by <RouteSeo/> (src/seo/pageSeo.js)
    }, []);

    return (
        <div className="min-h-screen bg-white text-rr-dark font-sans flex flex-col selection:bg-rr-pink selection:text-white relative">
            <Navbar />
            <main className="flex-1 w-full overflow-hidden">
                <div id="hero">
                    <SCHero />
                </div>
                <div id="media" className={ANCHOR}>
                    <SCMedia />
                </div>
                <div id="what-it-is" className={ANCHOR}>
                    <SCWhatItIs />
                </div>
                <div id="clubs" className={ANCHOR}>
                    <SCClubs />
                </div>
                <div id="included" className={ANCHOR}>
                    <SCIncluded />
                </div>
                <div id="apply" className={ANCHOR}>
                    <SCInterest />
                </div>
            </main>
            <PartnerStack />
            <Footer />
        </div>
    );
};

export default SpinClub;
