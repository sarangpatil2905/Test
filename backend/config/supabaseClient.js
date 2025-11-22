require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

/*
  IMPORTANT:
  SUPABASE_SERVICE_ROLE_KEY must be used here, 
  not the public anon key, because this backend
  will perform writes that bypass RLS.
*/

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing Supabase URL or SERVICE ROLE Key in .env file');
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  }
});

module.exports = supabase;
