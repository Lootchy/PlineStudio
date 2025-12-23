import { createClient } from '@supabase/supabase-js';

// Récupère ces infos dans Project Settings > API
const supabaseUrl = 'https://emkzouawbqeptxyrayyl.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVta3pvdWF3YnFlcHR4eXJheXlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MjE1MTYsImV4cCI6MjA4MTI5NzUxNn0.EP7uUqvAjT09puJUEk6ng2HoGawikvFZtlGLs2h-Qz8';

export const supabase = createClient(supabaseUrl, supabaseKey);