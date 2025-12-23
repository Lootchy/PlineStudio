import { createClient } from '@supabase/supabase-js';

// On utilise process.env pour sécuriser et rendre flexible
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Clés Supabase manquantes dans le fichier .env');
}

export const supabase = createClient(supabaseUrl, supabaseKey);