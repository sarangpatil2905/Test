import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

/*
  IMPORTANT:
  SUPABASE_SERVICE_ROLE_KEY must be used here,
  not the public anon key, because this backend
  performs privileged writes bypassing RLS.
*/

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing Supabase URL or SERVICE ROLE Key in .env file');
}

export const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
