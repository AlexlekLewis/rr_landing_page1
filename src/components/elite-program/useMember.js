import { useEffect, useState } from 'react';

// MEMBER EARLY BIRD (Andy, 9 Dec 2026): the members' link (?member=<code>) shows the $2,599
// member early bird. The code is checked by the server (api/elite-program-book GET), never
// here; the server checks it again when the booking is made. The code is kept for the visit so
// the price survives moving around the page.
const KEY = 'elite_member_code';
let pending = null;

const codeFromUrl = () => {
    try {
        const q = new URLSearchParams(window.location.search).get('member');
        if (q) { sessionStorage.setItem(KEY, q); return q; }
        return sessionStorage.getItem(KEY) || '';
    } catch { return ''; }
};

const check = (code) => {
    if (!pending) {
        pending = fetch(`/api/elite-program-book?member=${encodeURIComponent(code)}`)
            .then((r) => (r.ok ? r.json() : { member: false }))
            .catch(() => ({ member: false }));
    }
    return pending;
};

export default function useMember() {
    const [state, setState] = useState({ member: false, code: '' });
    useEffect(() => {
        const code = typeof window === 'undefined' ? '' : codeFromUrl();
        if (!code) return undefined;
        let live = true;
        check(code).then((j) => { if (live && j.member) setState({ member: true, code }); });
        return () => { live = false; };
    }, []);
    return state;
}
