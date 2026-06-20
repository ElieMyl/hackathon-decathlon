import { Header, ProgressStepper, PrimaryButton, Categorie, categorieLabels, DiagnosticData } from "./shared";

interface CategoryOption {
  id: Categorie;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const bikeImg = (src: string) => (
  <img src={src} alt="" style={{ width: "100%", height: 72, objectFit: "contain" }} />
);

const categories: CategoryOption[] = [
  { id: "ville", label: "Vélo de ville", description: "Usage quotidien, panier, garde-boue", icon: bikeImg("/bike/city.png") },
  { id: "vtt", label: "VTT", description: "Tout-terrain, suspension, robuste", icon: bikeImg("/bike/vtt.png") },
  { id: "enfant", label: "Vélo enfant", description: "Petite taille, jusqu'à 20 pouces", icon: bikeImg("/bike/child.png") },
  { id: "route", label: "Vélo de route", description: "Cadre léger, pneus fins, performance", icon: bikeImg("/bike/road.png") },
  { id: "electrique", label: "Vélo électrique", description: "VAE, assistance électrique", icon: bikeImg("/bike/electric.png") },
  { id: "gravel", label: "Vélo gravel", description: "Polyvalent, route et chemins", icon: bikeImg("/bike/gravel.png") },
];

export function CategorieScreen({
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
  const selected = data.categorie;

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Type de vélo" onBack={onBack} />

      <div className="px-4 py-4">
        <p style={{ fontSize: 16, color: "#101010", fontWeight: 600, marginBottom: 4 }}>
          Quel type de vélo souhaitez-vous reprendre ?
        </p>
        <p style={{ fontSize: 14, color: "#6B7280" }}>Sélectionnez une catégorie pour continuer.</p>
      </div>

      <div className="px-4 grid grid-cols-2 gap-3 pb-4">
        {categories.map((cat) => {
          const isSelected = selected === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onUpdate({ categorie: cat.id })}
              className="relative flex flex-col items-center gap-2 rounded-2xl p-4 transition-all active:scale-95"
              style={{
                background: isSelected ? "#E8EBF8" : "white",
                border: `2px solid ${isSelected ? "#3643BA" : "#E0E0E0"}`,
                boxShadow: isSelected ? "0 0 0 3px rgba(54,67,186,0.15)" : "none",
                minHeight: 130,
              }}
            >
              <div className="w-full">{cat.icon}</div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: isSelected ? "#3643BA" : "#101010",
                  textAlign: "center",
                  lineHeight: 1.3,
                }}
              >
                {cat.label}
              </div>
              <div style={{ fontSize: 11, color: "#6B7280", textAlign: "center", lineHeight: 1.3 }}>
                {cat.description}
              </div>
              {isSelected && (
                <div
                  className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: "#3643BA", color: "white", fontSize: 11, fontWeight: 700 }}
                >
                  ✓
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="px-4 pb-8 mt-auto">
        <PrimaryButton onClick={onNext} disabled={!selected}>
          Continuer
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </PrimaryButton>
      </div>
    </div>
  );
}
