import { supabase, isSupabaseConfigured } from "./supabase";
import { DiagnosticData, defaultDiagnostic, calculateScore, categorieLabels, Categorie, ConditionEtat, ComposantsState } from "../app/components/shared";

export interface DiagnosticRow {
  id: string;
  created_at: string;
  vendeur: string | null;
  client_email: string | null;
  categorie: string | null;
  marque: string | null;
  modele: string | null;
  age: string | null;
  prix_achat: number | null;
  etat_general: string | null;
  composants: Partial<ComposantsState> | null;
  facture_url: string | null;
  photos: string[] | null;
  score: number | null;
  prix_ref: number | null;
  cout_remise: number | null;
  prix_final: number | null;
  decision: string | null;
  photo_url: string | null;
}

/** Récupère les diagnostics récents (pour le tableau de bord). [] si Supabase non configuré. */
export async function fetchRecentDiagnostics(limit = 12): Promise<DiagnosticRow[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("diagnostics")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) {
    console.warn("[diagnostics] fetchRecent:", error?.message);
    return [];
  }
  return data as DiagnosticRow[];
}

/** Reconvertit une ligne de la base en données de formulaire (pour pré-remplir). */
export function rowToDiagnosticData(row: DiagnosticRow): DiagnosticData {
  const catEntry = Object.entries(categorieLabels).find(([, v]) => v === row.categorie);
  return {
    vendeur: row.vendeur ?? "",
    categorie: (catEntry?.[0] as Categorie) ?? null,
    marque: row.marque ?? "",
    modele: row.modele ?? "",
    age: row.age ?? "",
    prixAchat: row.prix_achat != null ? String(row.prix_achat) : "",
    etatGeneral: (row.etat_general as ConditionEtat) ?? null,
    composants: { ...defaultDiagnostic.composants, ...(row.composants ?? {}) },
    factureUrl: row.facture_url ?? "",
    photos: row.photos ?? [],
    photoUrl: row.photo_url ?? "",
    clientEmail: row.client_email ?? "",
  };
}

/**
 * Enregistre un diagnostic terminé dans la table `diagnostics`.
 * No-op (retourne null) si Supabase n'est pas configuré — l'app reste fonctionnelle.
 * Retourne l'id de la ligne créée pour pouvoir la compléter ensuite (email client).
 */
export async function saveDiagnostic(data: DiagnosticData): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  const { score, prixRef, coutRemise, prixFinal, accepted, pending } = calculateScore(data);
  const decision = accepted ? "accepte" : pending ? "en_attente_facture" : "refuse";

  const { data: row, error } = await supabase
    .from("diagnostics")
    .insert({
      vendeur: data.vendeur || null,
      client_email: data.clientEmail || null,
      categorie: data.categorie ? categorieLabels[data.categorie] : null,
      marque: data.marque || null,
      modele: data.modele || null,
      age: data.age || null,
      prix_achat: data.prixAchat ? Number(data.prixAchat) : null,
      etat_general: data.etatGeneral,
      composants: data.composants,
      facture_url: data.factureUrl || null,
      photos: data.photos ?? [],
      photo_url: data.photoUrl || null,
      score,
      prix_ref: prixRef,
      cout_remise: coutRemise,
      prix_final: prixFinal,
      decision,
    })
    .select("id")
    .single();

  if (error) {
    console.warn("[diagnostics] saveDiagnostic:", error.message);
    return null;
  }
  return row?.id ?? null;
}

/** Complète un diagnostic existant avec l'email client (envoi fictif). */
export async function setClientEmail(diagnosticId: string | null, email: string): Promise<void> {
  if (!isSupabaseConfigured || !diagnosticId) return;
  const { error } = await supabase.from("diagnostics").update({ client_email: email }).eq("id", diagnosticId);
  if (error) console.warn("[diagnostics] setClientEmail:", error.message);
}
