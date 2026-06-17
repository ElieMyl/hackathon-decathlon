import { supabase, isSupabaseConfigured } from "./supabase";
import { DiagnosticData, calculateScore, categorieLabels } from "../app/components/shared";

/**
 * Enregistre un diagnostic terminé dans la table `diagnostics`.
 * No-op (retourne null) si Supabase n'est pas configuré — l'app reste fonctionnelle.
 * Retourne l'id de la ligne créée pour pouvoir la compléter ensuite (email client).
 */
export async function saveDiagnostic(data: DiagnosticData): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  const { score, prixRef, coutRemise, prixFinal, accepted } = calculateScore(data);
  const decision = accepted ? "accepte" : data.etatGeneral === "endommage" ? "refuse" : "conditionnel";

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
