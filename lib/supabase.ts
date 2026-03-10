import { createClient } from "@supabase/supabase-js";

import { env, flags } from "@/lib/env";

export function getSupabaseClient() {
  if (!flags.hasSupabase) {
    return null;
  }

  return createClient(env.supabaseUrl!, env.supabaseAnonKey!);
}
