import { supabase, isSupabaseConfigured } from "./supabase";

const BUCKET = "diagnostic-photos";

/**
 * Upload une photo du vélo dans le bucket Supabase Storage et retourne son URL publique.
 * Retourne null si Supabase n'est pas configuré ou en cas d'erreur (l'app reste fonctionnelle).
 */
export async function uploadDiagnosticPhoto(file: File): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const rand = Math.random().toString(36).slice(2, 8);
  const path = `velo-${Date.now()}-${rand}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: false,
    contentType: file.type || "image/jpeg",
  });
  if (error) {
    console.warn("[storage] upload photo:", error.message);
    return null;
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data?.publicUrl ?? null;
}
