import { useState } from "react";
import { Header, ProgressStepper, PrimaryButton, SecondaryButton, SettingsIcon, DiagnosticData, categorieLabels, anneeAchatLabel, etatLabels, composantLabels, composantStatusLabels, ComposantsState, ConditionComposant, ConditionEtat } from "./shared";

function EtatBadge({ status }: { status: ConditionEtat }) {
  const cfg: Record<ConditionEtat, { color: string; bg: string; border: string; icon: string }> = {
    bon: { color: "#1FA305", bg: "#E8F5E3", border: "#1FA305", icon: "✓" },
    usure: { color: "#F5A623", bg: "#FEF3E2", border: "#F5A623", icon: "⚙" },
    endommage: { color: "#E0301E", bg: "#FCECEA", border: "#E0301E", icon: "✕" },
  };
  const c = cfg[status];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1"
      style={{ background: c.bg, color: c.color, border: `1.5px solid ${c.border}`, fontWeight: 700, fontSize: 12 }}
    >
      {status === "usure" ? <SettingsIcon size={13} /> : c.icon} {etatLabels[status]}
    </span>
  );
}

function CompBadge({ status }: { status: ConditionComposant }) {
  const cfg: Record<ConditionComposant, { color: string; bg: string; border: string; icon: string }> = {
    bon: { color: "#1FA305", bg: "#E8F5E3", border: "#1FA305", icon: "✓" },
    reviser: { color: "#F5A623", bg: "#FEF3E2", border: "#F5A623", icon: "⚙" },
    remplacer: { color: "#E0301E", bg: "#FCECEA", border: "#E0301E", icon: "✕" },
  };
  const c = cfg[status];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1"
      style={{ background: c.bg, color: c.color, border: `1.5px solid ${c.border}`, fontWeight: 700, fontSize: 12 }}
    >
      {status === "reviser" ? <SettingsIcon size={13} /> : c.icon} {composantStatusLabels[status]}
    </span>
  );
}

export function RecapitulatifScreen({
  data,
  onCalculate,
  onBack,
  onEditStep,
}: {
  data: DiagnosticData;
  onCalculate: () => void;
  onBack: () => void;
  onEditStep: (step: number) => void;
}) {
  const composantKeys = Object.keys(data.composants) as (keyof ComposantsState)[];
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Récapitulatif" onBack={onBack} />
      <div className="sticky top-0 z-20">
        <ProgressStepper current={5} total={5} label="Étape 5 sur 5 — Récapitulatif" />
      </div>

      <div className="flex-1 px-4 py-4 overflow-y-auto space-y-3">
        <p style={{ fontSize: 14, color: "#6B7280" }}>
          Vérifiez les informations avant de calculer l'estimation de reprise.
        </p>

        {/* Vélo info card */}
        <SectionCard
          title="Informations vélo"
          onEdit={() => onEditStep(1)}
        >
          <RecapRow label="Catégorie" value={data.categorie ? categorieLabels[data.categorie] : "—"} />
          <RecapRow label="Marque" value={data.marque || "—"} />
          {data.modele && <RecapRow label="Modèle" value={data.modele} />}
          <RecapRow label="Année d'achat" value={data.age ? anneeAchatLabel(data.age) : "—"} />
          <RecapRow label="Prix d'achat" value={data.prixAchat ? `${data.prixAchat} €` : "—"} emphasis />
        </SectionCard>

        {/* État général card */}
        <SectionCard
          title="État général du cadre"
          onEdit={() => onEditStep(2)}
        >
          <div className="flex items-center justify-between py-1">
            <span style={{ fontSize: 15, color: "#101010" }}>État cadre</span>
            {data.etatGeneral ? <EtatBadge status={data.etatGeneral} /> : <span style={{ color: "#6B7280" }}>—</span>}
          </div>
          {data.etatGeneral === "endommage" && (
            <div
              className="mt-2 rounded-xl p-3 flex items-start gap-2"
              style={{ background: "#FCECEA", border: "1.5px solid #E0301E" }}
            >
              <span style={{ color: "#E0301E", fontSize: 16 }}>⚠</span>
              <p style={{ fontSize: 13, color: "#E0301E", fontWeight: 600, lineHeight: 1.4 }}>
                Un cadre endommagé entraîne généralement un refus de reprise. L'estimation sera calculée mais la reprise peut être refusée.
              </p>
            </div>
          )}
        </SectionCard>

        {/* Composants card */}
        <SectionCard
          title="État des composants"
          onEdit={() => onEditStep(3)}
        >
          {composantKeys.map((key) => {
            const val = data.composants[key];
            return (
              <div key={key} className="flex items-center justify-between py-1.5 border-b border-[#F4F5F7] last:border-0">
                <span style={{ fontSize: 15, color: "#101010" }}>{composantLabels[key]}</span>
                {val ? <CompBadge status={val} /> : <span style={{ color: "#6B7280", fontSize: 14 }}>—</span>}
              </div>
            );
          })}
        </SectionCard>

        {/* Info repliable : on n'affiche que l'icône, la carte apparaît au clic */}
        {!showInfo && (
          <button
            onClick={() => setShowInfo(true)}
            aria-label="Comment l'estimation est calculée"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90"
            style={{ background: "#3643BA" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
        {showInfo && (
          <div
            className="rounded-2xl p-4 animate-pop"
            style={{ background: "#E8EBF8", border: "1.5px solid #C5CAE8" }}
          >
            <div className="flex items-start justify-between gap-2" style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#3643BA" }}>Comment l'estimation est calculée</span>
              <button onClick={() => setShowInfo(false)} aria-label="Fermer" className="flex-shrink-0 hover:opacity-70 transition-opacity" style={{ color: "#6B7280" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M6 18L18 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
              </button>
            </div>
            <p style={{ fontSize: 13, color: "#101010", lineHeight: 1.5 }}>
              Prix de référence marché × facteur d'âge − coûts de remise en état estimés = prix de reprise proposé.
            </p>
          </div>
        )}

        <div className="h-4" />
      </div>

      <div className="px-4 pb-8 pt-4 border-t border-[#E0E0E0] bg-[#F4F5F7]">
        <PrimaryButton onClick={onCalculate}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M9 7H6a2 2 0 00-2 2v9a2 2 0 002 2h9a2 2 0 002-2v-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M9 15l3-3 9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Calculer l'estimation
        </PrimaryButton>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: "1.5px solid #E0E0E0", background: "white" }}>
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b border-[#E0E0E0]"
        style={{ background: "#F4F5F7" }}
      >
        <span style={{ fontWeight: 700, fontSize: 14, color: "#101010" }}>{title}</span>
        <button
          onClick={onEdit}
          className="flex items-center gap-1 transition-colors hover:text-[#3643BA]"
          style={{ fontSize: 13, fontWeight: 600, color: "#0082C3" }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Modifier
        </button>
      </div>
      <div className="px-4 py-3 divide-y divide-[#F4F5F7]">{children}</div>
    </div>
  );
}

function RecapRow({ label, value, emphasis = false }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span style={{ fontSize: 15, color: "#6B7280" }}>{label}</span>
      <span style={{ fontSize: 15, fontWeight: emphasis ? 700 : 500, color: emphasis ? "#3643BA" : "#101010" }}>
        {value}
      </span>
    </div>
  );
}
