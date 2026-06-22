import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Screen =
  | "dashboard"
  | "produit"
  | "categorie"
  | "infos"
  | "facture"
  | "diag-etat"
  | "diag-composants"
  | "recap"
  | "resultat-accepte"
  | "resultat-refus"
  | "communication";

export type Categorie = "ville" | "vtt" | "enfant" | "route" | "electrique" | "gravel";
export type ConditionEtat = "bon" | "usure" | "endommage";
export type ConditionComposant = "bon" | "reviser" | "remplacer";

export interface ComposantsState {
  freins: ConditionComposant | null;
  transmission: ConditionComposant | null;
  roues: ConditionComposant | null;
  direction: ConditionComposant | null;
  etatVisuel: ConditionComposant | null;
}

export interface DiagnosticData {
  vendeur: string;
  categorie: Categorie | null;
  marque: string;
  modele: string;
  age: string;
  prixAchat: string;
  etatGeneral: ConditionEtat | null;
  composants: ComposantsState;
  factureUrl: string;
  photos: string[];
  photoUrl: string;
  clientEmail: string;
}

export const defaultDiagnostic: DiagnosticData = {
  vendeur: "",
  categorie: null,
  marque: "",
  modele: "",
  age: "",
  prixAchat: "",
  etatGeneral: null,
  composants: {
    freins: null,
    transmission: null,
    roues: null,
    direction: null,
    etatVisuel: null,
  },
  factureUrl: "",
  photos: [],
  photoUrl: "",
  clientEmail: "",
};

// ─── Année d'achat → âge / décote ───────────────────────────────────────────

/** Décote selon l'année d'achat (déduit l'âge depuis l'année courante). */
export function ageFactorFromYear(year: string): number {
  const y = parseInt(year, 10);
  if (isNaN(y)) return 0.44;
  const years = Math.max(0, new Date().getFullYear() - y);
  if (years < 1) return 0.72;
  if (years <= 3) return 0.58;
  if (years <= 5) return 0.44;
  if (years <= 10) return 0.32;
  return 0.18;
}

/** Libellé lisible de l'année d'achat (ex: "2021 (3 ans)"). */
export function anneeAchatLabel(year: string): string {
  const y = parseInt(year, 10);
  if (isNaN(y)) return year || "—";
  const years = Math.max(0, new Date().getFullYear() - y);
  return `${y} · ${years} an${years > 1 ? "s" : ""}`;
}

// ─── Score calculation ─────────────────────────────────────────────────────────

/** Vélo acheté il y a plus de 5 ans → reprise impossible. */
export function isVeloTropAncien(year: string): boolean {
  const y = parseInt(year, 10);
  if (isNaN(y)) return false;
  return new Date().getFullYear() - y > 5;
}

// Barème des coûts de remise en état (source unique : score + détail du calcul).
export const COUT_ETAT: Record<ConditionEtat, number> = { bon: 0, usure: 15, endommage: 45 };
export const COUT_COMPOSANT: Record<ConditionComposant, number> = { bon: 0, reviser: 10, remplacer: 25 };

