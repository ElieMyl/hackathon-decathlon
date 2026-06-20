import { useState } from "react";
import { Header, PrimaryButton } from "./shared";

const PRODUITS: { id: string; label: string; img: string }[] = [
  { id: "chasse", label: "Chasse et tir sportif", img: "/product/hunting.png" },
  { id: "combat", label: "Sports de combat", img: "/product/fight-sport.png" },
  { id: "raquettes", label: "Sports de raquettes", img: "/product/racket-sport.png" },
  { id: "velo", label: "Vélo, cyclisme", img: "/product/bike.png" },
  { id: "peche", label: "Pêche", img: "/product/fishing.png" },
  { id: "golf", label: "Golf", img: "/product/golf.png" },
  { id: "hiver", label: "Sports d'hiver", img: "/product/winter-sports.png" },
  { id: "eau", label: "Sports d'eau", img: "/product/water-sport.png" },
];

export function ProduitScreen({ onBack, onVelo }: { onBack: () => void; onVelo: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  const handleContinue = () => {
    if (!selected) return;
    if (selected === "velo") onVelo();
    else setUnavailable(true);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Identifier le produit" onBack={onBack} />

      <div className="flex-1 px-4 py-4">
        <p style={{ fontSize: 18, fontWeight: 700, color: "#101010" }}>Que souhaitez-vous vendre ?</p>
        <p style={{ fontSize: 14, color: "#6B7280", marginTop: 2 }}>Trouver votre produit</p>

        <div className="grid grid-cols-2 gap-3 mt-4">
          {PRODUITS.map((p) => {
            const sel = selected === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className="flex flex-col rounded-2xl p-3 transition-all active:scale-[0.98]"
                style={{
                  background: "white",
                  border: `2px solid ${sel ? "#3643BA" : "#E0E0E0"}`,
                  boxShadow: sel ? "0 0 0 3px rgba(54,67,186,0.15)" : "none",
                }}
              >
                <div className="flex items-center justify-center" style={{ height: 100 }}>
                  <img src={p.img} alt="" style={{ maxWidth: "82%", maxHeight: "100%", objectFit: "contain" }} />
                </div>
                <div
                  style={{ fontWeight: 700, fontSize: 15, color: sel ? "#3643BA" : "#101010", textAlign: "center", marginTop: 8 }}
                >
                  {p.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 pb-8 pt-4">
        <PrimaryButton onClick={handleContinue} disabled={!selected}>
          Continuer
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </PrimaryButton>
      </div>

      {/* Popup service indisponible (tout sauf le vélo) */}
      {unavailable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: "rgba(13,13,26,0.5)" }}
          onClick={() => setUnavailable(false)}
        >
          <div
            className="rounded-2xl p-6 text-center animate-dropdown"
            style={{ background: "white", width: "100%", maxWidth: 320, boxShadow: "0 20px 60px rgba(13,13,26,0.3)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="mx-auto mb-3 rounded-full flex items-center justify-center"
              style={{ width: 52, height: 52, background: "#FEF3E2" }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="#F5A623" strokeWidth="2" />
                <path d="M12 7v5l3 2" stroke="#F5A623" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div style={{ fontWeight: 800, fontSize: 18, color: "#101010", marginBottom: 6 }}>
              Service indisponible
            </div>
            <p style={{ fontSize: 14, color: "#6B7280", lineHeight: 1.5, marginBottom: 18 }}>
              Le diagnostic de reprise pour cet univers n'est pas encore disponible. Seuls les vélos sont pris en charge pour le moment.
            </p>
            <PrimaryButton onClick={() => setUnavailable(false)}>Compris</PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
}
