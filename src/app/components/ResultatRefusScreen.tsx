import { Header, PrimaryButton, SecondaryButton, DiagnosticData, calculateScore, composantLabels, composantStatusLabels, ComposantsState, ConditionComposant } from "./shared";

const nextSteps = [
  {
    icon: "🔧",
    title: "Faire réparer le vélo",
    description: "Nos ateliers Decathlon peuvent réparer votre vélo à tarif accessible. Demandez un devis.",
    action: "Voir les ateliers",
    color: "#0082C3",
  },
  {
    icon: "♻️",
    title: "Déposer pour recyclage",
    description: "Si le vélo n'est pas réparable, nous le recyclons gratuitement dans nos points de collecte.",
    action: "Trouver un point de collecte",
    color: "#1FA305",
  },
  {
    icon: "🤝",
    title: "Faire un don",
    description: "Des associations partenaires peuvent récupérer ce vélo pour le remettre en état.",
    action: "Nos partenaires solidaires",
    color: "#F5A623",
  },
];

export function ResultatRefusScreen({
  data,
  onBack,
  onRestart,
}: {
  data: DiagnosticData;
  onBack: () => void;
  onRestart: () => void;
}) {
  const { reasons, blocked, tooOld } = calculateScore(data);
  const isConditional = !blocked; // refus ferme si cadre endommagé OU vélo trop ancien

  const badComposants = (Object.keys(data.composants) as (keyof ComposantsState)[]).filter(
    (k) => data.composants[k] === "remplacer"
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Résultat de l'estimation" onBack={onBack} />

      <div className="flex-1 px-4 py-4 overflow-y-auto space-y-4">
        {/* Decision card */}
        <div
          className="rounded-2xl p-5 flex flex-col items-center gap-3 text-center"
          style={{
            background: isConditional ? "#FEF3E2" : "#FCECEA",
            border: `2px solid ${isConditional ? "#F5A623" : "#E0301E"}`,
          }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: isConditional ? "#F5A623" : "#E0301E" }}
          >
            {isConditional ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="3" strokeLinecap="round" />
              </svg>
            )}
          </div>
          <div>
            <div
              style={{
                fontWeight: 800,
                fontSize: 22,
                color: isConditional ? "#F5A623" : "#E0301E",
                letterSpacing: "-0.02em",
              }}
            >
              {isConditional ? "Reprise conditionnelle" : "Reprise non possible"}
            </div>
            <div style={{ fontSize: 14, color: "#101010", marginTop: 4, opacity: 0.8 }}>
              {isConditional
                ? "Ce vélo nécessite des travaux avant d'être repris"
                : "Ce vélo ne peut pas être intégré au programme Seconde Vie dans son état actuel"}
            </div>
          </div>
        </div>

        {/* Reasons */}
        {reasons.length > 0 && (
          <div className="rounded-2xl overflow-hidden" style={{ border: "1.5px solid #E0E0E0", background: "white" }}>
            <div className="px-4 py-2.5 border-b border-[#E0E0E0]" style={{ background: "#F4F5F7" }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#101010" }}>
                Raisons du refus
              </span>
            </div>
            <div className="p-4 space-y-3">
              {tooOld && (
                <ReasonItem
                  icon="🔴"
                  title="Vélo trop ancien"
                  description="Ce vélo a été acheté il y a plus de 5 ans : il ne peut pas être repris dans le cadre du programme Seconde Vie."
                  severity="critique"
                />
              )}
              {data.etatGeneral === "endommage" && (
                <ReasonItem
                  icon="🔴"
                  title="Cadre endommagé"
                  description="Le cadre présente des déformations, fissures ou une corrosion avancée. La sécurité du vélo ne peut être garantie."
                  severity="critique"
                />
              )}
              {badComposants.map((k) => (
                <ReasonItem
                  key={k}
                  icon="🔴"
                  title={`${composantLabels[k]} à remplacer`}
                  description={`Le composant "${composantLabels[k]}" est en mauvais état et nécessite un remplacement complet.`}
                  severity="important"
                />
              ))}
            </div>
          </div>
        )}

        {/* Empathetic message */}
        <div
          className="rounded-2xl p-4"
          style={{ background: "#E8EBF8", border: "1.5px solid #C5CAE8" }}
        >
          <div style={{ fontWeight: 700, fontSize: 14, color: "#3643BA", marginBottom: 6 }}>
            Merci pour votre démarche éco-responsable
          </div>
          <p style={{ fontSize: 13, color: "#101010", lineHeight: 1.6 }}>
            Même si ce vélo ne peut pas être repris aujourd'hui, votre démarche en faveur de l'économie circulaire est positive.
            Voici ce que nous vous proposons pour donner une seconde vie à ce vélo différemment.
          </p>
        </div>

        {/* Next steps */}
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: "#101010", marginBottom: 12 }}>
            Que faire avec ce vélo ?
          </div>
          <div className="space-y-3">
            {nextSteps.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl p-4 flex gap-3"
                style={{ background: "white", border: "1.5px solid #E0E0E0" }}
              >
                <span style={{ fontSize: 24, flexShrink: 0 }}>{step.icon}</span>
                <div className="flex-1">
                  <div style={{ fontWeight: 700, fontSize: 15, color: "#101010", marginBottom: 2 }}>
                    {step.title}
                  </div>
                  <div style={{ fontSize: 13, color: "#6B7280", lineHeight: 1.4, marginBottom: 8 }}>
                    {step.description}
                  </div>
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all active:scale-95"
                    style={{ background: step.color, color: "white", fontWeight: 600, fontSize: 13 }}
                  >
                    {step.action}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-4" />
      </div>

      <div className="px-4 pb-8 pt-4 border-t border-[#E0E0E0] bg-[#F4F5F7] space-y-3">
        {isConditional && (
          <PrimaryButton onClick={onBack}>
            Reprendre après réparation
          </PrimaryButton>
        )}
        <SecondaryButton onClick={onRestart}>
          Nouveau diagnostic
        </SecondaryButton>
        <button
          onClick={async () => {
            const { downloadDiagnosticPdf } = await import("../../lib/pdf");
            downloadDiagnosticPdf(data);
          }}
          className="w-full flex items-center justify-center gap-2 py-2 transition-colors hover:text-[#3643BA]"
          style={{ fontWeight: 600, fontSize: 15, color: "#0082C3" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Télécharger le compte rendu (PDF)
        </button>
      </div>
    </div>
  );
}

function ReasonItem({
  icon,
  title,
  description,
  severity,
}: {
  icon: string;
  title: string;
  description: string;
  severity: "critique" | "important";
}) {
  return (
    <div
      className="flex gap-3 rounded-xl p-3"
      style={{
        background: severity === "critique" ? "#FCECEA" : "#FEF3E2",
        border: `1.5px solid ${severity === "critique" ? "#E0301E" : "#F5A623"}`,
      }}
    >
      <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{icon}</span>
      <div>
        <div style={{ fontWeight: 700, fontSize: 14, color: severity === "critique" ? "#E0301E" : "#F5A623", marginBottom: 2 }}>
          {title}
        </div>
        <div style={{ fontSize: 13, color: "#101010", lineHeight: 1.4 }}>{description}</div>
      </div>
    </div>
  );
}
