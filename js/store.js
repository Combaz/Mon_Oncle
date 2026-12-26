// État du jeu, sauvegarde, récompenses, rangs, trophées, complétion.
import { QUESTIONS, THEMES } from "./data/quiz.js";
import { REPLIQUES, EMOJIS, IMPOSTURES, SALOON } from "./data/jeux.js";
import { DEVINETTES } from "./data/devinettes.js";
import { MOTS } from "./data/dico.js";
import { DEFIS } from "./data/defis.js";
import { RECITS } from "./data/nouveaux.js";
import { DECORS, PHOTOS } from "./art.js";

const KEY = "monOncle.v1";

export const RANKS = [
  { name: "Figurant", min: 0, icon: "🎭", desc: "On vous voit passer au fond du plan." },
  { name: "Doublure", min: 80, icon: "🎬", desc: "Vous faites les cascades à la place des autres." },
  { name: "Second rôle", min: 300, icon: "🎞️", desc: "On commence à retenir votre visage." },
  { name: "Tête d'affiche", min: 800, icon: "⭐", desc: "Votre nom brille en haut de l'affiche." },
  { name: "Réalisateur", min: 1800, icon: "🎥", desc: "C'est vous qui criez « Action ! »." },
  { name: "Légende du 7ᵉ art", min: 3000, icon: "🏛️", desc: "On donnera votre nom à une salle de cinéma." },
];

function fresh() {
  return {
    v: 1, created: Date.now(), introSeen: false, sound: true,
    tickets: 0,
    quiz: { ok: {}, levels: {}, themes: {}, perfect: 0, millionBest: 0, millionWins: 0, correct: 0, byTheme: {} },
    games: { rep: {}, emo: {}, imp: {}, pitch: 0, cadavre: 0, cadavreMax: 0, saloon: {},
      intrus: {}, intrusParfait: 0, temoin: 0, temoinParfait: 0, photos: {}, photoEclair: 0,
      mot: { jour: "", essais: [], fini: false, gagne: 0, joue: 0, serie: 0, dernier: "", record: 0 }, montage: 0, montageParfait: 0, recits: {} },
    tournage: { cur: null, books: [], frac: {}, parties: 0 },
    dev: { solved: {}, seen: {} },
    dico: { read: {}, mine: [] },
    defis: { done: {}, chronoWins: 0 },
    carnet: [],
    trophies: {},
    daily: { last: "", streak: 0, best: 0, count: 0 },
    freb: { clue: 0, lastClueDay: "", trace: false, found: false, quizClue: false, impClue: false, riddle: false, legendHint: false, caillou: false, photo: false },
    stats: { visits: 0, generique: false, backup: false, honor: false },
  };
}

function merge(base, saved) {
  for (const k in saved) {
    if (saved[k] && typeof saved[k] === "object" && !Array.isArray(saved[k]) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) merge(base[k], saved[k]);
    else base[k] = saved[k];
  }
  return base;
}

export let S = load();
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return merge(fresh(), JSON.parse(raw)); } catch (e) { console.warn(e); }
  return fresh();
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn(e); } }
export function resetAll() { S = fresh(); save(); }
export function importState(obj) {
  if (!obj || obj.v !== 1 || typeof obj.tickets !== "number") throw new Error("Fichier non reconnu");
  S = merge(fresh(), obj); save();
}
export function exportState() { return JSON.stringify(S, null, 1); }

// ---------- Événements ----------
const listeners = {};
export function on(ev, fn) { (listeners[ev] ||= []).push(fn); }
function emit(ev, data) { (listeners[ev] || []).forEach((f) => f(data)); }

// ---------- Dates ----------
export function dayKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
export function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }

// ---------- Rangs ----------
export function rankIndex(t = S.tickets) { let i = 0; RANKS.forEach((r, k) => { if (t >= r.min) i = k; }); return i; }
export function rank() { return RANKS[rankIndex()]; }
export function nextRank() { return RANKS[rankIndex() + 1] || null; }

// ---------- Récompenses ----------
export function addTickets(n, reason) {
  if (!n) return;
  const before = rankIndex();
  S.tickets += n;
  save();
  emit("reward", { n, reason });
  const after = rankIndex();
  if (after > before) emit("rank", { rank: RANKS[after], index: after });
  checkTrophies();
}

