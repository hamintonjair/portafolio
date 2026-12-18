import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://onxotxibbaibrygfevrt.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_8WgXgRwzEmP3IZUXNIRMSA_v2HkLA5L";

export const supabase = createClient(supabaseUrl, supabaseKey);
