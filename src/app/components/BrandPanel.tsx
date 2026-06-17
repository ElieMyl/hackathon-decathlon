import { DecathlonLogo, Screen } from "./shared";

interface Phase {
  label: string;
  screens: Screen[];
}

const phases: Phase[] = [
  { label: "Informations du vélo", screens: ["categorie", "infos"] },
  { label: "Diagnostic de l'état", screens: ["diag-etat", "diag-composants"] },
  { label: "Vérification", screens: ["recap"] },
  { label: "Résultat & client", screens: ["resultat-accepte", "resultat-refus", "communication"] },
];

/**
 * Panneau de marque affiché uniquement sur desktop (lg+), à gauche de l'application.
 * Donne un contexte de marque persistant + un repère de progression dans le parcours.
 */
export function BrandPanel({ screen }: { screen: Screen }) {
  const activeIndex = phases.findIndex((p) => p.screens.includes(screen));

  return (
    <aside
      className="hidden lg:flex flex-col justify-between p-12 xl:p-16 text-white relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #3643BA 0%, #2A2F86 55%, #0E1442 100%)" }}
    >
      {/* Formes décoratives */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{ width: 360, height: 360, top: -120, right: -120, background: "rgba(0,130,195,0.25)", filter: "blur(8px)" }}
      />
      <div
        className="absolute rounded-full pointer-events-none"
        style={{ width: 240, height: 240, bottom: -80, left: -60, background: "rgba(255,205,77,0.12)", filter: "blur(4px)" }}
      />

      {/* Logo */}
      <div className="relative flex items-center gap-3">
        <DecathlonLogo size={84} white />
        <div>
          <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
            Decathlon
          </div>
          <div style={{ color: "#FFCD4D", fontWeight: 700, fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Seconde Vie
          </div>
        </div>
      </div>

      {/* Accroche + progression */}
      <div className="relative max-w-md">
        <h2 style={{ fontWeight: 800, fontSize: 34, lineHeight: 1.15, letterSpacing: "-0.03em", marginBottom: 16 }}>
          Estimez la reprise d'un vélo
          <br />
          <span style={{ color: "#FFCD4D" }}>en toute transparence.</span>
        </h2>
        <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 16, lineHeight: 1.6, marginBottom: 40 }}>
          Un diagnostic guidé, un prix de reprise calculé de façon objective et expliqué au client.
        </p>

        {/* Étapes du parcours */}
        <ul className="space-y-3">
          {phases.map((p, i) => {
            const done = activeIndex > i;
            const active = activeIndex === i;
            return (
              <li key={p.label} className="flex items-center gap-3">
                <span
                  className="flex items-center justify-center rounded-full transition-all"
                  style={{
                    width: 28,
                    height: 28,
                    flexShrink: 0,
                    background: active ? "#FFCD4D" : done ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.15)",
                    color: active ? "#101010" : done ? "#3643BA" : "rgba(255,255,255,0.7)",
                    fontWeight: 700,
                    fontSize: 13,
                    border: active ? "none" : "1.5px solid rgba(255,255,255,0.25)",
                  }}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: active ? 700 : 500,
                    color: active ? "white" : "rgba(255,255,255,0.7)",
                  }}
                >
                  {p.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Message éco */}
      <div className="relative flex items-center gap-2" style={{ color: "rgba(255,255,255,0.6)", fontSize: 13 }}>
        <span>♻️</span>
        <span>Donner une seconde vie aux vélos d'occasion — économie circulaire Decathlon.</span>
      </div>
    </aside>
  );
}
