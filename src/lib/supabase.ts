import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder';

// Check if we are running in a mock environment (missing env vars)
export const isMock = supabaseUrl === 'https://placeholder.supabase.co' || supabaseAnonKey === 'placeholder';

if (isMock) {
  console.warn('Supabase environment variables missing. Running in mock mode.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
