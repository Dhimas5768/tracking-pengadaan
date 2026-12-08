const SUPABASE_URL = 'https://sqsfwajblvvejbqwxgln.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_sHgkMbD9wqC2Gl2XYqep5g_sQydxW-d';

const db = window.supabase && typeof window.supabase.createClient === 'function'
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;