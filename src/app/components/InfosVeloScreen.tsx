import { useEffect, useState } from "react";
import { Header, ProgressStepper, PrimaryButton, DiagnosticData, categorieLabels } from "./shared";
import { Brand, Model, fetchBrands, fetchModelsByBrand } from "../../lib/catalog";
import { Select } from "./Select";

const inputStyle = (filled: boolean): React.CSSProperties => ({
  background: "white",
  border: `2px solid ${filled ? "#3643BA" : "#E0E0E0"}`,
  fontSize: 16,
  color: "#101010",
  minHeight: 52,
});

export function InfosVeloScreen({
  data,
  onUpdate,
  onNext,
  onBack,
}: {
  data: DiagnosticData;
  onUpdate: (d: Partial<DiagnosticData>) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [brandId, setBrandId] = useState("");

  // Charge les marques (vide si Supabase non configuré → saisie libre)
  useEffect(() => {
    fetchBrands().then(setBrands);
  }, []);

  // Charge les modèles quand une marque est choisie
  useEffect(() => {
    if (!brandId) {
      setModels([]);
      return;
    }
    fetchModelsByBrand(brandId).then(setModels);
  }, [brandId]);

  const hasCatalog = brands.length > 0;
  const yearNum = parseInt(data.age, 10);
  const ageValid = !isNaN(yearNum) && yearNum >= 1990 && yearNum <= new Date().getFullYear();
  const isValid = !!data.vendeur && !!data.marque && ageValid && !!data.prixAchat;

  const handleBrand = (id: string) => {
    setBrandId(id);
    const brand = brands.find((b) => b.id === id);
    onUpdate({ marque: brand?.name ?? "", modele: "" });
  };

  const handleModel = (id: string) => {
    const model = models.find((m) => m.id === id);
    const patch: Partial<DiagnosticData> = { modele: model?.name ?? "" };
    // Pré-remplit le prix avec le prix neuf indicatif s'il est vide
    if (model?.msrp && !data.prixAchat) patch.prixAchat = String(Math.round(model.msrp));
    onUpdate(patch);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Informations vélo" onBack={onBack} />
      <div className="sticky top-0 z-20">
        <ProgressStepper current={1} total={5} label="Étape 1 sur 5 — Informations" />
      </div>

      <div className="flex-1 px-4 py-4 overflow-y-auto space-y-4">
        {/* Rappel catégorie */}
        {data.categorie && (
          <div
            className="flex items-center gap-2 rounded-xl px-4 py-3"
            style={{ background: "#E8EBF8", border: "1.5px solid #C5CAE8" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M9 12l2 2 4-4m5 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#3643BA" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span style={{ fontWeight: 600, fontSize: 14, color: "#3643BA" }}>{categorieLabels[data.categorie]}</span>
          </div>
        )}

        {/* Vendeur */}
        <FormField label="Vendeur *">
          <input
            type="text"
            value={data.vendeur}
            onChange={(e) => onUpdate({ vendeur: e.target.value })}
            placeholder="Votre nom"
            className="w-full rounded-xl px-4 py-3.5 outline-none transition-all"
            style={inputStyle(!!data.vendeur)}
          />
        </FormField>

        {/* Marque + Modèle */}
        {hasCatalog ? (
          <>
            <FormField label="Marque *">
              <Select
                value={brandId}
                onChange={handleBrand}
                placeholder="Choisir une marque…"
                filled={!!data.marque}
                options={brands.map((b) => ({
                  value: b.id,
                  label: b.name,
                  hint: b.is_decathlon ? "Decathlon" : undefined,
                }))}
              />
            </FormField>

            {/* Modèle : masqué tant qu'aucune marque, puis apparition animée */}
            {brandId && (
              <div key={brandId} className="animate-field-reveal">
                <FormField label="Modèle" hint="Optionnel">
                  <Select
                    value={models.find((m) => m.name === data.modele)?.id ?? ""}
                    onChange={handleModel}
                    placeholder={models.length ? "Choisir un modèle…" : "Aucun modèle référencé"}
                    disabled={models.length === 0}
                    filled={!!data.modele}
                    options={models.map((m) => ({ value: m.id, label: m.name }))}
                  />
                </FormField>
              </div>
            )}
          </>
        ) : (
          <>
            <FormField label="Marque *">
              <input
                type="text"
                value={data.marque}
                onChange={(e) => onUpdate({ marque: e.target.value })}
                placeholder="Ex : B'Twin, Lapierre, Trek…"
                className="w-full rounded-xl px-4 py-3.5 outline-none transition-all"
                style={inputStyle(!!data.marque)}
              />
            </FormField>
            <FormField label="Modèle" hint="Optionnel">
              <input
                type="text"
                value={data.modele}
                onChange={(e) => onUpdate({ modele: e.target.value })}
                placeholder="Ex : Riverside 500, Rockrider…"
                className="w-full rounded-xl px-4 py-3.5 outline-none transition-all"
                style={inputStyle(!!data.modele)}
              />
            </FormField>
          </>
        )}

        {/* Année d'achat */}
        <FormField label="Année d'achat du vélo *" hint="ex : 2021">
          <input
            type="number"
            inputMode="numeric"
            value={data.age}
            onChange={(e) => onUpdate({ age: e.target.value })}
            placeholder={`Ex : ${new Date().getFullYear() - 2}`}
            min="1990"
            max={new Date().getFullYear()}
            className="w-full rounded-xl px-4 py-3.5 outline-none transition-all"
            style={inputStyle(!!data.age)}
          />
          {(() => {
            const y = parseInt(data.age, 10);
            if (!data.age) return null;
            const now = new Date().getFullYear();
            if (isNaN(y) || y < 1990 || y > now) {
              return <span style={{ fontSize: 12, fontWeight: 600, color: "#E0301E" }}>Entrez une année valide (ex : 2021)</span>;
            }
            const years = now - y;
            const tooOld = years > 5;
            return (
              <span style={{ fontSize: 12, fontWeight: 600, color: tooOld ? "#E0301E" : "#6B7280" }}>
                Acheté il y a {years} an{years > 1 ? "s" : ""}
                {tooOld ? " — reprise non possible (plus de 5 ans)" : ""}
              </span>
            );
          })()}
        </FormField>

        {/* Prix d'achat */}
        <FormField label="Prix d'achat *" hint="Base de calcul">
          <div className="relative">
            <input
              type="number"
              value={data.prixAchat}
              onChange={(e) => onUpdate({ prixAchat: e.target.value })}
              placeholder="Ex : 350"
              min="0"
              className="w-full rounded-xl px-4 py-3.5 outline-none transition-all"
              style={{ ...inputStyle(!!data.prixAchat), paddingRight: 48 }}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2" style={{ fontWeight: 700, fontSize: 18, color: "#6B7280" }}>
              €
            </span>
          </div>
          <div className="flex gap-2 mt-2 flex-wrap">
            {[100, 200, 350, 500, 800].map((p) => (
              <button
                key={p}
                onClick={() => onUpdate({ prixAchat: String(p) })}
                className="rounded-lg px-3 py-1.5 transition-all active:scale-95"
                style={{
                  background: data.prixAchat === String(p) ? "#3643BA" : "#E8EBF8",
                  color: data.prixAchat === String(p) ? "white" : "#3643BA",
                  fontWeight: 600,
                  fontSize: 13,
                  border: `1.5px solid ${data.prixAchat === String(p) ? "#3643BA" : "#C5CAE8"}`,
                }}
              >
                {p} €
              </button>
            ))}
          </div>
        </FormField>

        <div className="h-4" />
      </div>

      <div className="px-4 pb-8 space-y-3 border-t border-[#E0E0E0] pt-4 bg-[#F4F5F7]">
        <PrimaryButton onClick={onNext} disabled={!isValid}>
          Commencer le diagnostic
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </PrimaryButton>
      </div>
    </div>
  );
}

function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <label style={{ fontWeight: 700, fontSize: 15, color: "#101010" }}>{label}</label>
        {hint && (
          <span className="rounded-full px-2 py-0.5" style={{ fontSize: 11, fontWeight: 500, color: "#6B7280", background: "#E0E0E0" }}>
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
