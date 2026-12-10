import React, { useEffect, useState } from 'react';
import { Ruler, Plus, X, Check } from 'lucide-react';
import UniformSizeGuideModal from '../power-game/UniformSizeGuideModal';
import { KIT_ITEMS, KIT_PRICES, MAX_PER_LINE, money } from '../../lib/hpcCamp2027';

// HPC Camp 2027 kit order (Andy, 2 Dec 2026): a proper kit order. Each item is a card with its
// photo and price, and "How many?" + size dropdowns, like the Performance Squads kit order. Full
// Royals kit every day is compulsory: the family confirms the player will have at least 3 shirts,
// 2 shorts and a cap (counting what they already own). Pants and the fleece are optional extras.
// The prices shown are display only: the server charges from src/lib/hpcCamp2027.js.
//
// value = { lines: [{ key, size, qty }], confirmMinimum }   onChange(value)

const groupsOf = (sizes) => [
    ['Junior sizes', (sizes?.junior || []).map((s) => s.label)],
    ['Senior sizes', (sizes?.senior || []).map((s) => s.label)],
].filter(([, l]) => l.length);

const selectCls = (err) =>
    `bg-white border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-3 py-2.5 text-sm font-semibold text-rr-dark focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 appearance-none cursor-pointer`;

// rows per item: [{ size, qty }]; one empty row to start, so "How many?" is right there.
const initialRows = (lines) => Object.fromEntries(KIT_ITEMS.map((i) => {
    const mine = (lines || []).filter((l) => l.key === i.key).map((l) => ({ size: l.size || '', qty: l.qty }));
    return [i.key, mine.length ? mine : [{ size: '', qty: 0 }]];
}));

