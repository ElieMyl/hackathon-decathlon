import { createClient } from "@supabase/supabase-js";

// Pour des requêtes typées plus tard :
//   npx supabase gen types typescript --project-id <id> > src/lib/database.types.ts
// puis createClient<Database>(...)

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Indique si la connexion back est configurée (sinon l'app reste 100% fonctionnelle en local). */
export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    "[Supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY manquantes — " +
      "le diagnostic fonctionne en local mais n'est ni persisté ni relié au catalogue. " +
      "Copiez .env.example en .env.local pour activer le back.",
  );
}

export const supabase = createClient(url ?? "http://localhost", anonKey ?? "public-anon-key");
