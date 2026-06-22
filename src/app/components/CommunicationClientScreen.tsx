import { useState } from "react";
import { Header, PrimaryButton, SecondaryButton, ScoreGauge, PriceBreakdown, DiagnosticData, calculateScore, getCoutRemiseItems, DecathlonLogo, categorieLabels, anneeAchatLabel, composantLabels, composantStatusLabels, ComposantsState } from "./shared";
import { setClientEmail } from "../../lib/diagnostics";

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const NEXT_STEPS = [
  { icon: "🔧", title: "Faire réparer le vélo", desc: "Nos ateliers peuvent le réparer à tarif accessible." },
  { icon: "♻️", title: "Déposer pour recyclage", desc: "Recyclage gratuit dans nos points de collecte." },
  { icon: "🤝", title: "Faire un don", desc: "Des associations partenaires peuvent le récupérer." },
];

export function CommunicationClientScreen({
  data,
  onUpdate,
  diagnosticId,
  onClose,
  onRestart,
}: {
  data: DiagnosticData;
  onUpdate: (d: Partial<DiagnosticData>) => void;
  diagnosticId: string | null;
  onClose: () => void;
  onRestart: () => void;
}) {
  const [emailSent, setEmailSent] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showTrust, setShowTrust] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrError, setQrError] = useState(false);
  const { score, prixRef, coutRemise, prixFinal, ageFactor, accepted, pending, tooOld } = calculateScore(data);
  const showOffer = accepted || pending; // offre affichée si acceptée OU en attente de facture

  const composantKeys = Object.keys(data.composants) as (keyof ComposantsState)[];
  const emailOk = isValidEmail(data.clientEmail);

  const handleEmail = () => {
    if (!emailOk) return;
    setClientEmail(diagnosticId, data.clientEmail);
    setEmailSent(true);
    setTimeout(() => setEmailSent(false), 3000);
  };

  const handleShowQR = async () => {
    const next = !showQR;
    setShowQR(next);
    if (!next || qrDataUrl || qrLoading) return;
    setQrLoading(true);
    setQrError(false);
    try {
      const { getDiagnosticPdfBlob } = await import("../../lib/pdf");
      const { uploadDiagnosticPdf } = await import("../../lib/storage");
      const blob = await getDiagnosticPdfBlob(data);
      const url = await uploadDiagnosticPdf(blob, `diagnostic-${Date.now()}.pdf`);
      if (!url) {
        setQrError(true);
      } else {
        const QRCode = (await import("qrcode")).default;
        const dataUrl = await QRCode.toDataURL(url, { width: 320, margin: 1, color: { dark: "#101010", light: "#FFFFFF" } });
        setQrDataUrl(dataUrl);
      }
    } catch {
      setQrError(true);
    } finally {
      setQrLoading(false);
    }
  };

  // Carte « État de votre vélo » (commune aux deux cas)
  const conditionSummary = (
    <div className="rounded-2xl overflow-hidden" style={{ border: "1.5px solid #E0E0E0", background: "white" }}>
      <div className="px-4 py-2.5 border-b border-[#E0E0E0]" style={{ background: "#F4F5F7" }}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>État de votre vélo</span>
      </div>
      <div className="p-4 space-y-2">
        {data.etatGeneral && (
          <div className="flex justify-between items-center py-1.5 border-b border-[#F4F5F7]">
            <span style={{ fontSize: 14, color: "#6B7280" }}>Cadre général</span>
            <ConditionPill etat={data.etatGeneral} />
          </div>
        )}
        {composantKeys.map((k) => {
          const val = data.composants[k];
          if (!val) return null;
          const color = val === "bon" ? "#1FA305" : val === "reviser" ? "#F5A623" : "#E0301E";
          const bg = val === "bon" ? "#E8F5E3" : val === "reviser" ? "#FEF3E2" : "#FCECEA";
          return (
            <div key={k} className="flex justify-between items-center py-1.5 border-b border-[#F4F5F7] last:border-0">
              <span style={{ fontSize: 14, color: "#6B7280" }}>{composantLabels[k]}</span>
              <span className="rounded-full px-2.5 py-0.5" style={{ background: bg, color, fontWeight: 700, fontSize: 12 }}>
                {composantStatusLabels[val]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F4F5F7]">
      <Header title="Résumé client" onBack={onClose} />

      <div className="flex-1 px-4 py-4 overflow-y-auto space-y-4">
        {showOffer ? (
          <>
            {/* Hero offre */}
            <div className="rounded-2xl p-5 text-center" style={{ background: "linear-gradient(135deg, #3643BA 0%, #0082C3 100%)" }}>
              <div className="flex items-center justify-center gap-2 mb-3">
                <DecathlonLogo size={48} white />
                <div>
                  <div style={{ color: "white", fontWeight: 800, fontSize: 18, lineHeight: 1 }}>Decathlon</div>
                  <div style={{ color: "#FFCD4D", fontWeight: 700, fontSize: 11, letterSpacing: "0.08em" }}>SECONDE VIE</div>
                </div>
              </div>
              <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, marginBottom: 8 }}>Offre de reprise pour votre vélo</div>
              <div style={{ color: "white", fontWeight: 800, fontSize: 48, letterSpacing: "-0.04em", lineHeight: 1 }}>{prixFinal} €</div>
              <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, marginTop: 4 }}>bon d'achat Decathlon</div>
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 mt-4" style={{ background: accepted ? "#1FA305" : "#F5A623", color: "white" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{accepted ? "Reprise acceptée" : "En attente de facture"}</span>
              </div>
            </div>

            {pending && (
              <div className="rounded-2xl p-4 flex items-start gap-3" style={{ background: "#FEF3E2", border: "1.5px solid #F5A623" }}>
                <span style={{ fontSize: 18, flexShrink: 0 }}>📄</span>
                <p style={{ fontSize: 13, color: "#101010", lineHeight: 1.5 }}>
                  Dossier <strong>enregistré en attente de facture</strong>. La reprise sera validée dès réception de la facture d'achat.
                </p>
              </div>
            )}

            {/* Score + vélo */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl p-4 flex flex-col items-center" style={{ background: "white", border: "1.5px solid #E0E0E0" }}>
                <ScoreGauge score={score} />
              </div>
              <div className="rounded-2xl p-4 flex flex-col justify-center gap-2" style={{ background: "white", border: "1.5px solid #E0E0E0" }}>
                <div style={{ fontWeight: 700, fontSize: 12, color: "#6B7280" }}>VOTRE VÉLO</div>
                <div style={{ fontWeight: 700, fontSize: 16, color: "#101010" }}>{data.categorie ? categorieLabels[data.categorie] : "—"}</div>
                <div style={{ fontSize: 13, color: "#6B7280" }}>{data.marque}</div>
                {data.age && (
                  <div className="inline-block rounded-full px-2.5 py-1 mt-1" style={{ background: "#E8EBF8", fontSize: 12, fontWeight: 600, color: "#3643BA" }}>
                    {anneeAchatLabel(data.age)}
                  </div>
                )}
              </div>
            </div>

            <PriceBreakdown prixAchat={parseFloat(data.prixAchat) || undefined} ageFactor={ageFactor} prixRef={prixRef} coutRemise={coutRemise} prixFinal={prixFinal} remiseItems={getCoutRemiseItems(data)} />

            {conditionSummary}

            {/* Message de confiance repliable */}
            {!showTrust && (
              <button
                onClick={() => setShowTrust(true)}
                aria-label="Transparent & équitable"
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90"
                style={{ background: "#3643BA" }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            )}
            {showTrust && (
              <div className="rounded-2xl p-4 animate-pop" style={{ background: "#E8EBF8", border: "1.5px solid #C5CAE8" }}>
                <div className="flex items-start justify-between gap-2" style={{ marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: "#3643BA" }}>🔒 Transparent & équitable</span>
                  <button onClick={() => setShowTrust(false)} aria-label="Fermer" className="flex-shrink-0 hover:opacity-70 transition-opacity" style={{ color: "#6B7280" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M6 18L18 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
                  </button>
                </div>
                <p style={{ fontSize: 13, color: "#101010", lineHeight: 1.6 }}>
                  Ce prix est calculé selon une méthode objective : valeur marché du vélo selon son âge, moins les coûts réels de remise en état. Aucune marge cachée — vous voyez le détail complet.
                </p>
              </div>
            )}

            {/* QR code */}
            {showQR && (
              <div className="rounded-2xl p-6 flex flex-col items-center gap-3" style={{ background: "white", border: "1.5px solid #E0E0E0" }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#101010" }}>Scannez pour télécharger le compte rendu</div>
                {qrLoading ? (
                  <div className="flex flex-col items-center gap-2" style={{ width: 180, height: 180, justifyContent: "center" }}>
                    <div className="rounded-full animate-spin" style={{ width: 32, height: 32, border: "3px solid #E0E0E0", borderTopColor: "#3643BA" }} />
                    <span style={{ fontSize: 12, color: "#6B7280" }}>Génération du PDF…</span>
                  </div>
                ) : qrError ? (
                  <div style={{ fontSize: 13, color: "#E0301E", textAlign: "center", maxWidth: 220 }}>
                    Impossible de générer le QR code. Vérifiez la connexion Supabase (bucket <code>diagnostic-pdfs</code>).
                  </div>
                ) : qrDataUrl ? (
                  <img src={qrDataUrl} alt="QR code du diagnostic" style={{ width: 180, height: 180 }} />
                ) : null}
                <div style={{ fontSize: 12, color: "#6B7280", textAlign: "center" }}>
                  Le client scanne et récupère le PDF de son diagnostic sur son téléphone.
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Hero refus */}
            <div className="rounded-2xl p-5 flex flex-col items-center gap-3 text-center" style={{ background: "#FCECEA", border: "2px solid #E0301E" }}>
              <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "#E0301E" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 22, color: "#E0301E", letterSpacing: "-0.02em" }}>Reprise non possible</div>
                <div style={{ fontSize: 14, color: "#101010", marginTop: 4, opacity: 0.8 }}>
                  Ce vélo ne peut pas être intégré au programme Seconde Vie dans son état actuel.
                </div>
              </div>
            </div>

            {/* Raisons */}
            <div className="rounded-2xl overflow-hidden" style={{ border: "1.5px solid #E0E0E0", background: "white" }}>
              <div className="px-4 py-2.5 border-b border-[#E0E0E0]" style={{ background: "#F4F5F7" }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: "#101010" }}>Raisons du refus</span>
              </div>
              <div className="p-4 space-y-3">
                {tooOld && (
                  <ReasonItem title="Vélo trop ancien" description="Acheté il y a plus de 5 ans : non éligible au programme Seconde Vie." />
                )}
                {data.etatGeneral === "endommage" && (
                  <ReasonItem title="Cadre endommagé" description="Déformations, fissures ou corrosion : la sécurité ne peut être garantie." />
                )}
              </div>
            </div>

            {conditionSummary}

            {/* Que faire */}
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#101010", marginBottom: 12 }}>Que faire avec ce vélo ?</div>
              <div className="space-y-3">
                {NEXT_STEPS.map((s) => (
                  <div key={s.title} className="rounded-2xl p-4 flex gap-3" style={{ background: "white", border: "1.5px solid #E0E0E0" }}>
                    <span style={{ fontSize: 22, flexShrink: 0 }}>{s.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15, color: "#101010" }}>{s.title}</div>
                      <div style={{ fontSize: 13, color: "#6B7280", lineHeight: 1.4 }}>{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="h-4" />
      </div>

      {/* Actions */}
      <div className="px-4 pb-8 pt-4 border-t border-[#E0E0E0] bg-[#F4F5F7] space-y-3">
        {showOffer && (
          <>
            <div>
              <label style={{ fontWeight: 700, fontSize: 14, color: "#101010", display: "block", marginBottom: 6 }}>E-mail du client</label>
              <input
                type="email"
                value={data.clientEmail}
                onChange={(e) => onUpdate({ clientEmail: e.target.value })}
                placeholder="client@email.com"
                className="w-full rounded-xl px-4 py-3.5 outline-none transition-all"
                style={{
                  background: "white",
                  border: `2px solid ${data.clientEmail ? (emailOk ? "#1FA305" : "#E0301E") : "#E0E0E0"}`,
                  fontSize: 16,
                  color: "#101010",
                  minHeight: 52,
                }}
              />
              {data.clientEmail !== "" && !emailOk && (
                <span style={{ fontSize: 12, color: "#E0301E", fontWeight: 600 }}>Adresse e-mail invalide</span>
              )}
            </div>
            <PrimaryButton onClick={handleEmail} disabled={!emailOk}>
              {emailSent ? (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  Envoyé !
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M3 8l9 6 9-6M3 8v10a2 2 0 002 2h14a2 2 0 002-2V8M3 8a2 2 0 012-2h14a2 2 0 012 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  Envoyer par e-mail au client
                </>
              )}
            </PrimaryButton>
          </>
        )}

        <DownloadPdfButton data={data} />

        {showOffer && (
          <button
            onClick={handleShowQR}
            className="w-full flex items-center justify-center gap-2 rounded-xl py-4 px-6 transition-all active:scale-98"
            style={{ background: showQR ? "#E8EBF8" : "white", border: "2px solid #3643BA", color: "#3643BA", fontWeight: 600, fontSize: 17, minHeight: 56 }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" fill="none" />
              <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" fill="none" />
              <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M14 14h3v3M14 18h.01M18 17v3M17 14h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {showQR ? "Masquer le QR code" : "Afficher le QR code"}
          </button>
        )}

        {showOffer ? (
          <button onClick={onRestart} className="w-full text-center py-2" style={{ fontSize: 14, fontWeight: 500, color: "#6B7280" }}>
            Nouveau diagnostic →
          </button>
        ) : (
          <SecondaryButton onClick={onRestart}>Nouveau diagnostic</SecondaryButton>
        )}
      </div>
    </div>
  );
}

function DownloadPdfButton({ data }: { data: DiagnosticData }) {
  return (
    <button
      onClick={async () => {
        const { downloadDiagnosticPdf } = await import("../../lib/pdf");
        downloadDiagnosticPdf(data);
      }}
      className="group w-full flex items-center gap-3 rounded-2xl px-3 py-3 transition-all active:scale-[0.99] hover:shadow-lg"
      style={{ background: "linear-gradient(135deg, #F4F6FF 0%, #FFFFFF 60%)", border: "1.5px solid #C5CAE8", minHeight: 64 }}
    >
      <div className="flex items-center justify-center rounded-xl flex-shrink-0 transition-transform group-hover:scale-105" style={{ width: 46, height: 46, background: "#3643BA" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 3v11m0 0l-4-4m4 4l4-4M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="flex-1 text-left">
        <div style={{ fontWeight: 700, fontSize: 15, color: "#101010" }}>Télécharger le compte rendu</div>
        <div style={{ fontSize: 12, color: "#6B7280" }}>Document PDF · prêt à imprimer</div>
      </div>
      <span className="rounded-lg px-2 py-1 flex-shrink-0" style={{ background: "#3643BA", color: "white", fontSize: 11, fontWeight: 800, letterSpacing: "0.04em" }}>
        PDF
      </span>
    </button>
  );
}

function ReasonItem({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex gap-3 rounded-xl p-3" style={{ background: "#FCECEA", border: "1.5px solid #E0301E" }}>
      <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>🔴</span>
      <div>
        <div style={{ fontWeight: 700, fontSize: 14, color: "#E0301E", marginBottom: 2 }}>{title}</div>
        <div style={{ fontSize: 13, color: "#101010", lineHeight: 1.4 }}>{description}</div>
      </div>
    </div>
  );
}

function ConditionPill({ etat }: { etat: string }) {
  const cfg: Record<string, { color: string; bg: string; label: string }> = {
    bon: { color: "#1FA305", bg: "#E8F5E3", label: "Bon état" },
    usure: { color: "#F5A623", bg: "#FEF3E2", label: "Usure visible" },
    endommage: { color: "#E0301E", bg: "#FCECEA", label: "Endommagé" },
  };
  const c = cfg[etat] ?? cfg.bon;
  return (
    <span className="rounded-full px-2.5 py-0.5" style={{ background: c.bg, color: c.color, fontWeight: 700, fontSize: 12 }}>
      {c.label}
    </span>
  );
}
