import { useState } from "react";
import { Header, ProgressStepper, PrimaryButton, SecondaryButton, ScoreGauge, PriceBreakdown, DiagnosticData, calculateScore, getCoutRemiseItems, categorieLabels, ageLabels, etatLabels, composantLabels, composantStatusLabels, ComposantsState, ConditionComposant } from "./shared";

export function ResultatAccepteScreen({
  data,
  onValidate,
  onShowCommunication,
  onBack,
}: {
  data: DiagnosticData;
  onValidate: () => void;
  onShowCommunication: () => void;
  onBack: () => void;
}) {
  const [showDetail, setShowDetail] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const { score, prixRef, coutRemise, prixFinal, ageFactor } = calculateScore(data);

  const composantKeys = Object.keys(data.composants) as (keyof ComposantsState)[];
  const needsWork = composantKeys.filter((k) => data.composants[k] !== "bon");

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Résultat de l'estimation" onBack={onBack} />
      <div className="sticky top-0 z-20">
        <ProgressStepper current={5} total={5} label="Étape 5 sur 5 — Résultat" />
      </div>

      <div className="flex-1 px-4 py-4 overflow-y-auto space-y-4">
        {/* Decision badge */}
        <div
          className="rounded-2xl p-5 flex flex-col items-center gap-3 text-center"
          style={{ background: "#E8F5E3", border: "2px solid #1FA305" }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: "#1FA305" }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 22, color: "#1FA305", letterSpacing: "-0.02em" }}>
              Reprise acceptée !
            </div>
            <div style={{ fontSize: 14, color: "#101010", marginTop: 4, opacity: 0.8 }}>
              Ce vélo est éligible au programme Seconde Vie
            </div>
          </div>
        </div>

        {/* Price + Score */}
        <div className="grid grid-cols-2 gap-3">
          <div
            className="rounded-2xl p-4 flex flex-col items-center justify-center gap-1"
            style={{ background: "white", border: "1.5px solid #E0E0E0" }}
          >
            <div style={{ fontSize: 12, fontWeight: 600, color: "#6B7280" }}>PRIX DE REPRISE</div>
            <div style={{ fontWeight: 800, fontSize: 36, color: "#3643BA", letterSpacing: "-0.03em", lineHeight: 1 }}>
              {prixFinal}€
            </div>
            <div style={{ fontSize: 11, color: "#6B7280" }}>proposition client</div>
          </div>
          <div
            className="rounded-2xl p-4 flex flex-col items-center justify-center"
            style={{ background: "white", border: "1.5px solid #E0E0E0" }}
          >
            <ScoreGauge score={score} />
          </div>
        </div>

        {/* Price breakdown */}
        <PriceBreakdown prixAchat={parseFloat(data.prixAchat) || undefined} ageFactor={ageFactor} prixRef={prixRef} coutRemise={coutRemise} prixFinal={prixFinal} remiseItems={getCoutRemiseItems(data)} />

        {/* Explication repliable : on n'affiche que l'icône, la carte jaillit au clic */}
        {!showCalc && (
          <button
            onClick={() => setShowCalc(true)}
            aria-label="Comment ce prix a été calculé"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90"
            style={{ background: "#3643BA" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
        {showCalc && (
        <div
          className="rounded-2xl p-4 animate-pop"
          style={{ background: "#E8EBF8", border: "1.5px solid #C5CAE8" }}
        >
          <div className="flex items-start justify-between gap-2" style={{ marginBottom: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 14, color: "#3643BA" }}>💡 Comment ce prix a été calculé</span>
            <button onClick={() => setShowCalc(false)} aria-label="Fermer" className="flex-shrink-0 hover:opacity-70 transition-opacity" style={{ color: "#6B7280" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M6 18L18 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
            </button>
          </div>
          <p style={{ fontSize: 13, color: "#101010", lineHeight: 1.6 }}>
            Nous partons du <strong>prix de référence marché</strong> pour ce type de vélo à cet âge ({prixRef} €), puis
            nous déduisons les <strong>coûts estimés de remise en état</strong> ({coutRemise} €) : nettoyage, pièces à
            changer, main d'œuvre. Le prix final reflète la valeur réelle du vélo une fois reconditionné.
          </p>
          {needsWork.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#C5CAE8]">
              <div style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", marginBottom: 6 }}>
                Travaux de remise en état prévus :
              </div>
              <div className="flex flex-wrap gap-2">
                {needsWork.map((k) => {
                  const val = data.composants[k] as ConditionComposant;
                  const color = val === "remplacer" ? "#E0301E" : "#F5A623";
                  const bg = val === "remplacer" ? "#FCECEA" : "#FEF3E2";
                  return (
                    <span
                      key={k}
                      className="rounded-full px-2.5 py-1"
                      style={{ background: bg, color, fontWeight: 600, fontSize: 12, border: `1px solid ${color}` }}
                    >
                      {composantLabels[k]} — {composantStatusLabels[val]}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        )}

        {/* Detail toggle */}
        <button
          onClick={() => setShowDetail(!showDetail)}
          className="w-full flex items-center justify-between rounded-xl px-4 py-3 transition-all"
          style={{ background: "white", border: "1.5px solid #E0E0E0" }}
        >
          <span style={{ fontWeight: 600, fontSize: 14, color: "#0082C3" }}>
            {showDetail ? "Masquer le détail" : "Voir le détail complet"}
          </span>
          <svg
            width="18" height="18" viewBox="0 0 24 24" fill="none"
            style={{ transform: showDetail ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s", color: "#0082C3" }}
          >
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>

        {showDetail && (
          <div className="rounded-2xl overflow-hidden" style={{ border: "1.5px solid #E0E0E0", background: "white" }}>
            <div className="px-4 py-2.5 border-b border-[#E0E0E0]" style={{ background: "#F4F5F7" }}>
              <span style={{ fontWeight: 700, fontSize: 13, color: "#101010" }}>Détail complet du diagnostic</span>
            </div>
            <div className="p-4 space-y-2">
              {data.etatGeneral && (
                <div className="flex justify-between text-sm py-1 border-b border-[#F4F5F7]">
                  <span style={{ color: "#6B7280" }}>État cadre</span>
                  <span style={{ fontWeight: 600 }}>{etatLabels[data.etatGeneral]}</span>
                </div>
              )}
              {(Object.keys(data.composants) as (keyof ComposantsState)[]).map((k) => {
                const val = data.composants[k];
                if (!val) return null;
                const color = val === "bon" ? "#1FA305" : val === "reviser" ? "#F5A623" : "#E0301E";
                return (
                  <div key={k} className="flex justify-between text-sm py-1 border-b border-[#F4F5F7]">
                    <span style={{ color: "#6B7280" }}>{composantLabels[k]}</span>
                    <span style={{ fontWeight: 600, color }}>{composantStatusLabels[val]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="h-4" />
      </div>

      <div className="px-4 pb-8 pt-4 border-t border-[#E0E0E0] bg-[#F4F5F7] space-y-3">
        <PrimaryButton onClick={onValidate}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Valider l'offre de reprise
        </PrimaryButton>
        <SecondaryButton onClick={onShowCommunication}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" stroke="#3643BA" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Montrer au client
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
