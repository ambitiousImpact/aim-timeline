// Netlify scheduled function: keeps the Supabase project awake.
//
// Supabase's free plan pauses a project after a week without database activity,
// and a paused project stays down (the site shows "Failed to fetch") until someone
// restores it by hand in the Supabase dashboard. That happened in November 2026.
//
// Twice a week this runs one real query, which counts as activity. It only reads:
// a write would fire the audit trigger and fill the History panel with keep-alive
// entries. Monday and Thursday keeps every gap at 3–4 days, well inside the week.
import { createClient } from '@supabase/supabase-js';

export default async () => {
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  );

  const { error } = await supabase.from('events').select('id').limit(1);
  if (error) {
    // Shows in Netlify's function log. If this keeps failing, the project is
    // probably paused already: restore it at supabase.com/dashboard.
    console.error('Keep-alive query failed:', error.message || error);
    return new Response('failed', { status: 500 });
  }
  console.log('Keep-alive query OK');
  return new Response('ok');
};

export const config = { schedule: '0 9 * * 1,4' };
