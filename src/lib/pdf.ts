import { jsPDF } from "jspdf";
import {
  DiagnosticData,
  calculateScore,
  getCoutRemiseItems,
  categorieLabels,
  anneeAchatLabel,
  etatLabels,
  composantLabels,
  composantStatusLabels,
  ComposantsState,
} from "../app/components/shared";

const BLUE = "#3643BA";
const GREEN = "#1FA305";
const ORANGE = "#F5A623";
const RED = "#E0301E";

/** Charge une image distante et la ré-encode en JPEG (compatible jsPDF + évite le canvas taint). */
async function fetchImageAsJpeg(url: string): Promise<{ dataUrl: string; w: number; h: number } | null> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    return { dataUrl: canvas.toDataURL("image/jpeg", 0.85), w: img.naturalWidth, h: img.naturalHeight };
  } catch {
    return null;
  }
}

/** Construit le document PDF du compte rendu (sans le sauvegarder). */
async function buildDiagnosticPdf(data: DiagnosticData): Promise<{ doc: jsPDF; date: string }> {
  const { score, prixRef, coutRemise, prixFinal, accepted } = calculateScore(data);
  const remiseItems = getCoutRemiseItems(data);
  const decision = accepted
    ? "Reprise acceptée"
    : data.etatGeneral === "endommage"
      ? "Reprise refusée"
      : "Reprise conditionnelle";
  const decisionColor = accepted ? GREEN : data.etatGeneral === "endommage" ? RED : ORANGE;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 40;
  let y = 0;

  // En-tête bleu
  doc.setFillColor(BLUE);
  doc.rect(0, 0, W, 84, "F");
  doc.setTextColor("#FFFFFF");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Decathlon Seconde Vie", M, 40);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text("Compte rendu de diagnostic — reprise vélo", M, 62);

  y = 116;
  doc.setTextColor("#101010");

  const sectionTitle = (t: string) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(BLUE);
    doc.text(t, M, y);
    y += 6;
    doc.setDrawColor(BLUE);
    doc.setLineWidth(1.2);
    doc.line(M, y, W - M, y);
    y += 18;
    doc.setTextColor("#101010");
  };
  const row = (label: string, value: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor("#6B7280");
    doc.text(label, M, y);
    doc.setTextColor("#101010");
    doc.setFont("helvetica", "bold");
    doc.text(value || "—", W - M, y, { align: "right" });
    y += 18;
  };
  // Ligne de détail indentée (ex: « Freins · À réviser  - 10 € »).
  const subRow = (label: string, value: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor("#6B7280");
    doc.text(label, M + 14, y);
    doc.setTextColor(RED);
    doc.text(value, W - M, y, { align: "right" });
    y += 15;
  };

  const date = new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });

  sectionTitle("Informations");
  row("Date", date);
  row("Vendeur", data.vendeur);
  row("Catégorie", data.categorie ? categorieLabels[data.categorie] : "—");
  row("Marque / Modèle", [data.marque, data.modele].filter(Boolean).join(" "));
  row("Année d'achat", data.age ? anneeAchatLabel(data.age) : "—");
  row("Prix d'achat", data.prixAchat ? `${data.prixAchat} €` : "—");
  if (data.clientEmail) row("E-mail client", data.clientEmail);
  y += 8;

  sectionTitle("État du vélo");
  row("Cadre général", data.etatGeneral ? etatLabels[data.etatGeneral] : "—");
  (Object.keys(data.composants) as (keyof ComposantsState)[]).forEach((k) => {
    const v = data.composants[k];
    row(composantLabels[k], v ? composantStatusLabels[v] : "—");
  });
  y += 8;

  sectionTitle("Estimation");
  row("Prix de référence marché", `${prixRef} €`);
  row("Coûts de remise en état", `- ${coutRemise} €`);
  remiseItems.forEach((it) => subRow(`${it.label} · ${it.etat}`, `- ${it.cost} €`));
  if (remiseItems.length > 0) y += 3;
  row("Score d'état", `${score} / 100`);
  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor("#101010");
  doc.text("Prix de reprise proposé", M, y + 4);
  doc.setTextColor(BLUE);
  doc.setFontSize(22);
  doc.text(`${prixFinal} €`, W - M, y + 6, { align: "right" });
  y += 34;

  // Décision
  doc.setFillColor(decisionColor);
  doc.roundedRect(M, y, 210, 28, 6, 6, "F");
  doc.setTextColor("#FFFFFF");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(decision, M + 14, y + 18);
  y += 50;

  // Photo
  if (data.photoUrl) {
    const img = await fetchImageAsJpeg(data.photoUrl);
    if (img && img.w > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor("#6B7280");
      doc.text("Photo du vélo", M, y);
      y += 12;
      const maxW = W - 2 * M;
      const maxH = 230;
      let w = maxW;
      let h = (img.h / img.w) * maxW;
      if (h > maxH) {
        h = maxH;
        w = (img.w / img.h) * maxH;
      }
      try {
        doc.addImage(img.dataUrl, "JPEG", M, y, w, h);
        y += h + 10;
      } catch {
        /* image non intégrable — on l'ignore */
      }
    }
  }

  // Pied de page
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor("#9CA3AF");
  doc.text("Document généré automatiquement — Decathlon Seconde Vie", M, 824);

  return { doc, date };
}

/** Génère et télécharge le compte rendu en PDF. */
export async function downloadDiagnosticPdf(data: DiagnosticData) {
  const { doc, date } = await buildDiagnosticPdf(data);
  doc.save(`diagnostic-velo-${date.replace(/\s/g, "-")}.pdf`);
}

/** Génère le compte rendu et le retourne en Blob (pour l'upload / le QR code). */
export async function getDiagnosticPdfBlob(data: DiagnosticData): Promise<Blob> {
  const { doc } = await buildDiagnosticPdf(data);
  return doc.output("blob");
}
