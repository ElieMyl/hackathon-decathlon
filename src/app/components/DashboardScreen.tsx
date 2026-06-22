import { useEffect, useState } from "react";
import { DecathlonLogo, PrimaryButton, DiagnosticData, categorieLabels } from "./shared";
import { DiagnosticRow, fetchRecentDiagnostics, rowToDiagnosticData } from "../../lib/diagnostics";

function timeAgo(iso: string): string {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  return `il y a ${Math.round(h / 24)} j`;
}

const decisionLabel: Record<string, string> = {
  accepte: "Reprise acceptée",
  en_attente_facture: "En attente de facture",
  refuse: "Reprise refusée",
};

export function DashboardScreen({
  onNew,
  onOpen,
}: {
  onNew: () => void;
  onOpen: (data: DiagnosticData) => void;
}) {
  const [rows, setRows] = useState<DiagnosticRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchRecentDiagnostics(12).then((r) => {
      setRows(r);
      setLoading(false);
    });
  }, []);

  const today = new Date().toDateString();
  const todayCount = rows.filter((r) => new Date(r.created_at).toDateString() === today).length;
  const acceptedCount = rows.filter((r) => r.decision === "accepte").length;
  const greetName = rows.find((r) => r.vendeur && r.vendeur.trim())?.vendeur?.trim();

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      {/* En-tête bleu */}
      <div className="px-6 pt-10 pb-7" style={{ background: "#3643BA" }}>
        <div className="flex items-center gap-3 mb-5">
          <DecathlonLogo size={36} white />
          <span style={{ color: "white", fontWeight: 700, fontSize: 13, letterSpacing: "0.08em" }}>
            DECATHLON SECONDE VIE
          </span>
        </div>
        <div style={{ color: "white", fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em" }}>
          Bonjour {greetName || ""} 👋
        </div>
        <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 15, marginTop: 4 }}>
          Outil de diagnostic de reprise · atelier
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          <StatCard label="Aujourd'hui" value={todayCount} unit="diagnostics" />
          <StatCard label="Acceptées" value={acceptedCount} unit="reprises" />
        </div>
      </div>

      {/* Liste */}
      <div className="flex-1 px-4 pt-6 pb-4">
        <div style={{ fontWeight: 700, fontSize: 18, color: "#101010", marginBottom: 14 }}>
          Diagnostics enregistrés
        </div>

        {loading ? (
          <div style={{ fontSize: 14, color: "#6B7280", padding: "20px 4px" }}>Chargement…</div>
        ) : rows.length === 0 ? (
          <div
            className="rounded-2xl p-6 text-center"
            style={{ background: "white", border: "1.5px dashed #C5CAE8", color: "#6B7280", fontSize: 14 }}
          >
            Aucun diagnostic enregistré pour l'instant.
            <br />
            Lancez votre premier diagnostic ci-dessous.
          </div>
        ) : (
          <div className="space-y-3">
            {(showAll ? rows : rows.slice(0, 3)).map((row) => {
              const title =
                [row.marque, row.modele].filter(Boolean).join(" ") ||
                (row.categorie ?? "Diagnostic vélo");
              const sub = `${row.decision ? decisionLabel[row.decision] ?? "" : ""} · ${timeAgo(row.created_at)}`;
              return (
                <button
                  key={row.id}
                  onClick={() => onOpen(rowToDiagnosticData(row))}
                  className="w-full flex items-center gap-3 rounded-2xl p-3 text-left transition-all active:scale-[0.99] hover:shadow-md"
                  style={{ background: "white", border: "1.5px solid #E0E0E0" }}
                >
                  <div
                    className="rounded-xl flex-shrink-0 overflow-hidden flex items-center justify-center"
                    style={{ width: 52, height: 52, background: "#E8EBF8" }}
                  >
                    {row.photo_url ? (
                      <img src={row.photo_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                        <circle cx="6.5" cy="16" r="3.5" stroke="#3643BA" strokeWidth="1.6" />
                        <circle cx="17.5" cy="16" r="3.5" stroke="#3643BA" strokeWidth="1.6" />
                        <path d="M6.5 16 L11 8 H15 L17.5 16 M11 8 L9 16" stroke="#3643BA" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div style={{ fontWeight: 700, fontSize: 16, color: "#101010" }} className="truncate">
                      {title}
                    </div>
                    <div style={{ fontSize: 13, color: "#6B7280" }} className="truncate">
                      {sub}
                    </div>
                  </div>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ color: "#9CA3AF", flexShrink: 0 }}>
                    <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              );
            })}

            {rows.length > 3 && (
              <button
                onClick={() => setShowAll((v) => !v)}
                className="w-full flex items-center justify-center gap-1.5 py-2 transition-colors hover:text-[#3643BA]"
                style={{ fontWeight: 600, fontSize: 14, color: "#0082C3" }}
              >
                {showAll ? "Voir moins" : `Voir plus (${rows.length - 3})`}
                <svg
                  width="16" height="16" viewBox="0 0 24 24" fill="none"
                  style={{ transform: showAll ? "rotate(180deg)" : "none", transition: "transform .2s" }}
                >
                  <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="px-4 pb-8 pt-4">
        <PrimaryButton onClick={onNew}>Nouveau diagnostic</PrimaryButton>
      </div>
    </div>
  );
}

function StatCard({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="rounded-2xl px-4 py-3" style={{ background: "rgba(255,255,255,0.12)" }}>
      <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, marginBottom: 4 }}>{label}</div>
      <div className="flex items-baseline gap-1.5">
        <span style={{ color: "white", fontWeight: 800, fontSize: 26, lineHeight: 1 }}>{value}</span>
        <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>{unit}</span>
      </div>
    </div>
  );
}
