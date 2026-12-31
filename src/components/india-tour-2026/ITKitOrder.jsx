import React, { useEffect, useState } from 'react';
import { Ruler, Plus, X, Check, Clock, ShoppingBag } from 'lucide-react';
import UniformSizeGuideModal from '../power-game/UniformSizeGuideModal';
import { KIT_ITEMS, KIT_PRICE, MAX_PER_LINE, money, recommendedKitCents, FREE_KIT_LABEL } from '../../lib/hpcCamp2027';

// HPC Camp 2027 kit (Andy, 10 Dec 2026): kit is required for the tour but can be paid later,
// and everyone pays the player price. 3 shirts, 2 shorts and a cap is recommended. The
// customer chooses "Pay for kit later" (the default: nothing to pay for kit today) or "Add kit now", which opens the kit
// order (photo, price, "How many?" + size), pre-filled with the recommended amounts.
// The prices shown are display only: the server charges from src/lib/hpcCamp2027.js.
//
// value = { lines: [{ key, size, qty }], mode: 'later' | 'now' }   onChange(value)

const groupsOf = (sizes) => [
    ['Junior sizes', (sizes?.junior || []).map((s) => s.label)],
    ['Senior sizes', (sizes?.senior || []).map((s) => s.label)],
].filter(([, l]) => l.length);

const selectCls = (err) =>
    `bg-white border ${err ? 'border-red-400' : 'border-slate-200'} rounded-xl px-3 py-2.5 text-sm font-semibold text-rr-dark focus:outline-none focus:border-rr-pink focus:ring-2 focus:ring-rr-pink/20 appearance-none cursor-pointer`;

// rows per item: [{ size, qty }]; one empty row to start, so "How many?" is right there.
const initialRows = (lines) => Object.fromEntries(KIT_ITEMS.map((i) => {
    const mine = (lines || []).filter((l) => l.key === i.key).map((l) => ({ size: l.size || '', qty: l.qty }));
    return [i.key, mine.length ? mine : [{ size: '', qty: i.min || 0 }]];
}));

