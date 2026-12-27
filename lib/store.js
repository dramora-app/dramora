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
  const [profile, unlocked, list, progress, likes] = await Promise.all([
    supabase.from("profiles").select("coins,vip_until,role,prefs,avatar").eq("id", userId).single(),
    supabase.from("unlocked_episodes").select("series_id,episode_n").eq("user_id", userId),
    supabase.from("my_list").select("series_id").eq("user_id", userId),
    supabase.from("watch_progress").select("*").eq("user_id", userId),
    supabase.from("likes").select("series_id").eq("user_id", userId),
  ]);
  return {
    coins: profile.data?.coins ?? null,
    vipUntil: profile.data?.vip_until || null,
    role: profile.data?.role || "user",
    prefs: profile.data?.prefs || null,
    avatar: profile.data?.avatar || null,
    unlocked: (unlocked.data || []).map((r) => `${r.series_id}:${r.episode_n}`),
    myList: (list.data || []).map((r) => r.series_id),
    progress: progress.data || [],
    likes: (likes.data || []).map((r) => r.series_id),
  };
}



export async function saveListItem(userId, seriesId, add) {
  if (!userId) return { error: new Error("not logged in") };
  if (add) return supabase.from("my_list").upsert({ user_id: userId, series_id: seriesId });
  return supabase.from("my_list").delete().eq("user_id", userId).eq("series_id", seriesId);
}
export async function saveLike(userId, seriesId, add) {
  if (!userId) return { error: new Error("not logged in") };
  if (add) return supabase.from("likes").upsert({ user_id: userId, series_id: seriesId });
  return supabase.from("likes").delete().eq("user_id", userId).eq("series_id", seriesId);
}

export async function saveProgress(userId, seriesId, episodeN, seconds) {
  if (!userId) return;
  await supabase.from("watch_progress").upsert({
    user_id: userId, series_id: seriesId, episode_n: episodeN,
    position_seconds: Math.floor(seconds), updated_at: new Date().toISOString(),
  });
}
