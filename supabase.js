
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = 'https://xxyinaiwrdcnuzwcieum.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ON2BhTe4y2NGLKsJ0KPFjA_5waq9ECt';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
