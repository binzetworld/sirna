/* =========================================================
   SIRNA. — Supabase Client Configuration
   Replace SUPABASE_URL and SUPABASE_ANON_KEY with your project
   credentials from Supabase Dashboard -> Project Settings -> API
   ========================================================= */

window.SIRNA_SUPABASE = (() => {
  const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co';
  const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

  const isConfigured =
    typeof window.supabase !== 'undefined' &&
    !SUPABASE_URL.includes('YOUR_PROJECT_REF') &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

  const client = isConfigured
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

  return {
    client,
    isConfigured
  };
})();
