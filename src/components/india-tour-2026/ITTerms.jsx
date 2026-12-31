import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../Navbar';
import Footer from '../Footer';
import { PROGRAM_NAME, TOUR_DATES_LABEL, ROUTE, PRICE_TABLE, PLAN_LABELS, KIT_PRICES, REFUND_NOTE, money, dueLabel } from '../../lib/hpcCamp2027';
import { PLAYER_CODE_URL, PARENT_CODE_URL } from '../../lib/governance';

// /tours/terms — the tour terms families agree to when booking (Andy, 2 Dec 2026).
// Prices come from src/lib/hpcCamp2027.js, so this page can never disagree with checkout.

const planLine = (p) => {
    if (!p) return '—';
    const later = p.schedule.slice(1);
    if (!later.length) return `${money(p.totalCents)}, paid in full at booking`;
    return `${money(p.totalCents)}: ${money(p.schedule[0].cents)} at booking, then ${later.map((s) => `${money(s.cents)} on ${dueLabel(s.due)}`).join(', ')}`;
};

const PriceTable = ({ title, rows }) => (
    <div className="mb-8">
        <h3 className="text-sm font-black uppercase tracking-widest text-rr-dark mb-3">{title}</h3>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left">
                    <tr><th className="px-4 py-3 font-black">Option</th><th className="px-4 py-3 font-black">Members</th><th className="px-4 py-3 font-black">Everyone else</th></tr>
                </thead>
                <tbody>
                    {['full', 'half', 'instalments'].filter((id) => rows.member[id]).map((id) => (
                        <tr key={id} className="border-t border-slate-100 align-top">
                            <td className="px-4 py-3 font-bold whitespace-nowrap">{PLAN_LABELS[id]}</td>
                            <td className="px-4 py-3">{planLine(rows.member[id])}</td>
                            <td className="px-4 py-3">{planLine(rows.standard[id])}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const ITTerms = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = 'Tour Terms and Conditions | Rajasthan Royals High Performance Centre Camp 2027';
    }, []);
    const k = KIT_PRICES;
    return (
        <div className="min-h-screen bg-white flex flex-col">
            <Navbar variant="india-tour" navLinksOverride={[]} />
            <main className="flex-1 pt-32 pb-24 px-6">
                <article className="max-w-3xl mx-auto text-rr-charcoal">
                    <p className="text-xs font-bold text-rr-pink uppercase tracking-[0.3em] mb-3">Terms and conditions</p>
                    <h1 className="text-3xl md:text-5xl font-black text-rr-dark uppercase tracking-tight leading-none mb-4">{PROGRAM_NAME}</h1>
                    <p className="font-medium mb-10">Nagpur, India · {TOUR_DATES_LABEL}. All prices are in Australian dollars.</p>

                    <h2 className="text-xl font-black text-rr-dark uppercase tracking-tight mb-4">Prices</h2>
                    <PriceTable title="Early Bird: book by 11:59pm, 31 December 2026 (Melbourne time)" rows={PRICE_TABLE.early} />
                    <p className="font-medium mb-8"><b>From 1 January 2027:</b> all prices increase by at least $500. The current price is always shown on the booking form before you pay.</p>

                    <h2 className="text-xl font-black text-rr-dark uppercase tracking-tight mb-4">Terms</h2>
                    <ol className="list-decimal pl-5 space-y-4 leading-relaxed font-medium">
                        <li><b>Early Bird.</b> Early Bird prices end at 11:59pm on 31 December 2026 (Melbourne time). From 1 January 2027 all tour prices increase by at least $500, and the $499 option is no longer offered. The price shown when you book is the price you pay.</li>
                        <li><b>Member pricing.</b> Member prices are for players who did the Elite Program, Power Game Pre-Season or the Nagpur High Performance Camp in 2026, or who are in one of our Performance Squads now. Membership is checked against our records using the player’s name exactly as it appears in the player portal (and date of birth where we hold one).</li>
                        <li><b>Price and refunds.</b> The price is fixed at the time of booking. For Early Bird bookings, however you pay: {REFUND_NOTE} For bookings made from 1 January 2027, payments are non-refundable, unless we can’t run the camp, when you get a full refund. For this camp, these refund terms apply instead of the ones in the Academy’s general Terms &amp; Conditions. Nothing here limits your rights under the Australian Consumer Law.</li>
                        <li><b>Later payments.</b> If you choose to pay in more than one payment, we email you a secure payment link for each remaining payment before the date shown. They must be paid by those dates. You can pay the balance sooner: email info@rramelbourne.com. If a payment fails, we will contact you to arrange it.</li>
                        <li><b>What’s included.</b> Return flights, 13 nights’ accommodation at the Rajasthan Royals High Performance Centre, meals, and daily coaching and training at the centre.</li>
                        <li><b>Royals training kit (required).</b> Players must wear Royals training kit every day on tour. We recommend 3 training shirts, 2 training shorts and 1 cap. Kit does not have to be paid for when booking: it can be added to the booking, or paid for later, before the tour. Everyone pays the player price (shirt {money(k.member.shirt)}, shorts {money(k.member.shorts)}, cap {money(k.member.cap)}, pants {money(k.member.pants)}, fleece jacket {money(k.member.jacket)}). Kit added to a booking is paid with the first payment. Bookings paid in full by 11:59pm on 31 December 2026 include 1 training shirt, 1 training shorts and 1 cap; any other kit is extra.</li>
                        <li><b>Insurance (compulsory).</b> Every player must hold travel insurance that covers playing cricket.</li>
                        <li><b>Players bring</b> whites, spikes and their own cricket gear.</li>
                        <li><b>Age and supervision.</b> Players must be 12 or older on 27 March 2027. Players travel with Academy coaches; parents do not travel with the tour.</li>
                        <li><b>Optional day tours</b> are paid extras, confirmed closer to the time.</li>
                        <li><b>Conduct.</b> Players and parents agree to the <a className="text-rr-pink hover:underline" href={PLAYER_CODE_URL}>Player Code of Conduct</a> and the <a className="text-rr-pink hover:underline" href={PARENT_CODE_URL}>Parent/Guardian Code of Conduct</a>, and the Academy’s <Link className="text-rr-pink hover:underline" to="/terms-conditions">Terms &amp; Conditions</Link>.</li>
                        <li><b>Bookings close</b> at 11:59pm on 5 March 2027 (Melbourne time).</li>
                        <li><b>Operator.</b> The tour is operated by Whitewall Sport Tours.</li>
                    </ol>

                    <p className="mt-10 text-sm font-medium">Questions? Email <a className="text-rr-pink hover:underline" href="mailto:info@rramelbourne.com">info@rramelbourne.com</a> or text 0421 261 825.</p>
                    <p className="mt-6"><Link to={`${ROUTE}#register`} className="inline-flex bg-rr-pink hover:bg-rr-light-pink text-white font-black uppercase tracking-widest px-8 py-4 rounded-full">Book now</Link></p>
                </article>
            </main>
            <Footer />
        </div>
    );
};

export default ITTerms;
