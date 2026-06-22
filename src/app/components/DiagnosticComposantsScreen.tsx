import { Header, ProgressStepper, PrimaryButton, ThreeStateSelector, InfoTooltip, SettingsIcon, DiagnosticData, ComposantsState, ConditionComposant, composantLabels } from "./shared";

interface ComponentRow {
  key: keyof ComposantsState;
  label: string;
  icon?: React.ReactNode;
  tooltip: string;
  /**
   * Icône SVG (blanche) gérée selon l'état : goutte blanche sur boîte colorée
   * une fois évalué, goutte grise sur boîte blanche tant que non évalué.
   */
  iconSrc?: string;
  /** Boîte d'icône remplie de la couleur d'état une fois évalué. */
  filledIconBox?: boolean;
  /** Libellés personnalisés du sélecteur (ex: Propre / Traces résiduelles / Sale). */
  selectorLabels?: { bon: string; reviser: string; remplacer: string };
  /** Icône SVG remplaçant l'engrenage de l'état intermédiaire du sélecteur. */
  reviserIcon?: string;
}

const rows: ComponentRow[] = [
  {
    key: "freins",
    label: "Freins",
    icon: <img src="/frein-a-disque.png" alt="" style={{ width: 26, height: 26, objectFit: "contain" }} />,
    tooltip: "Vérifiez les plaquettes de frein, les câbles et les leviers. Testez la puissance de freinage en appuyant fort sur le levier. Un bon frein doit bloquer la roue avant d'arriver au guidon.",
  },
  {
    key: "transmission",
    label: "Transmission / Chaîne",
    icon: <img src="/transmission.png" alt="" style={{ width: 26, height: 26, objectFit: "contain" }} />,
    tooltip: "Vérifiez l'élongation de la chaîne (allongée = usée), les dents du plateau et du pignon (dents effilées = usure), le dérailleur (alignement, câbles). Une bonne transmission passe les vitesses sans saut.",
  },
  {
    key: "roues",
    label: "Roues",
    icon: <img src="/wheels.png" alt="" style={{ width: 26, height: 26, objectFit: "contain" }} />,
    tooltip: "Faites tourner chaque roue et vérifiez le voilage (moins de 2mm latéral est acceptable). Vérifiez la jante (pas de fissure ni bosse), les rayons (tous tendus, aucun cassé) et les roulements du moyeu.",
  },
  {
    key: "direction",
    label: "Direction",
    icon: <img src="/handlebar.png" alt="" style={{ width: 26, height: 26, objectFit: "contain" }} />,
    tooltip: "Maintenez le vélo par le cadre et tournez le guidon : il doit tourner librement sans jeu ni accroc. Vérifiez le boîtier de direction (poussez le guidon en avant/arrière). Aucun craquement ne doit se produire.",
  },
  {
    key: "etatVisuel",
    label: "État visuel",
    iconSrc: "/dropWater.svg",
    tooltip: "Évaluez la propreté générale du vélo (cadre, transmission, jantes). Propre = aucune trace. Traces résiduelles = salissures légères nettoyables. Sale = encrassement important nécessitant un nettoyage complet.",
    filledIconBox: true,
    selectorLabels: { bon: "Propre", reviser: "Traces résiduelles", remplacer: "Sale" },
    reviserIcon: "/waves.svg",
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
        <ProgressStepper current={4} total={5} label="Étape 4 sur 5 — Composants" />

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
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={
                      row.filledIconBox && isCompleted
                        ? { background: borderColor, border: "none" }
                        : {
                            background: "#FFFFFF",
                            border: `1.5px solid ${isCompleted ? borderColor : "#E0E0E0"}`,
                          }
                    }
                  >
                    {row.iconSrc ? (
                      <img
                        src={row.iconSrc}
                        alt=""
                        style={{
                          width: 22,
                          height: 22,
                          objectFit: "contain",
                          // goutte blanche sur boîte colorée (évalué), grise sur boîte blanche (non évalué)
                          filter: isCompleted ? "none" : "brightness(0) invert(0.62)",
                        }}
                      />
                    ) : (
                      row.icon
                    )}
                  </div>
                  <div className="flex-1">
                    <div style={{ fontWeight: 700, fontSize: 16, color: "#101010" }}>{row.label}</div>
                    {isCompleted && (
                      <div style={{ fontSize: 12, color: borderColor, fontWeight: 600 }}>
                        {val === "bon" ? (
                          "✓ Bon état"
                        ) : val === "reviser" ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <SettingsIcon size={13} /> À réviser
                          </span>
                        ) : (
                          "✕ À remplacer"
                        )}
                      </div>
                    )}
                  </div>
                  <InfoTooltip text={row.tooltip} />
                </div>
                <ThreeStateSelector
                  value={val}
                  onChange={(v) => updateComposant(row.key, v)}
                  labels={row.selectorLabels}
                  reviserIcon={row.reviserIcon}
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
