import React, { useEffect } from 'react';
import usePageAnalytics from '../../hooks/usePageAnalytics';
import Navbar from '../Navbar';
import Footer from '../Footer';
import PartnerStack from '../power-game/PartnerStack';
import ITHero from './ITHero';
import ITVideos from './ITVideos';
import ITInside from './ITInside';
import ITQuote from './ITQuote';
import ITWhatToBring from './ITWhatToBring';
import ITHomeOfRoyals from './ITHomeOfRoyals';
import ITSeptember2026 from './ITSeptember2026';
import ITCoaching from './ITCoaching';
import ITPricing from './ITPricing';
import ITForm from './ITForm';
import ITReadingToggle from './ITReadingToggle';
import { getCopy, useReadingMode } from './itCopy';

const META_DESCRIPTION =
    'Rajasthan Royals High Performance Centre Camp — coming soon. A Rajasthan Royals Academy ' +
    'Melbourne tour to the Rajasthan Royals High Performance Centre in Nagpur, India, from 27 March ' +
    'to 10 April 2027. Two weeks during the IPL season. Register now.';

// Any ?ref= code is still captured for attribution, but it no longer gates the
// page — this is a public program page now.
const getRefFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('ref') || params.get('code') || '').trim();
};

const IndiaTour2026 = () => {
    usePageAnalytics('/tours', {
        sections: ['hero', 'inside', 'register', 'september-2026', 'home-of-the-royals', 'videos', 'coaching', 'what-to-bring', 'pricing'],
    });

    const { simple, showToggle, setMode } = useReadingMode();
    const copy = getCopy(simple);
    const referralCode = getRefFromUrl();

    // Public and indexable. Sets the title + description; cleans up the
    // description on unmount so it does not leak onto the next route.
    useEffect(() => {
        document.title = 'Rajasthan Royals High Performance Centre Camp, 27 March – 10 April 2027 | Rajasthan Royals Academy Melbourne';
        let meta = document.querySelector('meta[name="description"]');
        const created = !meta;
        if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'description';
            document.head.appendChild(meta);
        }
        const previous = meta.content;
        meta.content = META_DESCRIPTION;
        window.scrollTo(0, 0);
        return () => {
            if (created) document.head.removeChild(meta);
            else meta.content = previous;
        };
    }, []);

    return (
        <div className="min-h-screen bg-white text-rr-dark font-sans flex flex-col selection:bg-rr-pink selection:text-white relative">
            <Navbar variant="india-tour" />
            <main className="flex-1 w-full overflow-hidden">
                <div id="hero"><ITHero copy={copy} /></div>
                {/* Andy, 2 Dec 2026: the 20-slide carousel straight under the hero, then
                    the sign-up, then the photos, videos and detail for anyone exploring more. */}
                <div id="inside"><ITInside copy={copy} /></div>
                <div id="register"><ITForm copy={copy} referralCode={referralCode} /></div>
                <div id="september-2026"><ITSeptember2026 copy={copy} /></div>
                <div id="home-of-the-royals"><ITHomeOfRoyals copy={copy} /></div>
                <ITQuote quote={copy.quotes.iplStars} tone="light" />
                <div id="videos"><ITVideos copy={copy} /></div>
                <div id="coaching"><ITCoaching copy={copy} /></div>
                <div id="what-to-bring"><ITWhatToBring copy={copy} /></div>
                <ITQuote quote={copy.quotes.changeYourGame} />
                <div id="pricing"><ITPricing copy={copy} /></div>
            </main>
            {/* Andy, 1 Dec 2026: acknowledge the operator, quietly. */}
            <p className="bg-white py-5 px-6 text-center text-xs text-rr-charcoal/60 font-medium" data-operator>
                Tour operated by Whitewall Sport Tours.
            </p>
            <PartnerStack />
            <Footer />
            {showToggle && <ITReadingToggle simple={simple} onChange={setMode} />}
        </div>
    );
};

export default IndiaTour2026;
