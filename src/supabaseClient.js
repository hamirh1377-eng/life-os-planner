import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zylanknqwexsdbdiawnk.supabase.co';
const supabaseKey = 'sb_publishable_S6-qobuyIITPG9VvhyVnvA_ul-Edbbv';

export const supabase = createClient(supabaseUrl, supabaseKey);