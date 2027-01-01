import React from 'react';
import { HEARD_OPTIONS } from '../../lib/journey';

// "How did you hear about us?" on paid bookings (Andy, 1 Jan 2027: track how customers find us).
// Always optional. It is the only way to learn about friends, coaches and clubs, which no link can
// show. Send the answer as `heard` in the request body; src/lib/journey.js saves it.
// Not for free sign-ups: those ask only what they need (CLAUDE.md).
const HeardQuestion = ({ value, onChange, labelClass, inputClass }) => (
    <div>
        <label htmlFor="heard" className={labelClass}>How did you hear about us? <span className="normal-case font-medium opacity-60">(optional)</span></label>
        <select id="heard" name="heard" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
            <option value="">Select one</option>
            {HEARD_OPTIONS.map((h) => <option key={h} value={h}>{h}</option>)}
        </select>
    </div>
);

export default HeardQuestion;