const ITKitOrder = ({ value, onChange, playerFirst, errors = {}, testMode = false, freeKit = false }) => {
    const [rows, setRows] = useState(() => initialRows(value?.lines));
    const [mode, setMode] = useState(value?.mode === 'now' ? 'now' : 'later');
    const [free, setFree] = useState(value?.free || { shirt: '', shorts: '' });
    const [guide, setGuide] = useState(false);
    // Optional extras (pants, fleece) fold away unless something is already ordered (Andy, 11 Dec 2026).
    const [extras, setExtras] = useState(() => (value?.lines || []).some((l) => KIT_ITEMS.find((i) => i.key === l.key)?.optional));
    const price = (key) => (testMode ? 0 : KIT_PRICE[key]);
    const who = playerFirst || 'the player';

    // "Add kit now": every row with a quantity becomes an order line. "Later": no kit today.
    useEffect(() => {
        const lines = mode !== 'now' ? [] : KIT_ITEMS.flatMap((i) => rows[i.key]
            .filter((r) => r.qty > 0)
            .map((r) => ({ key: i.key, qty: r.qty, ...(i.oneSize ? {} : { size: r.size }) })));
        onChange({ lines, mode, free });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rows, mode, free]);

    const setRow = (key, n, patch) => setRows((r) => ({ ...r, [key]: r[key].map((row, i) => (i === n ? { ...row, ...patch } : row)) }));
    const addRow = (key) => setRows((r) => ({ ...r, [key]: [...r[key], { size: '', qty: 1 }] }));
    const removeRow = (key, n) => setRows((r) => ({ ...r, [key]: r[key].length > 1 ? r[key].filter((_, i) => i !== n) : [{ size: '', qty: 0 }] }));

    const ordered = Object.fromEntries(KIT_ITEMS.map((i) => [i.key, rows[i.key].reduce((s, r) => s + (r.qty || 0), 0)]));
    const basket = KIT_ITEMS.flatMap((i) => rows[i.key].filter((r) => r.qty > 0).map((r) => ({ i, ...r })));
    const total = basket.reduce((s, b) => s + price(b.i.key) * b.qty, 0);
    const missingSize = (item, r) => !item.oneSize && r.qty > 0 && !r.size;

    return (
        <div>
            {freeKit && (
                <div className="rounded-2xl border-2 border-rr-pink bg-rr-pink/5 p-4 mb-5" data-free-kit>
                    <p className="font-black text-rr-dark">Included with pay in full</p>
                    <p className="text-sm text-rr-charcoal font-medium mt-1">You get {FREE_KIT_LABEL}. Choose the sizes. The cap is one size.</p>
                    <div className="grid grid-cols-2 gap-3 mt-3">
                        {KIT_ITEMS.filter((i) => i.key === 'shirt' || i.key === 'shorts').map((item) => (
                            <select key={item.key} value={free[item.key]} onChange={(e) => setFree((x) => ({ ...x, [item.key]: e.target.value }))}
                                className={`${selectCls(errors.kit && !free[item.key])} w-full min-w-0`} aria-label={`Included ${item.short.toLowerCase()} size`} data-free-size={item.key}>
                                <option value="">{item.key === 'shirt' ? 'Shirt size…' : 'Shorts size…'}</option>
                                {groupsOf(item.sizes).map(([g, opts]) => (
                                    <optgroup key={g} label={g}>{opts.map((o) => <option key={o} value={o}>{o}</option>)}</optgroup>
                                ))}
                            </select>
                        ))}
                    </div>
                    <button type="button" onClick={() => setGuide(true)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-rr-pink hover:underline">
                        <Ruler className="w-3.5 h-3.5" /> Size guide
                    </button>
                    {errors.kit && mode !== 'now' && <p role="alert" className="text-red-500 text-xs font-medium mt-2">{errors.kit}</p>}
                </div>
            )}
            <p className="text-sm text-rr-charcoal font-medium leading-relaxed mb-4">
                Kit is <b className="text-rr-dark">required on tour</b>. We recommend <b className="text-rr-dark">3 shirts, 2 shorts and a cap</b>
                {' '}({money(testMode ? 0 : recommendedKitCents())}, <span className="text-rr-pink font-bold">player price</span> for everyone). {freeKit ? 'That’s in total, counting the kit you get with your booking. You can buy the rest now or closer to the camp.' : 'Pay now or later.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6" role="radiogroup" aria-label="Training kit">
                {[
                    ['later', <Clock className="w-4 h-4 text-rr-pink" />, freeKit ? 'Buy extra kit later' : 'Pay for kit later', 'Nothing to pay for kit today. We’ll send you a link to order it before the tour, at the same player price.'],
                    ['now', <ShoppingBag className="w-4 h-4 text-rr-pink" />, freeKit ? 'Add extra kit now' : 'Add kit now', `Choose sizes now and ${who === 'the player' ? 'it’s' : `${who}’s kit is`} ready before the tour.`],
                ].map(([m, icon, title, sub]) => (
                    <button key={m} type="button" role="radio" aria-checked={mode === m} data-kit-mode={m} onClick={() => setMode(m)}
                        className={`text-left rounded-xl border-2 p-4 transition-all ${mode === m ? 'border-rr-pink bg-rr-pink/5' : 'border-slate-200 bg-slate-50 hover:border-rr-pink/60'}`}>
                        <span className="flex items-center gap-2 text-sm font-black text-rr-dark uppercase tracking-wide">
                            {icon}{title}
                            {mode === m && <Check className="w-4 h-4 text-rr-pink ml-auto" strokeWidth={3} />}
                        </span>
                        <span className="block text-xs text-rr-charcoal/75 font-medium mt-1.5 leading-relaxed">{sub}</span>
                    </button>
                ))}
            </div>

            {mode === 'now' && (<>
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
                                        ? <span className="text-rr-pink uppercase tracking-widest">Recommended {item.min}</span>
                                        : <span className="text-rr-charcoal/60 uppercase tracking-widest">Optional extra</span>}
                                    {!testMode && <span className="text-rr-charcoal/50 font-medium normal-case tracking-normal"> · player price</span>}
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
                    <p className="text-sm text-rr-charcoal/70 font-medium">Nothing added yet. Set a quantity above, or choose “Pay for kit later”.</p>
                )}

                {errors.kit && <p role="alert" className="text-red-500 text-xs font-medium mt-2">{errors.kit}</p>}
            </div>
            </>)}
            <UniformSizeGuideModal open={guide} onClose={() => setGuide(false)} />
        </div>
    );
};

export default ITKitOrder;
