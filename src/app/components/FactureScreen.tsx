import { useState } from "react";
import { Header, ProgressStepper, PrimaryButton, DiagnosticData } from "./shared";
import { uploadDiagnosticPhoto } from "../../lib/storage";

export function FactureScreen({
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
  const [factureName, setFactureName] = useState("");
  const [factureLoading, setFactureLoading] = useState(false);

  const handleFacture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFactureName(file.name);
    setFactureLoading(true);
    const obj = URL.createObjectURL(file);
    onUpdate({ factureUrl: obj }); // optimiste : le dossier est considéré "avec facture"
    const url = await uploadDiagnosticPhoto(file);
    if (url) onUpdate({ factureUrl: url });
    setFactureLoading(false);
  };

  const handlePhoto = async (i: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const obj = URL.createObjectURL(file);
    const arr = [...data.photos];
    arr[i] = obj;
    onUpdate({ photos: arr });
    const url = await uploadDiagnosticPhoto(file);
    if (url) {
      const a2 = [...data.photos];
      a2[i] = url;
      onUpdate({ photos: a2 });
    }
  };

  const hasFacture = !!data.factureUrl;

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Facture" onBack={onBack} />
      <ProgressStepper current={2} total={5} label="Étape 2 sur 5 — Facture & photos" />

      <div className="flex-1 px-4 py-4 overflow-y-auto">
        <div className="text-center mb-5">
          <p style={{ fontSize: 22, fontWeight: 800, color: "#101010" }}>Facture & photos</p>
          <p style={{ fontSize: 14, color: "#6B7280", marginTop: 4 }}>
            Facture obligatoire pour le carbone. Photos pour la traçabilité.
          </p>
        </div>

        {/* Facture d'achat */}
        <div style={{ fontWeight: 700, fontSize: 15, color: "#101010", marginBottom: 8 }}>Facture d'achat</div>
        <label
          className="flex items-center gap-3 rounded-2xl px-4 py-4 cursor-pointer transition-all active:scale-[0.99]"
          style={{
            border: `2px dashed ${hasFacture ? "#1FA305" : "#3643BA"}`,
            background: hasFacture ? "#F0FAF0" : "white",
          }}
        >
          <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFacture} />
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: hasFacture ? "#1FA305" : "#E8EBF8" }}
          >
            {hasFacture ? (
              <span style={{ color: "white", fontWeight: 800, fontSize: 20 }}>✓</span>
            ) : (
              <span style={{ color: "#3643BA", fontWeight: 800, fontSize: 24, lineHeight: 1 }}>+</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div style={{ fontWeight: 700, fontSize: 15, color: "#101010" }}>
              {hasFacture ? "Facture ajoutée" : "Facture"}
            </div>
            <div style={{ fontSize: 12, color: "#6B7280" }} className="truncate">
              {factureLoading ? "Envoi en cours…" : hasFacture ? factureName || "Document joint" : "Obligatoire pour valider le dossier"}
            </div>
          </div>
        </label>

        {/* Photos du vélo */}
        <div style={{ fontWeight: 700, fontSize: 15, color: "#101010", margin: "20px 0 8px" }}>Photos du vélo</div>
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => {
            const src = data.photos[i];
            return (
              <label
                key={i}
                className="rounded-2xl cursor-pointer overflow-hidden flex flex-col items-center justify-center transition-all active:scale-[0.98]"
                style={{
                  aspectRatio: "1 / 1",
                  border: `2px dashed ${src ? "#3643BA" : "#C9CDDE"}`,
                  background: src ? "#000" : "white",
                }}
              >
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handlePhoto(i, e)} />
                {src ? (
                  <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <>
                    <span style={{ color: "#9CA3AF", fontWeight: 700, fontSize: 26, lineHeight: 1 }}>+</span>
                    <span style={{ color: "#9CA3AF", fontSize: 12, marginTop: 4 }}>Ajouter</span>
                  </>
                )}
              </label>
            );
          })}
        </div>

        {!hasFacture && (
          <p style={{ fontSize: 13, color: "#F5A623", fontWeight: 600, marginTop: 16, lineHeight: 1.5 }}>
            ⚠ Sans facture, la reprise ne peut pas être validée immédiatement. Le dossier sera enregistré
            <strong> en attente de facture</strong>.
          </p>
        )}
      </div>

      <div className="px-4 pb-8 pt-4 border-t border-[#E0E0E0] bg-[#F4F5F7]">
        <PrimaryButton onClick={onNext}>
          Continuer
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </PrimaryButton>
      </div>
    </div>
  );
}