const ITKitOrder = ({ value, onChange, member, playerFirst, errors = {}, testMode = false }) => {
    const [rows, setRows] = useState(() => initialRows(value?.lines));
    const [guide, setGuide] = useState(false);
    // Optional extras (pants, fleece) fold away unless something is already ordered (Andy, 11 Dec 2026).
    const [extras, setExtras] = useState(() => (value?.lines || []).some((l) => KIT_ITEMS.find((i) => i.key === l.key)?.optional));
    const price = (key) => (testMode ? 0 : KIT_PRICES[member ? 'member' : 'standard'][key]);
    const who = playerFirst || 'the player';

    // Every row with a quantity becomes an order line.
    useEffect(() => {
        const lines = KIT_ITEMS.flatMap((i) => rows[i.key]
            .filter((r) => r.qty > 0)
            .map((r) => ({ key: i.key, qty: r.qty, ...(i.oneSize ? {} : { size: r.size }) })));
        onChange({ lines, confirmMinimum: value?.confirmMinimum === true });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rows]);

    const setRow = (key, n, patch) => setRows((r) => ({ ...r, [key]: r[key].map((row, i) => (i === n ? { ...row, ...patch } : row)) }));
    const addRow = (key) => setRows((r) => ({ ...r, [key]: [...r[key], { size: '', qty: 1 }] }));
    const removeRow = (key, n) => setRows((r) => ({ ...r, [key]: r[key].length > 1 ? r[key].filter((_, i) => i !== n) : [{ size: '', qty: 0 }] }));

    const ordered = Object.fromEntries(KIT_ITEMS.map((i) => [i.key, rows[i.key].reduce((s, r) => s + (r.qty || 0), 0)]));
    const basket = KIT_ITEMS.flatMap((i) => rows[i.key].filter((r) => r.qty > 0).map((r) => ({ i, ...r })));
    const total = basket.reduce((s, b) => s + price(b.i.key) * b.qty, 0);
    const missingSize = (item, r) => !item.oneSize && r.qty > 0 && !r.size;

    return (
        <div>
            <div className="rounded-2xl bg-rr-dark text-white p-4 md:p-6 mb-5">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-rr-pink">Compulsory · full kit every day</p>
                <p className="mt-1.5 text-sm text-white/85 font-medium leading-snug">
                    At least <b className="text-white">3 shirts, 2 shorts and a cap</b>. Already own some? Order the rest{member ? ' (player price applied)' : ''}.
                </p>
                <ul className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {KIT_ITEMS.filter((i) => i.min).map((i) => (
                        <li key={i.key} className={`rounded-xl px-2 py-2.5 ${ordered[i.key] >= i.min ? 'bg-emerald-500/20 border border-emerald-400/40' : 'bg-white/10 border border-white/15'}`}>
                            <span className="block text-lg font-black tabular-nums">{ordered[i.key]} <span className="text-white/50 text-sm">/ {i.min}</span></span>
                            <span className="block text-[11px] font-bold uppercase tracking-widest text-white/70">{i.short.replace('Training ', '')}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-black text-rr-dark uppercase tracking-widest">Choose your kit</p>
                <button type="button" onClick={() => setGuide(true)} className="inline-flex items-center gap-1.5 text-xs font-bold text-rr-pink hover:underline">
                    <Ruler className="w-3.5 h-3.5" /> Size guide
                </button>
            </div>

            <ul className="space-y-3" data-kit-items>
                {KIT_ITEMS.filter((item) => !item.optional || extras).map((item) => (
                    <li key={item.key} className={`rounded-2xl border p-4 ${ordered[item.key] > 0 ? 'border-rr-pink bg-rr-pink/5' : 'border-slate-200 bg-slate-50'}`} data-kit-item={item.key}>
                        <div className="flex gap-4">
                            <img src={item.image} alt="" loading="lazy" className="w-16 h-16 sm:w-24 sm:h-24 object-contain rounded-xl bg-white border border-slate-100 shrink-0" />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                                    <p className="font-black text-rr-dark leading-snug">{item.short}</p>
                                    <p className="font-black text-rr-dark tabular-nums">{money(price(item.key))}</p>
                                </div>
                                <p className="text-xs font-bold mt-0.5">
                                    {item.min
                                        ? <span className="text-rr-pink uppercase tracking-widest">Minimum {item.min}</span>
                                        : <span className="text-rr-charcoal/60 uppercase tracking-widest">Optional extra</span>}
                                    {!testMode && <span className="text-rr-charcoal/50 font-medium normal-case tracking-normal"> · {member ? 'player price' : `members ${money(KIT_PRICES.member[item.key])}`}</span>}
                                </p>

                            </div>
                        </div>
                        <div className="mt-3 space-y-2">
                                    {rows[item.key].map((r, n) => (
                                        <div key={n} className="flex items-center gap-2">
                                            <label className="sr-only" htmlFor={`kit-${item.key}-qty-${n}`}>How many</label>
                                            <select id={`kit-${item.key}-qty-${n}`} value={r.qty} onChange={(e) => setRow(item.key, n, { qty: Number(e.target.value) })} className={`${selectCls(false)} w-24 shrink-0`} aria-label={`How many ${item.short.toLowerCase()}`}>
                                                {Array.from({ length: MAX_PER_LINE + 1 }, (_, q) => <option key={q} value={q}>{q === 0 ? 'Qty 0' : `Qty ${q}`}</option>)}
                                            </select>
                                            {item.oneSize ? (
                                                <span className="text-xs font-bold text-rr-charcoal/60 uppercase tracking-widest px-2">One size</span>
                                            ) : (
                                                <select value={r.size} onChange={(e) => setRow(item.key, n, { size: e.target.value, qty: r.qty || 1 })} className={`${selectCls(missingSize(item, r) || (errors.kit && r.qty > 0 && !r.size))} flex-1 min-w-0 w-full`} aria-label={`${item.short} size`}>
                                                    <option value="">Size…</option>
                                                    {groupsOf(item.sizes).map(([g, opts]) => (
                                                        <optgroup key={g} label={g}>{opts.map((o) => <option key={o} value={o}>{o}</option>)}</optgroup>
                                                    ))}
                                                </select>
                                            )}
                                            {rows[item.key].length > 1 && (
                                                <button type="button" onClick={() => removeRow(item.key, n)} aria-label="Remove" className="p-2 text-rr-charcoal/50 hover:text-red-500"><X className="w-4 h-4" /></button>
                                            )}
                                        </div>
                                    ))}
                                    {missingSize(item, rows[item.key].find((r) => r.qty > 0 && !r.size) || {}) && <p className="text-red-500 text-xs font-medium">Choose a size.</p>}
                                    {!item.oneSize && rows[item.key].some((r) => r.qty > 0 && r.size) && (
                                        <button type="button" onClick={() => addRow(item.key)} className="inline-flex items-center gap-1 text-xs font-bold text-rr-pink hover:underline">
                                            <Plus className="w-3.5 h-3.5" /> Another size
                                        </button>
                                    )}
                                </div>
                    </li>
                ))}
            </ul>
            {!extras && (
                <button type="button" onClick={() => setExtras(true)} data-kit-extras
                    className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 hover:border-rr-pink text-sm font-bold text-rr-charcoal/80 hover:text-rr-pink px-4 py-3 transition-colors">
                    <Plus className="w-4 h-4" /> Add training pants or a fleece (optional)
                </button>
            )}

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5" data-kit-basket>
                <p className="text-xs font-black text-rr-dark uppercase tracking-widest mb-3">Your kit order</p>
                {basket.length ? (
                    <ul className="space-y-1.5 text-sm">
                        {basket.map((b, n) => (
                            <li key={n} className="flex justify-between gap-4 text-rr-charcoal font-medium">
                                <span>{b.qty} × {b.i.short}{b.size ? `, size ${b.size}` : ''}</span>
                                <span className="tabular-nums">{money(price(b.i.key) * b.qty)}</span>
                            </li>
                        ))}
                        <li className="flex justify-between gap-4 pt-2 mt-2 border-t border-slate-200 font-black text-rr-dark"><span>Kit total, paid today</span><span className="tabular-nums">{money(total)}</span></li>
                    </ul>
                ) : (
                    <p className="text-sm text-rr-charcoal/70 font-medium">Nothing added yet.</p>
                )}

                <label className="mt-4 flex items-start gap-3 cursor-pointer" data-error={!!errors.kitMinimum}>
                    <input type="checkbox" className="sr-only" checked={value?.confirmMinimum === true} onChange={(e) => onChange({ lines: value?.lines || [], confirmMinimum: e.target.checked })} />
                    <span aria-hidden="true" className={`mt-0.5 w-5 h-5 rounded shrink-0 border-2 flex items-center justify-center ${value?.confirmMinimum ? 'bg-rr-pink border-rr-pink' : errors.kitMinimum ? 'border-red-400' : 'border-slate-300'}`}>
                        {value?.confirmMinimum && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </span>
                    <span className="text-sm text-rr-charcoal font-medium leading-relaxed">
                        With this order and any kit {who === 'the player' ? 'they' : who} already {who === 'the player' ? 'own' : 'owns'}, {who} will have <b>at least 3 training shirts, 2 training shorts and a cap</b> for the tour.
                    </span>
                </label>
                {errors.kitMinimum && <p role="alert" className="text-red-500 text-xs font-medium mt-1 ml-8">{errors.kitMinimum}</p>}
                {errors.kit && <p role="alert" className="text-red-500 text-xs font-medium mt-2">{errors.kit}</p>}
            </div>
            <UniformSizeGuideModal open={guide} onClose={() => setGuide(false)} />
        </div>
    );
};

export default ITKitOrder;
