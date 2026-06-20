import { useEffect, useState } from "react";
import { Screen, DiagnosticData, defaultDiagnostic, calculateScore, isVeloTropAncien } from "./components/shared";
import { AccueilScreen } from "./components/AccueilScreen";
import { CategorieScreen } from "./components/CategorieScreen";
import { InfosVeloScreen } from "./components/InfosVeloScreen";
import { DiagnosticEtatScreen } from "./components/DiagnosticEtatScreen";
import { DiagnosticComposantsScreen } from "./components/DiagnosticComposantsScreen";
import { RecapitulatifScreen } from "./components/RecapitulatifScreen";
import { ResultatAccepteScreen } from "./components/ResultatAccepteScreen";
import { ResultatRefusScreen } from "./components/ResultatRefusScreen";
import { CommunicationClientScreen } from "./components/CommunicationClientScreen";
import { BrandPanel } from "./components/BrandPanel";
import { DashboardScreen } from "./components/DashboardScreen";
import { ProduitScreen } from "./components/ProduitScreen";
import { saveDiagnostic } from "../lib/diagnostics";

const STORAGE_KEY = "decathlon-diagnostic-v1";
const ACTIVE_KEY = "decathlon-diagnostic-active"; // flag onglet courant (gère le reload iOS après photo)

interface SavedSession {
  screen: Screen;
  data: DiagnosticData;
}