// ---------- Trophées ----------
const finis = () => S.tournage.books.filter((b) => b.fin);
const cnt = (o) => Object.keys(o || {}).length;
const devCat = (cat) => DEVINETTES.reduce((n, d, i) => n + (d.cat === cat && S.dev.solved[i] ? 1 : 0), 0);
const defiTag = (tag) => DEFIS.some((d, i) => d.tag === tag && S.defis.done[i]);

export const TROPHIES = [
  { id: "premiere", m: "🎟️", t: "Première séance", d: "Entrer pour la première fois dans le cinéma de Mon Oncle.", ok: () => true },
  { id: "quiz10", m: "🎬", t: "Clap de début", d: "Donner 10 bonnes réponses aux quiz.", ok: () => S.quiz.correct >= 10 },
  { id: "quiz100", m: "📽️", t: "Projectionniste", d: "Donner 100 bonnes réponses aux quiz.", ok: () => S.quiz.correct >= 100 },
  { id: "parfait", m: "🏆", t: "Oscar du quiz parfait", d: "Faire un sans-faute sur un quiz de 10 questions.", ok: () => S.quiz.perfect >= 1 },
  { id: "niveau5", m: "🥇", t: "Ticket d'or", d: "Réussir la Nuit des cinéphiles (niveau 5).", ok: () => (S.quiz.levels[5] || 0) >= 7 },
  { id: "themes", m: "🗺️", t: "Tour du monde du cinéma", d: "Jouer à chacun des 12 thèmes de quiz.", ok: () => THEMES.every((t) => S.quiz.themes[t.id]) },
  { id: "million5", m: "💵", t: "Premier palier", d: "Atteindre le palier de sécurité au Million du 7ᵉ art.", ok: () => S.quiz.millionBest >= 5 },
  { id: "million", m: "💰", t: "Millionnaire du 7ᵉ art", d: "Répondre juste aux 15 questions du Million.", ok: () => S.quiz.millionWins >= 1 },
  { id: "photo", m: "📷", t: "Œil de photographe", d: "10 bonnes réponses sur le thème Photographie.", ok: () => (S.quiz.byTheme.photo || 0) >= 10 },
  { id: "walkman", m: "📻", t: "Walkman d'or", d: "10 bonnes réponses sur la musique des années 80.", ok: () => (S.quiz.byTheme.musique80 || 0) >= 10 },
  { id: "tontons", m: "🥃", t: "Tonton flingueur", d: "10 bonnes réponses sur les répliques d'Audiard.", ok: () => (S.quiz.byTheme.audiard || 0) >= 10 },
  { id: "repliques", m: "💬", t: "Mémoire d'éléphant", d: "Retrouver 50 répliques cultes.", ok: () => cnt(S.games.rep) >= 50 },
  { id: "emojis", m: "🔣", t: "Sémiologue", d: "Deviner 60 films en émojis.", ok: () => cnt(S.games.emo) >= 60 },
  { id: "projfou", m: "🤪", t: "Projectionniste fou", d: "Deviner 15 films en émojis du niveau le plus difficile.", ok: () => EMOJIS.filter((e, i) => e[2] === 3 && S.games.emo[i]).length >= 15 },
  { id: "imposture", m: "🕵️", t: "Détecteur d'imposteurs", d: "Démasquer 50 mots (vrais ou faux).", ok: () => cnt(S.games.imp) >= 50 },
  { id: "pitch", m: "🎞️", t: "Producteur fou", d: "Écrire 5 pitchs absurdes.", ok: () => S.games.pitch >= 5 },
  { id: "oncles", m: "🗳️", t: "Débat interminable", d: "Plier 8 feuillets de cadavre exquis dans la même partie. Michel, Bruno et Maurice approuvent.", ok: () => S.games.cadavreMax >= 8 },
  { id: "lynx", m: "👁️", t: "Œil de lynx", d: "Trouver tous les intrus d'un décor sans une seule erreur.", ok: () => S.games.intrusParfait >= 1 },
  { id: "temoin", m: "🧐", t: "Témoin idéal", d: "Répondre juste à toutes les questions d'un témoignage.", ok: () => S.games.temoinParfait >= 1 },
  { id: "revelateur", m: "🎞️", t: "Maître du révélateur", d: "Reconnaître une photo dans les toutes premières secondes du développement.", ok: () => S.games.photoEclair >= 1 },
  { id: "labo", m: "🔴", t: "Lampe rouge", d: "Développer les " + PHOTOS.length + " photos de la chambre noire.", ok: () => cnt(S.games.photos) >= PHOTOS.length },
  { id: "motjour", m: "🔠", t: "Le mot de la fin", d: "Trouver 10 mots au Mot du jour.", ok: () => S.games.mot.gagne >= 10 },
  { id: "monteur", m: "✂️", t: "Ciseaux d'or", d: "Réussir un montage sans une seule erreur.", ok: () => S.games.montageParfait >= 1 },
  { id: "clap", m: "🎬", t: "Silence, on tourne !", d: "Mettre en boîte la première scène d'une nouvelle.", ok: () => S.tournage.books.some((b) => b.scenes[0].ok) },
  { id: "mitournage", m: "🍽️", t: "Cantine de mi-tournage", d: "Écrire 5 scènes d'une même nouvelle. Françoise s'occupe du gratin.", ok: () => S.tournage.books.some((b) => b.scenes.filter((s) => s.ok).length >= 5) },
  { id: "auteur", m: "📕", t: "Auteur complet", d: "Terminer une nouvelle entière, écrite de votre main.", ok: () => finis().length >= 1 },
  { id: "trilogie", m: "📚", t: "Trilogie", d: "Terminer trois nouvelles.", ok: () => finis().length >= 3 },
  { id: "saloon", m: "🍺", t: "Pilier de saloon", d: "Proposer 25 définitions au Saloon.", ok: () => cnt(S.games.saloon) >= 25 },
  { id: "sphinx", m: "🦁", t: "Sphinx de comptoir", d: "Résoudre 40 devinettes.", ok: () => cnt(S.dev.solved) >= 40 },
  { id: "detective", m: "🔍", t: "Fin limier", d: "Résoudre 8 énigmes policières.", ok: () => devCat("police") >= 8 },
  { id: "charades", m: "🎭", t: "Mon tout est un génie", d: "Résoudre 10 charades et 10 rébus.", ok: () => devCat("charades") >= 10 && devCat("rebus") >= 10 },
  { id: "maths", m: "📐", t: "Professeur de l'Ouest", d: "Résoudre 10 énigmes des Maths par la main.", ok: () => devCat("maths") >= 10 },
  { id: "logique", m: "🏀", t: "100 % Nicolas", d: "Résoudre toutes les énigmes du rayon 100 % Logique.", ok: () => DEVINETTES.every((d, i) => d.cat !== "logique" || S.dev.solved[i]) },
  { id: "sherif", m: "⭐", t: "Shérif du néologisme", d: "Inventer son premier mot.", ok: () => S.dico.mine.length >= 1 },
  { id: "academie", m: "🎩", t: "Académicien de l'absurde", d: "Inventer 10 mots.", ok: () => S.dico.mine.length >= 10 },
  { id: "rat", m: "📚", t: "Rat de bibliothèque", d: "Lire 50 entrées du dictionnaire.", ok: () => cnt(S.dico.read) >= 50 },
  { id: "honneur", m: "⚽", t: "Joueur de footballeur", d: "Lire l'entrée d'honneur. En hommage à Jean-Claude Tary.", ok: () => S.stats.honor },
  { id: "duel1", m: "🤠", t: "Premier duel", d: "Relever un premier défi d'écriture.", ok: () => cnt(S.defis.done) >= 1 },
  { id: "palme", m: "🌴", t: "Palme de l'absurde", d: "Relever 10 défis d'écriture.", ok: () => cnt(S.defis.done) >= 10 },
  { id: "horslaloi", m: "🔫", t: "Hors-la-loi légendaire", d: "Relever 25 défis d'écriture.", ok: () => cnt(S.defis.done) >= 25 },
  { id: "chrono", m: "⏱️", t: "Plus rapide que son ombre", d: "Finir un défi chronométré avant la fin du temps.", ok: () => S.defis.chronoWins >= 1 },
  { id: "cordon", m: "🍲", t: "Cordon-bleu de cœur", d: "Relever un défi gourmand. Pour Françoise, qui cuisine avec le cœur.", ok: () => defiTag("francoise") },
  { id: "julien", m: "✒️", t: "Complice de plume", d: "Relever un défi proposé par Julien.", ok: () => defiTag("julien") },
  { id: "seance", m: "🍿", t: "Habitué de la séance", d: "Terminer une première séance du jour.", ok: () => S.daily.count >= 1 },
  { id: "franck", m: "👔", t: "Toujours sur son 31", d: "Venir 7 jours de suite, avec la constance et l'élégance du cousin Franck.", ok: () => S.daily.best >= 7 },
  { id: "abonne", m: "💺", t: "Abonné du premier rang", d: "Une série de 30 jours de séance.", ok: () => S.daily.best >= 30 },
  { id: "dounet", m: "💛", t: "Le Dounet d'or", d: "Atteindre le rang Tête d'affiche. « Bravo, mon Dounet ! » — Nicole", ok: () => rankIndex() >= 3 },
  { id: "realisateur", m: "🎥", t: "Fauteuil de réalisateur", d: "Atteindre le rang Réalisateur.", ok: () => rankIndex() >= 4 },
  { id: "legende", m: "🏛️", t: "Légende du 7ᵉ art", d: "Atteindre le rang suprême.", ok: () => rankIndex() >= 5 },
  { id: "generique", m: "📜", t: "Jusqu'au bout du générique", d: "Regarder le générique de fin en entier.", ok: () => S.stats.generique },
  { id: "archiviste", m: "🗄️", t: "Archiviste", d: "Faire une sauvegarde de ses archives.", ok: () => S.stats.backup },
  { id: "minuit", m: "🌙", t: "Séance de minuit", d: "Jouer entre minuit et 4 heures du matin.", ok: () => { const h = new Date().getHours(); return h < 4 && S.stats.visits > 0; } },
  { id: "noel", m: "🎄", t: "Séance de Noël", d: "Ouvrir l'application un 24 ou un 25 décembre.", ok: () => { const d = new Date(); return d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25); } },
  { id: "trace", m: "🐾", t: "Une trace étrange", d: "Retrouver la première trace d'une espèce disparue.", secret: true, ok: () => S.freb.trace },
  { id: "frebugue", m: "🪨", t: "Le Frébugue", d: "Reconstituer la fiche complète de l'espèce la plus contradictoire de l'histoire.", secret: true, ok: () => S.freb.found },
];

