// La quête secrète du Frébugue.
import { S, save, rankIndex, dayKey, checkTrophies, on } from "./store.js";
import { modal, confetti, esc } from "./ui.js";
import { sfx } from "./sound.js";

export const CLUES = [
  { r: 0, t: "Une empreinte étrange, à la fois palmée et fourchue, traverse le hall du cinéma. Aucun animal connu ne marche comme ça." },
  { r: 0, t: "Encore cette empreinte ! Quelqu'un, ou quelque chose, rôde dans votre cinéma la nuit." },
  { r: 1, t: "Sur le fauteuil 12, on a trouvé des plumes ET des poils. Le projectionniste jure qu'il n'y est pour rien." },
  { r: 1, t: "Dans la cabine de projection, un gros caillou est apparu. Il a l'air ancien… presque civilisé." },
  { r: 2, t: "Selon de vieilles archives familiales, ce caillou serait le vestige d'une civilisation disparue. Son nom commence par un F." },
  { r: 3, t: "F… R… É… Le reste du nom est effacé. Mais n'oubliez pas : un mot n'existe vraiment que lorsqu'on l'écrit." },
  { r: 4, t: "Votre dictionnaire de néologismes est-il vraiment complet ? Il manque une espèce. Écrivez son nom, et elle reviendra peut-être." },
];

export function collectedClues() {
  const list = CLUES.slice(0, S.freb.clue).map((c) => c.t);
  if (S.freb.quizClue) list.push("Au quiz, une question parlait d'une espèce que personne n'a jamais filmée.");
  if (S.freb.impClue) list.push("Au jeu « Vrai mot ou imposture ? », un mot n'a pu être identifié par aucun dictionnaire.");
  if (S.freb.riddle) list.push("Une devinette : « J'ai un bec ET une bouche, des plumes ET des poils… »");
  if (S.freb.caillou) list.push("Dans une caverne, un gros caillou n'était pas un simple caillou. Il était tiède.");
  if (S.freb.photo) list.push("Dans la chambre noire, une photo a révélé une silhouette à plumes derrière un gros caillou. Aucun titre ne convenait.");
  return list;
}

export function footprintAvailable() {
  if (S.freb.trace) return false;
  const c = CLUES[S.freb.clue];
  return !!c && c.r <= rankIndex() && S.freb.lastClueDay !== dayKey();
}

export async function revealNextClue() {
  const c = CLUES[S.freb.clue]; if (!c) return;
  S.freb.clue++; S.freb.lastClueDay = dayKey(); save();
  sfx.mystery();
  await modal(`<div class="center"><div style="width:84px;margin:0 auto">${PAW}</div><h3>Une trace…</h3></div><p>${c.t}</p><p class="muted small">Indice ${S.freb.clue} sur ${CLUES.length} · retrouvez-les dans l'avis de recherche du Saloon des défis.</p>`, [{ label: "Intrigant…", value: true }]);
}

export const isFrebugue = (txt) => /^fr[eé]bugues?$/i.test(String(txt).trim()) || String(txt).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "") === "frebugue";

// Appelé quand Laurent écrit « Frébugue » dans son dictionnaire
export async function foundTrace() {
  if (S.freb.trace) { await showFiche(); return; }
  S.freb.trace = true; save();
  sfx.mystery(); setTimeout(() => sfx.fanfare(), 1400);
  confetti(60);
  await modal(`<div class="center"><div style="font-size:3.5rem">🐾</div><div class="ribbon">Espèce disparue retrouvée !</div><h3>Le Frébugue existe… dans votre dictionnaire.</h3></div>
    <p>En écrivant son nom, vous avez ravivé la première trace d'une espèce qu'on croyait perdue à jamais.</p>
    <p>La fiche naturaliste est encore <b>incomplète</b>. Pour la reconstituer entièrement, il faudra devenir une <b>Légende du 7ᵉ art</b>.</p>`,
    [{ label: "Voir la fiche", value: true }]);
  location.hash = "#/frebugue";
  setTimeout(checkTrophies, 600);
}