export function calculateScore(data: DiagnosticData): {
  score: number;
  prixRef: number;
  coutRemise: number;
  prixFinal: number;
  ageFactor: number;
  accepted: boolean;
  pending: boolean;
  blocked: boolean;
  tooOld: boolean;
  hasFacture: boolean;
  reasons: string[];
} {
  const prix = parseFloat(data.prixAchat) || 300;
  // data.age contient l'année d'achat (ex: "2021") → on en déduit l'âge puis la décote
  const ageFactor = ageFactorFromYear(data.age);
  const tooOld = isVeloTropAncien(data.age);
  const prixRef = Math.round(prix * ageFactor);

  let coutRemise = COUT_ETAT[data.etatGeneral ?? "usure"];
  const composants = data.composants;
  const compNames = Object.keys(composants) as (keyof ComposantsState)[];
  for (const k of compNames) {
    const v = composants[k];
    if (v) coutRemise += COUT_COMPOSANT[v];
  }

  const prixFinal = Math.max(0, prixRef - coutRemise);

  // Composants à remplacer (libellés lisibles)
  const compLabel: Record<keyof ComposantsState, string> = {
    freins: "Freins", transmission: "Transmission", roues: "Roues", direction: "Direction", etatVisuel: "État visuel",
  };
  const aRemplacer = compNames.filter((k) => composants[k] === "remplacer");

  const reasons: string[] = [];
  if (tooOld) reasons.push("Vélo acheté il y a plus de 5 ans");
  if (data.etatGeneral === "endommage") reasons.push("Cadre endommagé");
  for (const k of aRemplacer) reasons.push(`${compLabel[k]} à remplacer`);

  const score = Math.max(0, Math.min(100, Math.round(100 - (coutRemise / Math.max(prixRef, 1)) * 100)));
  // Refus UNIQUEMENT si cadre endommagé OU vélo de plus de 5 ans.
  const blocked = data.etatGeneral === "endommage" || tooOld;
  const hasFacture = !!data.factureUrl;
  // Reprise validée seulement avec la facture. Sans facture : dossier "en attente de facture".
  const accepted = !blocked && hasFacture;
  const pending = !blocked && !hasFacture;

  return { score, prixRef, coutRemise, prixFinal, ageFactor, accepted, pending, blocked, tooOld, hasFacture, reasons };
}

// ─── UI Primitives ─────────────────────────────────────────────────────────────

