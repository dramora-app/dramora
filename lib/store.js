import { supabase } from "./supabase";

// Local-first with Supabase sync when logged in.
export async function getUser() {
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
}

export async function signIn(email) {
  return supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
}

export async function signOut() {
  return supabase.auth.signOut();
}

export async function loadRemote(userId) {
  const [profile, unlocked, list, progress] = await Promise.all([
    supabase.from("profiles").select("coins,vip_until").eq("id", userId).single(),
    supabase.from("unlocked_episodes").select("series_id,episode_n").eq("user_id", userId),
    supabase.from("my_list").select("series_id").eq("user_id", userId),
    supabase.from("watch_progress").select("*").eq("user_id", userId),
  ]);
  return {
    coins: profile.data?.coins ?? 100,
    vipUntil: profile.data?.vip_until || null,
    unlocked: (unlocked.data || []).map((r) => `${r.series_id}:${r.episode_n}`),
    myList: (list.data || []).map((r) => r.series_id),
    progress: progress.data || [],
  };
}

export async function saveCoins(userId, coins) {
  if (!userId) return;
  await supabase.from("profiles").update({ coins }).eq("id", userId);
}

export async function saveUnlocked(userId, seriesId, episodeN) {
  if (!userId) return;
  await supabase.from("unlocked_episodes").upsert({ user_id: userId, series_id: seriesId, episode_n: episodeN });
}

export async function saveListItem(userId, seriesId, add) {
  if (!userId) return;
  if (add) await supabase.from("my_list").upsert({ user_id: userId, series_id: seriesId });
  else await supabase.from("my_list").delete().eq("user_id", userId).eq("series_id", seriesId);
}

export async function saveProgress(userId, seriesId, episodeN, seconds) {
  if (!userId) return;
  await supabase.from("watch_progress").upsert({
    user_id: userId, series_id: seriesId, episode_n: episodeN,
    position_seconds: Math.floor(seconds), updated_at: new Date().toISOString(),
  });
}
