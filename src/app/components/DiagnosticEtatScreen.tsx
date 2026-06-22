import { useRef, useState } from "react";
import { Header, ProgressStepper, PrimaryButton, DiagnosticData, ConditionEtat, SettingsIcon } from "./shared";
import { uploadDiagnosticPhoto } from "../../lib/storage";

const etatOptions: {
  val: ConditionEtat;
  label: string;
  description: string;
  color: string;
  bg: string;
  border: string;
  icon: string;
  details: string[];
}[] = [
  {
    val: "bon",
    label: "Bon état",
    description: "Cadre propre, sans rayures profondes ni déformation",
    color: "#1FA305",
    bg: "#E8F5E3",
    border: "#1FA305",
    icon: "✓",
    details: ["Peinture intacte ou légères traces d'usure", "Pas de rouille visible", "Soudures intègres"],
  },
  {
    val: "usure",
    label: "Usure visible",
    description: "Rayures, éraflures ou marques d'utilisation présentes",
    color: "#F5A623",
    bg: "#FEF3E2",
    border: "#F5A623",
    icon: "⚙",
    details: ["Égratignures ou éclats de peinture", "Légère rouille superficielle", "Traces d'impacts mineurs"],
  },
  {
    val: "endommage",
    label: "Endommagé",
    description: "Déformation, fissure ou corrosion avancée du cadre",
    color: "#E0301E",
    bg: "#FCECEA",
    border: "#E0301E",
    icon: "✕",
    details: ["Cadre plié ou fissuré", "Rouille perforante", "Soudures décollées ou cassées"],
  },
];

export function DiagnosticEtatScreen({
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const selected = data.etatGeneral;

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalPreview(URL.createObjectURL(file));
    setUploading(true);
    const url = await uploadDiagnosticPhoto(file);
    setUploading(false);
    if (url) onUpdate({ photoUrl: url });
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="État général" onBack={onBack} />
      <div className="sticky top-0 z-20">
        <ProgressStepper current={3} total={5} label="Étape 3 sur 5 — État général" />
      </div>

      <div className="flex-1 px-4 py-4 overflow-y-auto space-y-4">
        <div>
          <p style={{ fontSize: 16, fontWeight: 700, color: "#101010", marginBottom: 4 }}>
            Évaluez l'état général du cadre
          </p>
          <p style={{ fontSize: 14, color: "#6B7280", lineHeight: 1.5 }}>
            Inspectez visuellement le cadre pour évaluer son état général.
          </p>
        </div>

        {/* Photo capture réelle (ouvre l'appareil photo sur mobile) */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handlePhoto}
        />
        {localPreview || data.photoUrl ? (
          <div className="rounded-xl overflow-hidden" style={{ border: "2px solid #1FA305", background: "white" }}>
            <div className="relative">
              <img
                src={localPreview || data.photoUrl}
                alt="Photo du vélo"
                style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }}
              />
              {uploading && (
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ background: "rgba(13,13,26,0.5)", color: "white", fontWeight: 600, fontSize: 14 }}
                >
                  Envoi en cours…
                </div>
              )}
            </div>
            <div className="flex items-center justify-between px-4 py-2.5">
              <span style={{ fontWeight: 600, fontSize: 14, color: "#1FA305" }}>
                {uploading ? "Téléversement…" : "✓ Photo ajoutée au dossier"}
              </span>
              <button
                onClick={() => fileInputRef.current?.click()}
                style={{ fontWeight: 600, fontSize: 14, color: "#0082C3" }}
              >
                Reprendre
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-3 rounded-xl px-4 py-3.5 transition-all active:scale-98"
            style={{ background: "white", border: "2px dashed #0082C3", minHeight: 56 }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#E8EBF8" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" stroke="#3643BA" strokeWidth="2" fill="none" />
                <circle cx="12" cy="13" r="4" stroke="#3643BA" strokeWidth="2" fill="none" />
              </svg>
            </div>
            <div className="flex flex-col items-start text-left">
              <span style={{ fontWeight: 600, fontSize: 15, color: "#101010" }}>Prendre une photo</span>
              <span style={{ fontSize: 12, color: "#6B7280" }}>Ouvre l'appareil photo — recommandé pour le dossier</span>
            </div>
          </button>
        )}

        {/* Condition selector */}
        <div className="space-y-3">
          <p style={{ fontWeight: 700, fontSize: 15, color: "#101010" }}>Choisissez l'état qui correspond :</p>
          {etatOptions.map((opt) => {
            const isSelected = selected === opt.val;
            return (
              <button
                key={opt.val}
                onClick={() => onUpdate({ etatGeneral: opt.val })}
                className="w-full flex gap-3 rounded-2xl p-4 text-left transition-all active:scale-98"
                style={{
                  background: isSelected ? opt.bg : "white",
                  border: `2px solid ${isSelected ? opt.border : "#E0E0E0"}`,
                  boxShadow: isSelected ? `0 0 0 3px ${opt.color}25` : "none",
                }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{
                    background: isSelected ? opt.color : "#F4F5F7",
                    color: isSelected ? "white" : "#6B7280",
                    fontWeight: 700,
                    fontSize: 18,
                  }}
                >
                  {opt.val === "usure" ? <SettingsIcon size={20} white={isSelected} /> : opt.icon}
                </div>
                <div className="flex-1">
                  <div style={{ fontWeight: 700, fontSize: 16, color: isSelected ? opt.color : "#101010", marginBottom: 2 }}>
                    {opt.label}
                  </div>
                  <div style={{ fontSize: 13, color: "#6B7280", lineHeight: 1.4, marginBottom: 6 }}>
                    {opt.description}
                  </div>
                  {isSelected && (
                    <ul className="space-y-1">
                      {opt.details.map((d) => (
                        <li key={d} className="flex items-center gap-2" style={{ fontSize: 12, color: opt.color }}>
                          <span>•</span> {d}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {isSelected && (
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: opt.color, color: "white", fontSize: 13, fontWeight: 700 }}
                  >
                    ✓
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="h-4" />
      </div>

      <div className="px-4 pb-8 pt-4 border-t border-[#E0E0E0] bg-[#F4F5F7]">
        <PrimaryButton onClick={onNext} disabled={!selected}>
          Continuer — Composants
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </PrimaryButton>
      </div>
    </div>
  );
}

