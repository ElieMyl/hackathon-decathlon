import { Header, ProgressStepper, PrimaryButton, ThreeStateSelector, InfoTooltip, DiagnosticData, ComposantsState, ConditionComposant, composantLabels } from "./shared";

interface ComponentRow {
  key: keyof ComposantsState;
  label: string;
  icon: React.ReactNode;
  tooltip: string;
}

const rows: ComponentRow[] = [
  {
    key: "freins",
    label: "Freins",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M12 3 L12 8M12 16 L12 21M3 12 L8 12M16 12 L21 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    tooltip: "Vérifiez les plaquettes de frein, les câbles et les leviers. Testez la puissance de freinage en appuyant fort sur le levier. Un bon frein doit bloquer la roue avant d'arriver au guidon.",
  },
  {
    key: "pneus",
    label: "Pneus",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    ),
    tooltip: "Vérifiez la profondeur des rainures (min. 1mm), l'absence de coupures ou de hernies. Gonflez à la bonne pression et vérifiez l'absence de fuite. Regardez l'usure latérale des flancs.",
  },
  {
    key: "transmission",
    label: "Transmission / Chaîne",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="7" cy="12" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="17" cy="12" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M7 8 L17 8M7 16 L17 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    tooltip: "Vérifiez l'élongation de la chaîne (allongée = usée), les dents du plateau et du pignon (dents effilées = usure), le dérailleur (alignement, câbles). Une bonne transmission passe les vitesses sans saut.",
  },
  {
    key: "roues",
    label: "Roues",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <line
            key={a}
            x1={12 + Math.cos((a * Math.PI) / 180) * 2}
            y1={12 + Math.sin((a * Math.PI) / 180) * 2}
            x2={12 + Math.cos((a * Math.PI) / 180) * 9}
            y2={12 + Math.sin((a * Math.PI) / 180) * 9}
            stroke="currentColor"
            strokeWidth="1"
          />
        ))}
      </svg>
    ),
    tooltip: "Faites tourner chaque roue et vérifiez le voilage (moins de 2mm latéral est acceptable). Vérifiez la jante (pas de fissure ni bosse), les rayons (tous tendus, aucun cassé) et les roulements du moyeu.",
  },
  {
    key: "direction",
    label: "Direction",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 4 L12 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M8 8 L16 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M12 14 L8 20M12 14 L16 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="12" cy="14" r="2" fill="currentColor" />
      </svg>
    ),
    tooltip: "Maintenez le vélo par le cadre et tournez le guidon : il doit tourner librement sans jeu ni accroc. Vérifiez le boîtier de direction (poussez le guidon en avant/arrière). Aucun craquement ne doit se produire.",
  },
];

function getCompletedCount(composants: ComposantsState): number {
  return Object.values(composants).filter(Boolean).length;
}

export function DiagnosticComposantsScreen({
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
  const completed = getCompletedCount(data.composants);
  const total = rows.length;
  const allDone = completed === total;

  const updateComposant = (key: keyof ComposantsState, val: ConditionComposant) => {
    onUpdate({ composants: { ...data.composants, [key]: val } });
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Composants" onBack={onBack} />

      {/* Progression collante en haut pendant le scroll de la liste */}
      <div className="sticky top-0 z-20">
        <ProgressStepper current={3} total={5} label="Étape 3 sur 5 — Composants" />

        {/* Mini progress indicator */}
        <div className="px-4 py-3 bg-white border-b border-[#E0E0E0] flex items-center gap-3">
        <div className="flex gap-1.5">
          {rows.map((r) => {
            const val = data.composants[r.key];
            const color = !val ? "#E0E0E0" : val === "bon" ? "#1FA305" : val === "reviser" ? "#F5A623" : "#E0301E";
            return (
              <div
                key={r.key}
                className="w-8 h-2 rounded-full transition-all duration-300"
                style={{ background: color }}
              />
            );
          })}
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#6B7280" }}>
          {completed} / {total} évalués
        </span>
        </div>
      </div>

      <div className="flex-1 px-4 py-4 overflow-y-auto">
        <p style={{ fontSize: 14, color: "#6B7280", marginBottom: 16 }}>
          Évaluez chaque composant. Appuyez sur <strong style={{ color: "#0082C3" }}>i</strong> pour savoir quoi vérifier.
        </p>

        <div className="space-y-3">
          {rows.map((row) => {
            const val = data.composants[row.key];
            const isCompleted = !!val;
            const borderColor = !isCompleted ? "#E0E0E0" : val === "bon" ? "#1FA305" : val === "reviser" ? "#F5A623" : "#E0301E";
            const bgColor = !isCompleted ? "white" : val === "bon" ? "#F0FAF0" : val === "reviser" ? "#FFFBF0" : "#FDF5F5";

            return (
              <div
                key={row.key}
                className="rounded-2xl p-4 transition-all"
                style={{
                  background: bgColor,
                  border: `2px solid ${borderColor}`,
                }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: isCompleted ? borderColor : "#F4F5F7",
                      color: isCompleted ? "white" : "#6B7280",
                    }}
                  >
                    {row.icon}
                  </div>
                  <div className="flex-1">
                    <div style={{ fontWeight: 700, fontSize: 16, color: "#101010" }}>{row.label}</div>
                    {isCompleted && (
                      <div style={{ fontSize: 12, color: borderColor, fontWeight: 600 }}>
                        {val === "bon" ? "✓ Bon état" : val === "reviser" ? "⚙ À réviser" : "✕ À remplacer"}
                      </div>
                    )}
                  </div>
                  <InfoTooltip text={row.tooltip} />
                </div>
                <ThreeStateSelector
                  value={val}
                  onChange={(v) => updateComposant(row.key, v)}
                />
              </div>
            );
          })}
        </div>

        <div className="h-4" />
      </div>

      <div className="px-4 pb-8 pt-4 border-t border-[#E0E0E0] bg-[#F4F5F7]">
        {!allDone && (
          <p style={{ fontSize: 13, color: "#F5A623", fontWeight: 600, textAlign: "center", marginBottom: 8 }}>
            ⚠ Évaluez tous les composants pour continuer
          </p>
        )}
        <PrimaryButton onClick={onNext} disabled={!allDone}>
          Voir le récapitulatif
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </PrimaryButton>
      </div>
    </div>
  );
}
