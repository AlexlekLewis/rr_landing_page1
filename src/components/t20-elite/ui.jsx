import React from 'react';
import { DRAFT } from './t20EliteData';

// Shown only in draft, beside any fact Andy still has to confirm.
// <Tbc /> always shows in draft; <Tbc when={fact.tbc} /> only when that fact is unconfirmed.
const Tbc = (props) => (DRAFT && (!('when' in props) || props.when) ? (
    <span className="ml-2 inline-block align-middle rounded bg-amber-300 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-rr-dark">to confirm</span>
) : null);

export default Tbc;
