import { supabase, isSupabaseConfigured } from "./supabase";

export interface Brand {
  id: string;
  name: string;
  is_decathlon: boolean;
}

export interface Model {
  id: string;
  brand_id: string;
  category: string | null;
  name: string;
  msrp: number | null;
}

/**
 * Récupère les marques depuis Supabase.
 * Retourne [] si le back n'est pas configuré → le formulaire bascule alors
 * automatiquement sur la saisie libre (marque/modèle en texte).
 */
export async function fetchBrands(): Promise<Brand[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.from("brands").select("id, name, is_decathlon").order("name");
  if (error || !data) {
    console.warn("[catalog] fetchBrands:", error?.message);
    return [];
  }
  return data as Brand[];
}

/** Récupère les modèles d'une marque donnée. */
export async function fetchModelsByBrand(brandId: string): Promise<Model[]> {
  if (!isSupabaseConfigured || !brandId) return [];
  const { data, error } = await supabase
    .from("models")
    .select("id, brand_id, category, name, msrp")
    .eq("brand_id", brandId)
    .order("name");
  if (error || !data) {
    console.warn("[catalog] fetchModelsByBrand:", error?.message);
    return [];
  }
  return data as Model[];
}