export function PrimaryButton({
  children,
  onClick,
  disabled = false,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center justify-center gap-2 bg-[#3643BA] text-white rounded-xl py-4 px-6 transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2d38a0] ${className}`}
      style={{ minHeight: 56, fontWeight: 700, fontSize: 17, letterSpacing: "-0.01em" }}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-center gap-2 bg-white border-2 border-[#3643BA] text-[#3643BA] rounded-xl py-4 px-6 transition-all active:scale-[0.97] hover:bg-[#f0f1fb] ${className}`}
      style={{ minHeight: 56, fontWeight: 600, fontSize: 17 }}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-[#0082C3] underline-offset-2 hover:underline transition-colors ${className}`}
      style={{ fontWeight: 500, fontSize: 15 }}
    >
      {children}
    </button>
  );
}

// ─── Progress stepper ─────────────────────────────────────────────────────────

export function ProgressStepper({ current, total, label }: { current: number; total: number; label?: string }) {
  return (
    <div className="px-4 py-3 bg-white border-b border-[#E0E0E0]">
      <div className="flex items-center justify-between mb-2">
        <span style={{ fontSize: 13, fontWeight: 600, color: "#6B7280" }}>
          {label ?? `Étape ${current} sur ${total}`}
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#3643BA" }}>
          {Math.round((current / total) * 100)}%
        </span>
      </div>
      <div className="w-full h-2 bg-[#E0E0E0] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${(current / total) * 100}%`, background: "linear-gradient(90deg, #3643BA, #0082C3)" }}
        />
      </div>
    </div>
  );
}

// ─── Header ──────────────────────────────────────────────────────────────────

export function Header({
  title,
  onBack,
  showBack = true,
}: {
  title: string;
  onBack?: () => void;
  showBack?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-4 bg-[#3643BA]">
      {showBack && (
        <button onClick={onBack} className="text-white/80 hover:text-white transition-colors p-1 -ml-1" aria-label="Retour">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      <h1 style={{ color: "white", fontWeight: 700, fontSize: 18, letterSpacing: "-0.02em" }} className="flex-1">
        {title}
      </h1>
      <div className="flex items-center justify-center">
        <DecathlonLogo size={38} white />
      </div>
    </div>
  );
}

// ─── Decathlon Logo ───────────────────────────────────────────────────────────

export function DecathlonLogo({ size = 32 }: { size?: number; white?: boolean }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        background: "#FFFFFF",
        borderRadius: Math.round(size * 0.22),
        padding: Math.round(size * 0.14),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        flexShrink: 0,
        boxShadow: "0 1px 4px rgba(13,13,26,0.12)",
      }}
    >
      <img
        src="/decathlon-logo.png"
        alt="Decathlon"
        style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
      />
    </div>
  );
}

// ─── Settings icon (état « à réviser » / « usure visible ») ───────────────────

export function SettingsIcon({ size = 16, white = false }: { size?: number; white?: boolean }) {
  return (
    <img
      src="/settings.svg"
      alt=""
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        display: "inline-block",
        verticalAlign: "-0.18em",
        filter: white ? "brightness(0) invert(1)" : undefined,
      }}
    />
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

type StatusType = "bon" | "reviser" | "remplacer" | "accepte" | "conditionnel" | "refuse";

const statusConfig: Record<StatusType, { bg: string; text: string; border: string; label: string; icon: string }> = {
  bon: { bg: "#E8F5E3", text: "#1FA305", border: "#1FA305", label: "Bon état", icon: "✓" },
  reviser: { bg: "#FEF3E2", text: "#F5A623", border: "#F5A623", label: "À réviser", icon: "⚙" },
  remplacer: { bg: "#FCECEA", text: "#E0301E", border: "#E0301E", label: "À remplacer", icon: "✕" },
  accepte: { bg: "#E8F5E3", text: "#1FA305", border: "#1FA305", label: "Reprise acceptée", icon: "✓" },
  conditionnel: { bg: "#FEF3E2", text: "#F5A623", border: "#F5A623", label: "Reprise conditionnelle", icon: "⚙" },
  refuse: { bg: "#FCECEA", text: "#E0301E", border: "#E0301E", label: "Reprise refusée", icon: "✕" },
};

export function StatusBadge({ status, large = false }: { status: StatusType; large?: boolean }) {
  const cfg = statusConfig[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1"
      style={{
        background: cfg.bg,
        color: cfg.text,
        border: `1.5px solid ${cfg.border}`,
        fontWeight: 700,
        fontSize: large ? 16 : 13,
        padding: large ? "8px 16px" : undefined,
      }}
    >
      {status === "reviser" || status === "conditionnel" ? <SettingsIcon size={large ? 18 : 14} /> : <span>{cfg.icon}</span>}
      {cfg.label}
    </span>
  );
}

// ─── 3-state component selector ───────────────────────────────────────────────

export function ThreeStateSelector({
  value,
  onChange,
  labels,
  reviserIcon,
}: {
  value: ConditionComposant | null;
  onChange: (v: ConditionComposant) => void;
  /** Libellés personnalisés (ex: Propre / Traces résiduelles / Sale). */
  labels?: { bon: string; reviser: string; remplacer: string };
  /** Icône SVG (blanche) remplaçant l'engrenage de l'état intermédiaire. */
  reviserIcon?: string;
}) {
  const L = labels ?? { bon: "Bon", reviser: "Réviser", remplacer: "Remplacer" };
  const options: { val: ConditionComposant; label: string; icon: string; active: string; inactive: string; textActive: string }[] = [
    { val: "bon", label: L.bon, icon: "✓", active: "#1FA305", inactive: "#E0E0E0", textActive: "white" },
    { val: "reviser", label: L.reviser, icon: "⚙", active: "#F5A623", inactive: "#E0E0E0", textActive: "white" },
    { val: "remplacer", label: L.remplacer, icon: "✕", active: "#E0301E", inactive: "#E0E0E0", textActive: "white" },
  ];

  return (
    <div className="flex gap-2">
      {options.map((opt) => {
        const isActive = value === opt.val;
        return (
          <button
            key={opt.val}
            onClick={() => onChange(opt.val)}
            className="flex-1 flex flex-col items-center gap-1 rounded-xl py-2.5 transition-all active:scale-95"
            style={{
              background: isActive ? opt.active : "#F4F5F7",
              border: `2px solid ${isActive ? opt.active : "#E0E0E0"}`,
              color: isActive ? opt.textActive : "#6B7280",
              minHeight: 56,
            }}
          >
            {opt.val === "reviser" ? (
              reviserIcon ? (
                <img
                  src={reviserIcon}
                  alt=""
                  style={{
                    width: 18,
                    height: 18,
                    objectFit: "contain",
                    filter: isActive ? "brightness(0) invert(1)" : "brightness(0) invert(0.45)",
                  }}
                />
              ) : (
                <SettingsIcon size={18} white={isActive} />
              )
            ) : (
              <span style={{ fontWeight: 700, fontSize: 16 }}>{opt.icon}</span>
            )}
            <span style={{ fontWeight: 600, fontSize: 11 }}>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Info Tooltip ─────────────────────────────────────────────────────────────

export function InfoTooltip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="w-6 h-6 rounded-full flex items-center justify-center border-2 border-[#0082C3] text-[#0082C3] transition-all hover:bg-[#E8F0FE]"
        style={{ fontWeight: 700, fontSize: 12, flexShrink: 0 }}
        aria-label="Information"
      >
        i
      </button>
      {open && (
        <div
          className="absolute top-8 right-0 z-50 rounded-xl p-3 shadow-lg animate-dropdown"
          style={{
            background: "#1C2033",
            color: "white",
            fontSize: 13,
            width: "min(240px, calc(100vw - 48px))",
            fontWeight: 400,
            lineHeight: 1.5,
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
}

// ─── Score gauge ──────────────────────────────────────────────────────────────

export function ScoreGauge({ score }: { score: number }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dash = (score / 100) * circumference;
  const color = score >= 70 ? "#1FA305" : score >= 40 ? "#F5A623" : "#E0301E";

  return (
    <div className="flex flex-col items-center">
      <svg width="128" height="128" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={radius} fill="none" stroke="#E0E0E0" strokeWidth="12" />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeDashoffset={circumference / 4}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
        <text x="64" y="60" textAnchor="middle" fill="#101010" style={{ fontWeight: 800, fontSize: 28, fontFamily: "Inter" }}>
          {score}
        </text>
        <text x="64" y="78" textAnchor="middle" fill="#6B7280" style={{ fontWeight: 500, fontSize: 12, fontFamily: "Inter" }}>
          / 100
        </text>
      </svg>
      <span style={{ fontWeight: 600, fontSize: 14, color: "#6B7280", marginTop: -4 }}>Score état</span>
    </div>
  );
}

// ─── Category label helpers ───────────────────────────────────────────────────

export const categorieLabels: Record<Categorie, string> = {
  ville: "Vélo de ville",
  vtt: "VTT",
  enfant: "Vélo enfant",
  route: "Vélo de route",
  electrique: "Vélo électrique",
  gravel: "Vélo gravel",
};

export const ageLabels: Record<string, string> = {
  "moins-1": "Moins d'1 an",
  "1-3": "1 à 3 ans",
  "3-5": "3 à 5 ans",
  "5-10": "5 à 10 ans",
  "plus-10": "Plus de 10 ans",
};

export const etatLabels: Record<ConditionEtat, string> = {
  bon: "Bon état général",
  usure: "Usure visible",
  endommage: "Endommagé",
};

export const composantLabels: Record<keyof ComposantsState, string> = {
  freins: "Freins",
  transmission: "Transmission / Chaîne",
  roues: "Roues",
  direction: "Direction",
  etatVisuel: "État visuel",
};

export const composantStatusLabels: Record<ConditionComposant, string> = {
  bon: "Bon état",
  reviser: "À réviser",
  remplacer: "À remplacer",
};

// ─── Détail des coûts de remise en état ───────────────────────────────────────

export interface CoutRemiseItem {
  /** Élément concerné (ex: « Freins », « Cadre général »). */
  label: string;
  /** État évalué (ex: « À réviser »). */
  etat: string;
  /** Coût de remise en état en euros. */
  cost: number;
}

/**
 * Détaille le coût total de remise en état, ligne par ligne (cadre + chaque
 * composant ayant un coût). Utilisé pour le détail du calcul (écran + PDF).
 */
export function getCoutRemiseItems(data: DiagnosticData): CoutRemiseItem[] {
  const items: CoutRemiseItem[] = [];

  const etat = data.etatGeneral ?? "usure";
  if (COUT_ETAT[etat] > 0) {
    items.push({ label: "Cadre général", etat: etatLabels[etat], cost: COUT_ETAT[etat] });
  }

  (Object.keys(data.composants) as (keyof ComposantsState)[]).forEach((k) => {
    const v = data.composants[k];
    if (v && COUT_COMPOSANT[v] > 0) {
      items.push({ label: composantLabels[k], etat: composantStatusLabels[v], cost: COUT_COMPOSANT[v] });
    }
  });

  return items;
}

// ─── Price breakdown card ─────────────────────────────────────────────────────

export function PriceBreakdown({
  prixAchat,
  ageFactor,
  prixRef,
  coutRemise,
  prixFinal,
  remiseItems,
}: {
  prixAchat?: number;
  ageFactor?: number;
  prixRef: number;
  coutRemise: number;
  prixFinal: number;
  /** Détail ligne par ligne des coûts de remise en état (cadre + composants). */
  remiseItems?: CoutRemiseItem[];
}) {
  const decote = ageFactor != null ? Math.round((1 - ageFactor) * 100) : null;
  return (
    <div className="rounded-2xl overflow-hidden border border-[#E0E0E0] bg-white">
      <div className="px-4 py-3 bg-[#F4F5F7] border-b border-[#E0E0E0]">
        <span style={{ fontWeight: 700, fontSize: 14, color: "#101010" }}>Détail du calcul</span>
      </div>
      <div className="p-4 space-y-3">
        {prixAchat != null && (
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 15, color: "#101010" }}>Prix d'achat estimé</span>
            <span style={{ fontWeight: 700, fontSize: 15, color: "#101010" }}>{prixAchat} €</span>
          </div>
        )}
        {decote != null && (
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 15, color: "#6B7280" }}>Décote selon l'âge</span>
            <span style={{ fontWeight: 700, fontSize: 15, color: "#6B7280" }}>−{decote} %</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 15, color: "#101010" }}>Valeur de référence</span>
          <span style={{ fontWeight: 700, fontSize: 15, color: "#101010" }}>{prixRef} €</span>
        </div>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 15, color: "#E0301E" }}>− Coûts de remise en état</span>
          <span style={{ fontWeight: 700, fontSize: 15, color: "#E0301E" }}>−{coutRemise} €</span>
        </div>
        {remiseItems && remiseItems.length > 0 && (
          <div className="space-y-1.5 pl-3" style={{ borderLeft: "2px solid #F4D5D1" }}>
            {remiseItems.map((it, i) => (
              <div key={i} className="flex items-center justify-between">
                <span style={{ fontSize: 13, color: "#6B7280" }}>
                  {it.label} <span style={{ color: "#9CA3AF" }}>· {it.etat}</span>
                </span>
                <span style={{ fontWeight: 600, fontSize: 13, color: "#E0301E" }}>−{it.cost} €</span>
              </div>
            ))}
          </div>
        )}
        <div className="h-px bg-[#E0E0E0]" />
        <div className="flex items-center justify-between">
          <span style={{ fontWeight: 700, fontSize: 17, color: "#101010" }}>Prix proposé</span>
          <span style={{ fontWeight: 800, fontSize: 22, color: "#3643BA" }}>{prixFinal} €</span>
        </div>
      </div>
    </div>
  );
}
