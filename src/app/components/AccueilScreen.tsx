import { DecathlonLogo, PrimaryButton, GhostButton } from "./shared";

export function AccueilScreen({
  onStart,
  onResume,
  canResume = false,
}: {
  onStart: () => void;
  onResume: () => void;
  canResume?: boolean;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#3643BA]">
      {/* Hero top */}
      <div className="flex flex-col items-center px-6 pt-12 pb-8">
        {/* Logo area — masqué sur desktop, le panneau de marque le porte déjà */}
        <div className="flex items-center gap-3 mb-2 lg:hidden">
          <DecathlonLogo size={68} white />
          <div>
            <div style={{ color: "white", fontWeight: 800, fontSize: 22, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
              Decathlon
            </div>
            <div style={{ color: "#FFCD4D", fontWeight: 700, fontSize: 13, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Seconde Vie
            </div>
          </div>
        </div>

        {/* Tagline */}
        <div className="mt-8 mb-6 text-center">
          <div
            style={{
              color: "white",
              fontWeight: 800,
              fontSize: 28,
              letterSpacing: "-0.03em",
              lineHeight: 1.15,
            }}
          >
            Outil de diagnostic
            <br />
            <span style={{ color: "#FFCD4D" }}>reprise vélo</span>
          </div>
          <p
            style={{ color: "rgba(255,255,255,0.8)", fontSize: 16, lineHeight: 1.6, marginTop: 12 }}
            className="max-w-xs mx-auto"
          >
            Estimez la reprise d'un vélo d'occasion en quelques minutes — de façon transparente pour vous et votre client.
          </p>
        </div>

        {/* Illustration area */}
        <div
          className="w-full max-w-[260px] rounded-3xl overflow-hidden mb-2"
          style={{ aspectRatio: "4/3", background: "rgba(255,255,255,0.1)", border: "1.5px solid rgba(255,255,255,0.2)" }}
        >
          <div className="w-full h-full flex items-center justify-center">
            <BikeIllustration />
          </div>
        </div>
      </div>

      {/* Bottom card */}
      <div
        className="flex-1 rounded-t-3xl px-6 pt-8 pb-10 flex flex-col gap-4"
        style={{ background: "#F4F5F7" }}
      >
        {/* Trust pills */}
        <div className="flex gap-2 mb-2 flex-wrap">
          {["⚡ Moins de 5 min", "🔒 Prix transparent", "♻️ Économie circulaire"].map((t) => (
            <span
              key={t}
              className="rounded-full px-3 py-1.5"
              style={{ background: "white", border: "1.5px solid #E0E0E0", fontSize: 12, fontWeight: 600, color: "#101010" }}
            >
              {t}
            </span>
          ))}
        </div>

        <PrimaryButton onClick={onStart}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
            <path d="M10 8l6 4-6 4V8z" fill="currentColor" />
          </svg>
          Démarrer le diagnostic
        </PrimaryButton>

        {canResume && (
          <button
            onClick={onResume}
            className="flex items-center justify-center gap-2 text-[#0082C3] py-2 transition-colors hover:text-[#3643BA]"
            style={{ fontWeight: 500, fontSize: 15 }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12l7 7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Reprendre un diagnostic en cours
          </button>
        )}

        {/* Info card */}
        <div
          className="rounded-2xl p-4 mt-2"
          style={{ background: "#E8EBF8", border: "1.5px solid #C5CAE8" }}
        >
          <div style={{ fontWeight: 700, fontSize: 14, color: "#3643BA", marginBottom: 6 }}>
            Comment ça marche ?
          </div>
          <div className="space-y-2">
            {[
              ["1", "Choisissez le type de vélo"],
              ["2", "Renseignez les informations de base"],
              ["3", "Évaluez l'état de chaque composant"],
              ["4", "Obtenez une estimation immédiate"],
            ].map(([num, text]) => (
              <div key={num} className="flex items-center gap-3">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "#3643BA", color: "white", fontWeight: 700, fontSize: 12 }}
                >
                  {num}
                </div>
                <span style={{ fontSize: 14, color: "#101010" }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BikeIllustration() {
  return (
    <svg width="200" height="140" viewBox="0 0 200 140" fill="none">
      {/* Rear wheel */}
      <circle cx="52" cy="90" r="36" stroke="rgba(255,255,255,0.7)" strokeWidth="4" fill="none" />
      <circle cx="52" cy="90" r="28" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none" />
      <circle cx="52" cy="90" r="6" fill="rgba(255,255,255,0.9)" />
      {/* Spokes */}
      {[0, 45, 90, 135].map((a) => (
        <line
          key={a}
          x1={52 + Math.cos((a * Math.PI) / 180) * 6}
          y1={90 + Math.sin((a * Math.PI) / 180) * 6}
          x2={52 + Math.cos((a * Math.PI) / 180) * 36}
          y2={90 + Math.sin((a * Math.PI) / 180) * 36}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1.5"
        />
      ))}

      {/* Front wheel */}
      <circle cx="152" cy="90" r="36" stroke="rgba(255,255,255,0.7)" strokeWidth="4" fill="none" />
      <circle cx="152" cy="90" r="28" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none" />
      <circle cx="152" cy="90" r="6" fill="rgba(255,255,255,0.9)" />
      {[0, 45, 90, 135].map((a) => (
        <line
          key={a}
          x1={152 + Math.cos((a * Math.PI) / 180) * 6}
          y1={90 + Math.sin((a * Math.PI) / 180) * 6}
          x2={152 + Math.cos((a * Math.PI) / 180) * 36}
          y2={90 + Math.sin((a * Math.PI) / 180) * 36}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1.5"
        />
      ))}

      {/* Frame */}
      <path d="M52 90 L90 45 L130 45 L152 90" stroke="rgba(255,255,255,0.9)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M90 45 L52 90" stroke="rgba(255,255,255,0.9)" strokeWidth="5" strokeLinecap="round" />
      <path d="M110 45 L152 90" stroke="rgba(255,255,255,0.7)" strokeWidth="4" strokeLinecap="round" />

      {/* Seat */}
      <rect x="82" y="35" width="30" height="6" rx="3" fill="rgba(255,255,255,0.9)" />
      <line x1="97" y1="41" x2="97" y2="50" stroke="rgba(255,255,255,0.8)" strokeWidth="3" />

      {/* Handlebars */}
      <line x1="130" y1="45" x2="130" y2="28" stroke="rgba(255,255,255,0.9)" strokeWidth="4" strokeLinecap="round" />
      <line x1="118" y1="28" x2="142" y2="28" stroke="rgba(255,255,255,0.9)" strokeWidth="4" strokeLinecap="round" />

      {/* Pedals */}
      <circle cx="100" cy="80" r="8" stroke="rgba(255,205,77,0.9)" strokeWidth="3" fill="none" />
      <line x1="94" y1="80" x2="106" y2="80" stroke="rgba(255,205,77,0.9)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
