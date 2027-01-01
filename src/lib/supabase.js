
import { createClient } from '@supabase/supabase-js';
import { signupFetch } from './journey';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    // Plain fetch, plus the customer's journey when a sign-up is saved (src/lib/journey.js).
    global: { fetch: signupFetch },
});
