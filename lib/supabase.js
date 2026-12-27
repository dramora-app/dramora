import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ljpbvuivaujelocrrlkt.supabase.co";
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_ahJhclkEofRSFiqIDLJaWg_kfpEFnmW";

export const supabase = createClient(url, anon);
