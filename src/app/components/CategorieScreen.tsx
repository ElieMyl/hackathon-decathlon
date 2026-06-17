import { Header, ProgressStepper, PrimaryButton, Categorie, categorieLabels, DiagnosticData } from "./shared";

interface CategoryOption {
  id: Categorie;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const categories: CategoryOption[] = [
  {
    id: "ville",
    label: "Vélo de ville",
    description: "Usage quotidien, panier, garde-boue",
    icon: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="10" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <circle cx="34" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <path d="M10 32 L18 16 L28 16 L34 32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M18 16 L10 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 16 L34 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="14" y="10" width="14" height="4" rx="2" fill="currentColor" opacity="0.2" />
        <line x1="22" y1="14" x2="22" y2="17" stroke="currentColor" strokeWidth="2" />
        <line x1="28" y1="16" x2="28" y2="10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="24" y1="10" x2="32" y2="10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "vtt",
    label: "VTT",
    description: "Tout-terrain, suspension, robuste",
    icon: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="10" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <circle cx="34" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <path d="M10 32 L20 14 L30 14 L34 32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M20 14 L10 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="30" y1="14" x2="30" y2="8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="26" y1="8" x2="34" y2="8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M28 22 Q30 26 30 30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      </svg>
    ),
  },
  {
    id: "enfant",
    label: "Vélo enfant",
    description: "Petite taille, jusqu'à 20 pouces",
    icon: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="12" cy="30" r="6" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <circle cx="32" cy="30" r="6" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <path d="M12 30 L20 18 L28 18 L32 30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M20 18 L12 30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="22" cy="12" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M22 16 L22 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "route",
    label: "Vélo de route",
    description: "Cadre léger, pneus fins, performance",
    icon: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="9" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <circle cx="35" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <path d="M9 32 L20 15 L31 15 L35 32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M20 15 L9 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M25 15 L35 32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="31" y1="15" x2="31" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M26 8 Q31 8 36 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  {
    id: "electrique",
    label: "Vélo électrique",
    description: "VAE, assistance électrique",
    icon: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="10" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <circle cx="34" cy="32" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <path d="M10 32 L18 16 L28 16 L34 32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M18 16 L10 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 16 L34 32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 10 L24 6 L22 12 L26 12 L22 16 L24 10 Z" fill="currentColor" opacity="0.8" />
        <rect x="14" y="24" width="12" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
    ),
  },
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
              <div style={{ color: isSelected ? "#3643BA" : "#6B7280" }}>{cat.icon}</div>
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