let checking = false;
export function checkTrophies() {
  if (checking) return;
  checking = true;
  const fresh = [];
  for (const t of TROPHIES) {
    if (!S.trophies[t.id] && t.ok()) { S.trophies[t.id] = Date.now(); fresh.push(t); }
  }
  if (fresh.length) { save(); fresh.forEach((t) => emit("trophy", t)); }
  checking = false;
}

// ---------- Complétion ----------
export function completion() {
  const quiz = cnt(S.quiz.ok) / QUESTIONS.length;
  const jeuxDone = cnt(S.games.rep) + cnt(S.games.emo) + cnt(S.games.imp) + cnt(S.games.saloon) + Math.min(S.games.pitch, 10) + Math.min(S.games.cadavre, 5)
    + cnt(S.games.intrus) * 3 + Math.min(S.games.temoin, 10) + cnt(S.games.photos) + Math.min(S.games.mot.gagne, 30) + cnt(S.games.recits);
  const jeuxTot = REPLIQUES.length + EMOJIS.length + IMPOSTURES.length + SALOON.length + 10 + 5 + DECORS.length * 3 + 10 + PHOTOS.length + 30 + RECITS.length;
  const dev = cnt(S.dev.solved) / DEVINETTES.length;
  const dico = (cnt(S.dico.read) + Math.min(S.dico.mine.length, 10)) / (MOTS.length + 1 + 10);
  const defis = cnt(S.defis.done) / DEFIS.length;
  const tournage = S.tournage.books.length ? Math.max(...S.tournage.books.map((b) => (b.fin ? 1 : b.scenes.filter((s) => s.ok).length / 10))) : 0;
  const r = { tournage, quiz, jeux: jeuxDone / jeuxTot, devinettes: dev, dico: Math.min(1, dico), defis };
  r.global = (r.quiz + r.jeux + r.devinettes + r.dico + r.defis + r.tournage) / 6;
  return r;
}
export const pct = (x) => Math.floor(x * 100);

// ---------- Carnet ----------
export function addToCarnet(entry) {
  const e = { id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), date: Date.now(), updated: Date.now(), ...entry };
  S.carnet.unshift(e); save();
  return e;
}

// ---------- Visite ----------
export function registerVisit() {
  S.stats.visits++; save();
}