function loadSaved(): SavedSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSession;
    if (!parsed || !parsed.data) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("accueil");
  const [data, setData] = useState<DiagnosticData>(defaultDiagnostic);
  const [canResume, setCanResume] = useState(false);
  const [diagId, setDiagId] = useState<string | null>(null);

  // Au montage : restaurer un diagnostic en cours.
  useEffect(() => {
    const saved = loadSaved();
    if (!saved || saved.screen === "accueil") return;
    // Reload dans le MÊME onglet (ex : iOS qui recharge après l'appareil photo)
    // → on restaure directement l'écran et les données pour ne rien perdre.
    let sameTab = false;
    try {
      sameTab = sessionStorage.getItem(ACTIVE_KEY) === "1";
    } catch {
      /* no-op */
    }
    if (sameTab) {
      setData(saved.data);
      setScreen(saved.screen);
    } else {
      // Nouvelle ouverture de l'app → on propose simplement de reprendre.
      setCanResume(true);
    }
  }, []);

  // Persistance : on sauvegarde la progression dès qu'on quitte l'accueil.
  useEffect(() => {
    if (screen === "accueil") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ screen, data }));
      sessionStorage.setItem(ACTIVE_KEY, "1");
    } catch {
      /* stockage indisponible (mode privé) — on continue sans persistance */
    }
  }, [screen, data]);

  const update = (partial: Partial<DiagnosticData>) =>
    setData((prev) => ({ ...prev, ...partial }));

  const goTo = (s: Screen) => {
    setScreen(s);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const clearSession = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(ACTIVE_KEY);
    } catch {
      /* no-op */
    }
    setCanResume(false);
  };

  // « Démarrer le diagnostic » → tableau de bord atelier
  const handleStart = () => goTo("dashboard");

  // « Nouveau diagnostic » depuis le tableau de bord → choix de l'univers produit
  const handleNewDiagnostic = () => {
    clearSession();
    setData(defaultDiagnostic);
    setDiagId(null);
    goTo("produit");
  };

  // Ouvrir un diagnostic enregistré → on pré-remplit le parcours et on va au récap
  const handleOpenDiagnostic = (d: DiagnosticData) => {
    setData(d);
    setDiagId(null);
    goTo("recap");
  };

  const handleResume = () => {
    const saved = loadSaved();
    if (saved) {
      setData(saved.data);
      goTo(saved.screen);
    } else {
      goTo("categorie");
    }
  };

  const handleCalculate = () => {
    const { accepted } = calculateScore(data);
    // Enregistre le diagnostic en base (no-op si Supabase non configuré)
    saveDiagnostic(data).then(setDiagId);
    goTo(accepted ? "resultat-accepte" : "resultat-refus");
  };

  // Arrêt anticipé : vélo acheté il y a plus de 5 ans → reprise impossible
  const handleInfosNext = () => {
    if (isVeloTropAncien(data.age)) {
      saveDiagnostic(data).then(setDiagId);
      goTo("resultat-refus");
    } else {
      goTo("diag-etat");
    }
  };

  // Arrêt anticipé : cadre endommagé → reprise impossible
  const handleEtatNext = () => {
    if (data.etatGeneral === "endommage") {
      saveDiagnostic(data).then(setDiagId);
      goTo("resultat-refus");
    } else {
      goTo("diag-composants");
    }
  };

  const handleRestart = () => {
    clearSession();
    setData(defaultDiagnostic);
    setDiagId(null);
    goTo("accueil");
  };

  const handleEditStep = (step: number) => {
    if (step === 1) goTo("infos");
    else if (step === 2) goTo("diag-etat");
    else if (step === 3) goTo("diag-composants");
  };

  return (
    <div className="min-h-screen w-full bg-[#0E1442] flex justify-center">
      {/*
        Layout responsive :
        - mobile  : colonne pleine largeur (le <main> couvre tout l'écran)
        - tablette : colonne centrée ≤ 480px sur fond de marque
        - desktop (lg+) : split 2 panneaux — marque à gauche, application à droite
      */}
      <div className="w-full lg:grid lg:grid-cols-[1fr_minmax(420px,460px)] lg:max-w-[1240px] lg:mx-auto lg:min-h-screen">
        <BrandPanel screen={screen} />

        <main className="w-full max-w-[480px] mx-auto lg:max-w-none lg:mx-0 min-h-screen bg-[#F4F5F7] flex flex-col shadow-[0_0_48px_rgba(13,13,26,0.18)]">
        {screen === "accueil" && (
          <AccueilScreen canResume={canResume} onStart={handleStart} onResume={handleResume} />
        )}

        {screen === "dashboard" && (
          <DashboardScreen onNew={handleNewDiagnostic} onOpen={handleOpenDiagnostic} />
        )}

        {screen === "produit" && (
          <ProduitScreen onBack={() => goTo("dashboard")} onVelo={() => goTo("categorie")} />
        )}

        {screen === "categorie" && (
          <CategorieScreen
            data={data}
            onUpdate={update}
            onNext={() => goTo("infos")}
            onBack={() => goTo("produit")}
          />
        )}

        {screen === "infos" && (
          <InfosVeloScreen
            data={data}
            onUpdate={update}
            onNext={handleInfosNext}
            onBack={() => goTo("categorie")}
          />
        )}

        {screen === "diag-etat" && (
          <DiagnosticEtatScreen
            data={data}
            onUpdate={update}
            onNext={handleEtatNext}
            onBack={() => goTo("infos")}
          />
        )}

        {screen === "diag-composants" && (
          <DiagnosticComposantsScreen
            data={data}
            onUpdate={update}
            onNext={() => goTo("recap")}
            onBack={() => goTo("diag-etat")}
          />
        )}

        {screen === "recap" && (
          <RecapitulatifScreen
            data={data}
            onCalculate={handleCalculate}
            onBack={() => goTo("diag-composants")}
            onEditStep={handleEditStep}
          />
        )}

        {screen === "resultat-accepte" && (
          <ResultatAccepteScreen
            data={data}
            onValidate={() => goTo("communication")}
            onShowCommunication={() => goTo("communication")}
            onBack={() => goTo("recap")}
          />
        )}

        {screen === "resultat-refus" && (
          <ResultatRefusScreen data={data} onBack={() => goTo("recap")} onRestart={handleRestart} />
        )}

        {screen === "communication" && (
          <CommunicationClientScreen
            data={data}
            onUpdate={update}
            diagnosticId={diagId}
            onClose={() => goTo("resultat-accepte")}
            onRestart={handleRestart}
          />
        )}
        </main>
      </div>
    </div>
  );
}