// Vérifie la récompense ultime (appelé à chaque changement de rang)
export async function checkLegend() {
  if (rankIndex() < 5 || S.freb.found) return;
  if (!S.freb.trace) {
    if (!S.freb.legendHint) {
      S.freb.legendHint = true; save();
      await modal(`<h3>Il manque quelque chose à votre légende…</h3><p>Vous voici au sommet. Pourtant, une espèce attend toujours, quelque part entre deux pages de votre dictionnaire.</p><p><b>Écrivez « Frébugue » dans votre dictionnaire de néologismes.</b></p>`, [{ label: "J'y cours", value: true }]);
    }
    return;
  }
  S.freb.found = true; save();
  sfx.fanfare(); confetti(120);
  await modal(`<div class="center"><div style="font-size:3.5rem">🪨</div><div class="ribbon">Expédition réussie</div><h3>La fiche du Frébugue est complète !</h3></div><p>Après des années de recherches, des milliers de tickets et quelques néologismes, l'espèce la plus contradictoire de l'histoire révèle enfin tous ses secrets.</p>`, [{ label: "Lire la fiche complète", value: true }]);
  location.hash = "#/frebugue";
  setTimeout(checkTrophies, 600);
}

export const PAW = `<svg viewBox="0 0 64 64"><g fill="#c9b28a"><ellipse cx="32" cy="42" rx="13" ry="11"/><path d="M14 22l6 12-9-3z"/><ellipse cx="25" cy="20" rx="4.5" ry="6.5" transform="rotate(-12 25 20)"/><path d="M36 12c6 2 6 10 0 12l-3-6z"/><ellipse cx="49" cy="28" rx="4" ry="6" transform="rotate(25 49 28)"/></g></svg>`;

// Gravure naturaliste du Frébugue (bec + bouche, plumes + poils, un œuf, des pattes dépareillées)
export const FREBUGUE_SVG = `<svg viewBox="0 0 320 234" role="img" aria-label="Gravure du Frébugue">
<g fill="none" stroke="#3b2412" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <ellipse cx="160" cy="120" rx="78" ry="52" fill="#e3d2a8"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="M${100 + i * 8} ${92 + (i % 3) * 4} q4 -10 8 0" />`).join("")}
  ${Array.from({ length: 16 }, (_, i) => `<path d="M${150 + i * 5} ${150 + (i % 2) * 3} l2 8" />`).join("")}
  <path d="M220 96 q30 -30 50 -8 q12 16 -6 30 q-20 14 -44 4" fill="#e9dbb5"/>
  <path d="M266 100 l34 6 l-34 8 z" fill="#d6b56d"/>
  <path d="M248 120 q8 8 18 0" />
  <path d="M252 118 q6 4 12 0" stroke-width="1.4"/>
  <circle cx="252" cy="98" r="4" fill="#3b2412"/>
  <circle cx="240" cy="96" r="3" fill="#3b2412"/>
  <path d="M232 80 l-4 -16 M242 78 l2 -18 M252 80 l8 -14" />
  <path d="M84 110 q-40 -20 -60 10 q20 -6 30 4 q-24 4 -30 20 q24 -8 40 -2"/>
  <path d="M120 168 l-6 30 l-10 4 m10 -4 l2 6 m-2 -6 l8 4" />
  <path d="M150 170 l0 28 q0 6 -8 6 h16" />
  <path d="M190 168 l6 30 m-6 0 h14" />
  <path d="M215 160 l14 22 l-6 10 m6 -10 l8 6" />
  <ellipse cx="66" cy="188" rx="13" ry="16" fill="#f3ead2"/>
  <path d="M60 184 q6 6 12 0" stroke-width="1.2"/>
