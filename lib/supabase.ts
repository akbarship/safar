import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ReaderSettings } from "@/lib/types";

let client: SupabaseClient | null | undefined;

export function getSupabase() {
  if (client !== undefined) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && key ? createClient(url, key) : null;
  return client;
}

async function getUserId() {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data } = await supabase.auth.getSession();
  if (data.session?.user.id) return data.session.user.id;

  const { data: anonymous, error } = await supabase.auth.signInAnonymously();
  if (error) return null;
  return anonymous.user?.id ?? null;
}

export async function syncProgress(surah: number, ayah: number) {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!supabase || !userId) return false;

  const { error } = await supabase.from("reading_progress").upsert(
    { user_id: userId, surah, ayah, updated_at: new Date().toISOString() },
    { onConflict: "user_id" }
  );
  return !error;
}

export async function syncSettings(settings: ReaderSettings) {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!supabase || !userId) return false;

  const { error } = await supabase.from("reader_preferences").upsert(
    { user_id: userId, settings, updated_at: new Date().toISOString() },
    { onConflict: "user_id" }
  );
  return !error;
}

export async function syncBookmark(surah: number, ayah: number, saved: boolean) {
  const supabase = getSupabase();
  const userId = await getUserId();
  if (!supabase || !userId) return false;

  if (saved) {
    const { error } = await supabase
      .from("bookmarks")
      .upsert({ user_id: userId, surah, ayah }, { onConflict: "user_id,surah,ayah" });
    return !error;
  }

  const { error } = await supabase
    .from("bookmarks")
    .delete()
    .match({ user_id: userId, surah, ayah });
  return !error;
}