</g>
<text x="160" y="228" text-anchor="middle" font-family="Lora, serif" font-style="italic" font-size="11" fill="#7c5a38">Frebugus contradictorius, d'après un témoin très imaginatif</text>
</svg>`;

export const CAILLOU_SVG = `<svg viewBox="0 0 200 120" role="img" aria-label="Le caillou sacré">
<defs><radialGradient id="rk" cx=".4" cy=".35"><stop offset="0" stop-color="#b7aa94"/><stop offset=".7" stop-color="#7c705e"/><stop offset="1" stop-color="#4c4438"/></radialGradient></defs>
<rect x="40" y="96" width="120" height="14" fill="#5a3720"/><rect x="30" y="108" width="140" height="8" fill="#3a2416"/>
<path d="M58 96 q-10 -40 22 -58 q30 -16 52 4 q26 22 14 54 z" fill="url(#rk)" stroke="#3b3228" stroke-width="2"/>
<path d="M80 60 q10 -8 20 0 M110 72 l12 4 M92 82 q6 4 12 0" stroke="#3b3228" stroke-width="1.5" fill="none"/>
</svg>`;

export function ficheHTML(full) {
  const R = (txt) => full ? txt : `<span class="redacted">${esc(txt)}</span>`;
  return `<div class="fiche">
    <div class="ribbon">${full ? "Fiche complète" : "Fiche incomplète"}</div>
    <h3>Le Frébugue</h3>
    <div class="latin">Frebugus contradictorius (famille : toutes à la fois)</div>
    <div class="plate">${FREBUGUE_SVG}</div>
    <dl>
      <dt>Description</dt>
      <dd>Possède un bec <b>et</b> une bouche, des plumes <b>et</b> des poils. ${R("Des écailles les jours de pluie, une crinière les jours de fête.")}</dd>
      <dt>Reproduction</dt>
      <dd>Ovipare <b>et</b> mammifère : il pond des œufs, ${R("puis les allaite avec beaucoup de tendresse et une certaine perplexité.")}</dd>
      <dt>Mœurs</dt>
      <dd>${R("Nocturne le jour, diurne la nuit. Solitaire en groupe. Végétarien carnivore, sauf le dimanche où il mange du gratin.")}</dd>
      <dt>Cri</dt>
      <dd>${R("Un son à mi-chemin entre le meuglement, le gazouillis et le silence. Proche d'un harmonica enrhumé.")}</dd>
      <dt>Habitat</dt>
      <dd>Inconnu. ${R("Probablement partout à la fois, ce qui explique qu'on ne le trouve nulle part.")}</dd>
      <dt>Civilisation</dt>
      <dd>La seule trace archéologique connue est <b>un gros caillou</b>, découvert par la famille et immédiatement identifié comme vestige de la civilisation frébugue. ${R("Les spécialistes hésitent encore : monument, outil, ou Frébugue fossilisé en pleine méditation ?")}</dd>
      <dt>Statut</dt>
      <dd>${full ? "Disparu. Ou très bien caché. Dernière observation : dans le dictionnaire de Laurent." : "Disparu. <i>(Atteignez le rang Légende du 7ᵉ art pour compléter la fiche.)</i>"}</dd>
    </dl>
    ${full ? `<div class="plate center">${CAILLOU_SVG}<div class="museum-label">Pièce n° 1 — Le caillou sacré. Vestige de la civilisation frébugue. Prêt exceptionnel de la famille. Ne pas lécher.</div></div>
    <div class="paper" style="margin-top:14px;font-style:italic">Mon oncle,<br>si tu lis ceci, c'est que tu es allé au bout de la pellicule, et même un peu au-delà. Le Frébugue n'a jamais vraiment disparu : il vit dans nos blagues, nos mots inventés et nos repas de famille. Merci d'être cultivé, passionné et un peu fou.<div style="text-align:right;font-style:normal;margin-top:8px" class="deco">Julien</div></div>` : ""}
  </div>`;
}

export async function showFiche() { location.hash = "#/frebugue"; }

on("rank", () => setTimeout(checkLegend, 1800));
