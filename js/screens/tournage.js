// LE TOURNAGE : écrire une nouvelle en 10 scènes, débloquées en jouant.
import { S, save, addTickets, checkTrophies, addToCarnet } from "../store.js";
import { topbar, esc, $, $$, pick, modal, toast, confirmBox, words, go, confetti, filmbar, shareText, fmtDate, typo, BRAVO } from "../ui.js";
import { sfx } from "../sound.js";
import { GENRES, SCENES, TYPES, genre } from "../data/tournage.js";
import { film, nouveauFilm, avancer, manque, liste, NOMBRE } from "../partie.js";

const MINI = 20;
const livre = (id) => S.tournage.books.find((b) => b.id === id);
const refaire = () => dispatchEvent(new HashChangeEvent("hashchange"));
const consigne = (b, i) => genre(b.genre).consignes[i][b.variantes[i]];
const faites = (b) => b.scenes.filter((s) => s.ok).length;
const total = (b) => b.scenes.reduce((n, s) => n + words(s.text), 0);
const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;

export function affiche(b, cls = "") {
  const g = genre(b.genre), long = Math.max(...b.titre.split(/[\s-]+/).map((m) => m.length)); // le mot le plus long doit tenir
  const taille = Math.max(6, Math.min(b.titre.length > 26 ? 11 : 13, 130 / long)).toFixed(1);
  return `<div class="affiche ${cls}" style="--c1:${g.c1};--c2:${g.c2}"><div class="a-aut">${esc(b.auteur)}</div><div class="a-ico">${g.icon}</div><div class="a-tit" style="font-size:${taille}cqw">${esc(b.titre)}</div><div class="a-sub">${g.nom} en dix scènes</div></div>`;
}

// ---------- Accueil du tournage
function hub() {
  const b = film(), finis = S.tournage.books.filter((x) => x.fin);
  if (!b) return {
    html: `${topbar("Le tournage")}
      <div class="paper center"><div style="font-size:3rem">🎬</div><h3 class="deco" style="font-size:1.5rem;color:#6b1218">${finis.length ? "Un nouveau film ?" : "Et si vous écriviez votre nouvelle ?"}</h3>
        <p>Dix scènes, écrites une par une. <b>Chaque partie jouée</b> dans l'application vous rapporte un ingrédient : un personnage, un objet, un lieu, une réplique…</p>
        <p style="margin-bottom:0">À la fin, vous aurez un vrai petit livre, entièrement de votre plume.</p></div>
      <div class="spacer"></div><a class="btn block velvet" href="#/tournage/nouveau" data-sfx="projector">🎬 Lancer un tournage</a>
      ${etagere(finis)}`,
  };
  const n = faites(b), m = manque(b), act = b.scenes[b.open], reste = b.open + 1;
  const statut = !act.ok ? { t: `Scène ${reste} : à vous d'écrire`, s: `« ${SCENES[b.open].t} » attend sur votre table.`, a: `<a class="btn block velvet" href="#/tournage/${b.id}/scene/${b.open}">✍️ ${act.text.trim() ? "Continuer" : "Écrire"} la scène ${reste}</a>` }
    : n === NOMBRE ? { t: "Toutes les scènes sont en boîte !", s: "Il ne reste qu'à monter le film.", a: `<a class="btn block velvet" href="#/tournage/${b.id}/clap">🎞️ Clap de fin</a>` }
      : { t: `Encore ${pl(m, "partie")} à jouer`, s: `Jouez à ce que vous voulez : gagné ou perdu, chaque partie rapporte un ingrédient pour la scène ${reste + 1}.`, a: `<a class="btn block" href="#/jeux" data-sfx="projector">🎲 Aller jouer</a>` };
  return {
    html: `${topbar("Le tournage")}
      <div class="row" style="align-items:stretch;gap:14px">${affiche(b, "petite")}
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center"><div class="small muted">Tournage en cours</div><div class="deco" style="font-size:1.25rem;color:#f5dc9c;line-height:1.15;overflow-wrap:anywhere">${esc(b.titre)}</div>
        <div class="small muted" style="margin:6px 0">${pl(n, "scène")} sur ${NOMBRE} · ${pl(total(b), "mot")}</div>${filmbar(n / NOMBRE)}
        <button class="btn small ghost" id="edit" style="margin-top:10px;align-self:flex-start">Modifier</button></div></div>
      <div class="spacer"></div>
      <div class="paper"><h3 class="deco" style="color:#6b1218;font-size:1.2rem">${statut.t}</h3><p style="margin:4px 0 14px">${statut.s}</p>${statut.a}
      ${b.open < NOMBRE - 1 && b.sac.length ? `<div class="small muted" style="margin-top:14px">Déjà dans le sac pour la scène ${reste + 1} :</div>${liste(b.sac)}` : ""}</div>
      <h2 class="section">Plan de tournage</h2>
      <div class="plan">${b.scenes.map((s, i) => {
        const ouvert = i <= b.open;
        return `<${ouvert ? `a href="#/tournage/${b.id}/scene/${i}"` : `button data-lock="${i}"`} class="plan-l ${s.ok ? "ok" : ouvert ? "cur" : "lock"}"><span class="num">${i + 1}</span><span class="grow"><b>${esc(s.titre || SCENES[i].t)}</b><small>${s.ok ? pl(words(s.text), "mot") : ouvert ? (s.text.trim() ? "Brouillon en cours" : "Prête à tourner") : `${SCENES[i].need} parties à jouer`}</small></span><span>${s.ok ? "✅" : ouvert ? "✍️" : "🔒"}</span></${ouvert ? "a" : "button"}>`;
      }).join("")}</div>
      ${b.malle.length ? `<h2 class="section">Malle aux accessoires</h2><p class="small muted">Des ingrédients en plus, à placer où vous voulez.</p><div class="paper">${liste(b.malle)}</div>` : ""}
      ${n ? `<div class="spacer"></div><a class="btn block ghost" href="#/tournage/${b.id}/lire">📖 Relire ce qui est déjà écrit</a>` : ""}
      ${etagere(finis)}
      <div class="spacer"></div><button class="btn block ghost small" id="stop" style="color:#f08a7f;border-color:#7a151c">Abandonner ce tournage</button>`,
    mount(root) {
      $$("[data-lock]", root).forEach((x) => (x.onclick = () => { sfx.tap(); toast(+x.dataset.lock === b.open + 1 ? (act.ok ? `Encore ${pl(m, "partie")} à jouer pour l'ouvrir.` : `Écrivez d'abord la scène ${reste}.`) : "Une scène à la fois : c'est le métier !"); }));
      $("#edit", root).onclick = () => editer(b);
      $("#stop", root).onclick = async () => {
        if (!(await confirmBox(`<h3>Abandonner « ${esc(b.titre)} » ?</h3><p>${n || total(b) ? "Vos scènes déjà écrites seront rangées dans votre carnet : rien ne sera perdu." : "Le film sera retiré de l'affiche."}</p>`, "Abandonner"))) return;
        const t = b.scenes.map((s, i) => (s.text.trim() ? `${SCENES[i].t}\n\n${s.text.trim()}` : "")).filter(Boolean).join("\n\n");
        if (t) addToCarnet({ type: "nouvelle", title: b.titre, prompt: `Tournage interrompu (${genre(b.genre).nom}).`, text: t });
        S.tournage.books = S.tournage.books.filter((x) => x !== b); S.tournage.cur = null; save(); refaire();
      };
    },
  };
}
const etagere = (l) => l.length ? `<h2 class="section">Ma bibliothèque</h2><div class="etagere">${l.map((b) => `<a href="#/tournage/${b.id}/lire" aria-label="Lire ${esc(b.titre)}">${affiche(b, "mini")}<span class="small muted">${fmtDate(b.fin)}</span></a>`).join("")}</div>` : "";

async function editer(b) {
  const p = modal(`<h3>L'affiche du film</h3><label class="lbl" for="mt">Titre</label><input id="mt" type="text" maxlength="60" value="${esc(b.titre)}"><label class="lbl" for="ma">Auteur (ou nom de plume)</label><input id="ma" type="text" maxlength="40" value="${esc(b.auteur)}"><label class="lbl" for="md">Dédicace (facultatif)</label><input id="md" type="text" maxlength="140" value="${esc(b.dedicace)}" placeholder="À…">`, [{ label: "Enregistrer", value: true }, { label: "Annuler", value: false, cls: "ghost paperghost" }]);
  const v = { titre: b.titre, auteur: b.auteur, dedicace: b.dedicace };
  [["#mt", "titre"], ["#ma", "auteur"], ["#md", "dedicace"]].forEach(([q, k]) => ($(".overlay " + q).oninput = (e) => (v[k] = e.target.value.trim())));
  if (await p) { b.titre = v.titre || b.titre; b.auteur = v.auteur || b.auteur; b.dedicace = v.dedicace; save(); refaire(); }
}

// ---------- Nouveau film
function nouveau() {
  if (film()) return { html: "", mount() { go("#/tournage"); } };
  return {
    html: `${topbar("Un nouveau film", { back: "#/tournage" })}
      <h2 class="section" style="margin-top:6px">1 · Choisissez un genre</h2>
      <div class="genres">${GENRES.map((g) => `<button class="genre" data-g="${g.id}" style="--c1:${g.c1};--c2:${g.c2}"><span class="i">${g.icon}</span><b>${g.nom}</b><small>${g.desc}</small></button>`).join("")}</div>
      <h2 class="section">2 · Préparez l'affiche</h2>
      <div class="paper"><label class="lbl" for="t" style="margin-top:0">Titre provisoire (facultatif)</label><input id="t" type="text" maxlength="60" placeholder="Vous pourrez le changer plus tard">
      <label class="lbl" for="a">Auteur, ou nom de plume</label><input id="a" type="text" maxlength="40" value="Laurent"></div>
      <div class="spacer"></div><button class="btn block velvet" id="ok" disabled>Silence… moteur… ça tourne !</button>`,
    mount(root) {
      let g = null;
      $$(".genre", root).forEach((x) => (x.onclick = () => { g = x.dataset.g; sfx.tap(); $$(".genre", root).forEach((y) => y.classList.toggle("on", y === x)); $("#ok", root).disabled = false; }));
      $("#ok", root).onclick = () => { const b = nouveauFilm(g, $("#t", root).value.trim(), $("#a", root).value.trim()); sfx.projector(14); go(`#/tournage/${b.id}/scene/0`); };
    },
  };
}

// ---------- Une scène
function scene(id, i) {
  i = +i; const b = livre(id);
  if (!b || i > b.open) return { html: "", mount() { go("#/tournage"); } };
  const s = b.scenes[i], retour = b.fin ? `#/tournage/${id}/lire` : "#/tournage";
  return {
    html: `${topbar(`Scène ${i + 1} · ${SCENES[i].t}`, { back: retour })}
      <div class="clapbox"><div class="stripes"></div><div class="in"><small>${genre(b.genre).nom} · scène ${i + 1} sur ${NOMBRE}</small><p>${esc(consigne(b, i))}</p></div></div>
      ${s.ing.length ? `<div class="small muted" style="margin:14px 2px 6px">À placer dans la scène (touchez pour cocher) :</div><div class="ings">${s.ing.map((g, k) => `<button class="ing ${g.ok ? "ok" : ""}" data-k="${k}" aria-pressed="${g.ok}"><span class="i">${TYPES[g.t].icon}</span><span><small>${TYPES[g.t].nom}</small>${esc(g.x)}</span><span class="v">${g.ok ? "✔" : ""}</span></button>`).join("")}</div>` : ""}
      <div class="paper" style="margin-top:14px">
        <label class="lbl" for="st" style="margin-top:0">Titre de la scène (facultatif)</label><input id="st" type="text" maxlength="60" value="${esc(s.titre || "")}" placeholder="${esc(SCENES[i].t)}">
        <label class="lbl" for="x">Votre texte</label><textarea id="x" class="lined" placeholder="Cinq lignes ou deux pages : c'est vous l'auteur.">${esc(s.text)}</textarea>
        <div class="row small muted" style="justify-content:space-between"><span id="wc"></span><span id="etat">Enregistrement automatique</span></div>
      </div>
      <div class="spacer"></div>
      <div class="stack"><button class="btn block velvet" id="ok">${s.ok ? "Enregistrer" : "Coupez ! C'est dans la boîte"}</button>
      <div class="row"><button class="btn ghost small" id="aide">💡 Je sèche</button>${i > 0 ? `<button class="btn ghost small" id="avant">📖 Scène précédente</button>` : ""}</div></div>`,
    mount(root) {
      const x = $("#x", root); let t;
      const compte = () => { const n = words(x.value); $("#wc", root).textContent = `${pl(n, "mot")}${n < MINI && !s.ok ? ` · ${MINI} minimum` : ""}`; };
      const garder = () => { s.text = x.value; s.titre = $("#st", root).value.trim(); save(); $("#etat", root).textContent = "Enregistré ✓"; };
      const plusTard = () => { compte(); $("#etat", root).textContent = "…"; clearTimeout(t); t = setTimeout(garder, 350); };
      x.oninput = plusTard; $("#st", root).oninput = plusTard; compte();
      const cacher = () => document.hidden && garder(); document.addEventListener("visibilitychange", cacher);
      $$(".ing", root).forEach((e) => (e.onclick = () => { const g = s.ing[+e.dataset.k]; g.ok = !g.ok; save(); sfx.tap(); e.classList.toggle("ok", g.ok); e.setAttribute("aria-pressed", g.ok); $(".v", e).textContent = g.ok ? "✔" : ""; }));
      let ka = Math.floor(Math.random() * 3);
      $("#aide", root).onclick = () => { ka = (ka + 1) % 3; modal(`<h3>Une première phrase ?</h3><p class="typewriter" style="font-size:1.15rem">${esc(SCENES[i].aide[ka])}</p><p class="muted small" style="margin-bottom:0">Ou bien : fermez les yeux, imaginez le premier plan, et décrivez ce que voit la caméra.</p>`, [{ label: "Ça vient, ça vient…", value: 1 }]); };
      const av = $("#avant", root); if (av) av.onclick = () => modal(`<h3>${esc(b.scenes[i - 1].titre || SCENES[i - 1].t)}</h3><div style="white-space:pre-wrap">${esc(b.scenes[i - 1].text)}</div>`);
      $("#ok", root).onclick = async () => {
        clearTimeout(t); garder();
        const n = words(x.value);
        if (n < MINI) { sfx.fail(); return toast(`Encore ${pl(MINI - n, "mot")} et la scène est dans la boîte.`); }
        if (s.ok) { toast("Scène enregistrée."); return go(retour); }
        s.ok = true; save(); sfx.fanfare(); confetti(30); addTickets(15, "scène"); checkTrophies();
        if (i === NOMBRE - 1) { await modal(`<div class="center"><div style="font-size:3rem">🎞️</div><h3>Dernière scène en boîte !</h3></div><p>Dix scènes, ${pl(total(b), "mot")}, un seul auteur. Il est temps de monter le film.</p>`, [{ label: "Clap de fin", value: 1, cls: "velvet" }]); return go(`#/tournage/${id}/clap`); }
        if (avancer(b)) { const v = await modal(`<div class="center"><div style="font-size:3rem">🎬</div><h3>Scène ${i + 1} en boîte !</h3></div><p>Vous aviez déjà joué assez de parties : la scène ${i + 2} est ouverte.</p>`, [{ label: "Enchaîner", value: 1 }, { label: "Faire une pause", value: 0, cls: "ghost" }]); return go(v ? `#/tournage/${id}/scene/${i + 1}` : "#/tournage"); }
        const v = await modal(`<div class="center"><div style="font-size:3rem">🎬</div><h3>Scène ${i + 1} en boîte !</h3></div><p>${pick(BRAVO)}</p><p>Encore <b>${pl(manque(b), "partie")}</b> à jouer pour ouvrir la scène ${i + 2}.</p>`, [{ label: "🎲 Aller jouer", value: 1 }, { label: "Voir le plan de tournage", value: 0, cls: "ghost" }]);
        go(v ? "#/jeux" : "#/tournage");
      };
      return () => { clearTimeout(t); s.text = x.value; s.titre = $("#st", root).value.trim(); save(); document.removeEventListener("visibilitychange", cacher); };
    },
  };
}

// ---------- Clap de fin
function clap(id) {
  const b = livre(id); if (!b || faites(b) < NOMBRE) return { html: "", mount() { go("#/tournage"); } };
  if (b.fin) return { html: "", mount() { go(`#/tournage/${id}/lire`); } };
  return {
    html: `${topbar("Clap de fin", { back: "#/tournage" })}
      <div id="aff" style="max-width:220px;margin:0 auto 16px">${affiche(b)}</div>
      <div class="paper"><label class="lbl" for="t" style="margin-top:0">Titre définitif</label><input id="t" type="text" maxlength="60" value="${esc(b.titre)}">
      <label class="lbl" for="a">Auteur</label><input id="a" type="text" maxlength="40" value="${esc(b.auteur)}">
      <label class="lbl" for="d">Dédicace (facultatif)</label><input id="d" type="text" maxlength="140" value="${esc(b.dedicace)}" placeholder="À…"></div>
      <div class="spacer"></div><button class="btn block velvet" id="ok">📕 Imprimer le livre</button>
      <p class="small muted center">Vous pourrez encore corriger vos scènes après.</p>`,
    mount(root) {
      const maj = () => { b.titre = $("#t", root).value.trim() || "Sans titre"; b.auteur = $("#a", root).value.trim() || "Laurent"; b.dedicace = $("#d", root).value.trim(); save(); $("#aff", root).innerHTML = affiche(b); };
      ["#t", "#a", "#d"].forEach((q) => ($(q, root).oninput = maj));
      $("#ok", root).onclick = async () => {
        maj(); b.fin = Date.now(); S.tournage.cur = null; save(); sfx.fanfare(); confetti(110);
        addTickets(80, "nouvelle"); checkTrophies();
        await modal(`<div class="center"><div style="font-size:3.4rem">📕</div><div class="ribbon">Première mondiale</div><h3>« ${esc(b.titre)} »</h3></div><p>Votre nouvelle est terminée et rangée dans votre bibliothèque. Toute la famille réclame une lecture publique.</p>`, [{ label: "Ouvrir le livre", value: 1, cls: "velvet" }]);
        go(`#/tournage/${id}/lire`);
      };
    },
  };
}

// ---------- Le livre à feuilleter
function lire(id) {
  const b = livre(id); if (!b) return { html: "", mount() { go("#/tournage"); } };
  const pars = (t) => t.split(/\n+/).filter((p) => p.trim()).map((p) => `<p>${esc(typo(p.trim()))}</p>`).join("");
  const ecrites = b.scenes.map((s, i) => [s, i]).filter(([s]) => s.text.trim());
  const vus = b.scenes.flatMap((s) => s.ing).filter((g) => g.t === "perso" && g.ok).map((g) => esc(g.x));
  return {
    html: `${topbar(b.fin ? "Ma bibliothèque" : "Relecture", { back: "#/tournage" })}
      <div class="livre" id="livre"><div class="flux" id="flux">
        <section class="p-couv">${affiche(b, "pleine")}</section>
        ${b.dedicace ? `<section class="p-centre"><p><i>${esc(b.dedicace)}</i></p></section>` : ""}
        ${ecrites.map(([s, i]) => `<section class="p-ch"><div class="n">Scène ${i + 1}</div><h3>${esc(s.titre || SCENES[i].t)}</h3>${pars(s.text)}</section>`).join("")}
        ${b.fin ? `<section class="p-centre gen"><small>Écrit et réalisé par</small><b>${esc(b.auteur)}</b>${vus.length ? `<small>Avec</small><i>${vus.slice(0, 5).join(",<br>")}</i>` : ""}<small>Producteur</small><i>Julien, le neveu</i><div class="fin">FIN</div></section>` : ""}
      </div></div>
      <div class="row tourne"><button class="iconbtn" id="av" aria-label="Page précédente">‹</button><span id="pg" class="small muted" style="flex:1;text-align:center"></span><button class="iconbtn" id="ap" aria-label="Page suivante">›</button></div>
      <div class="spacer"></div>
      <div class="stack">${b.fin ? `<button class="btn block" id="pdf">📄 Créer le PDF</button>` : ""}
      <div class="row"><button class="btn ghost small" id="txt">📤 Partager le texte</button>${b.fin ? `<button class="btn ghost small" id="corr">✏️ Corriger</button>` : ""}</div>
      ${b.fin ? `<button class="btn block ghost small" id="sup" style="color:#f08a7f;border-color:#7a151c">Retirer de la bibliothèque</button>` : ""}</div>`,
    mount(root) {
      const L = $("#livre", root), X = $("#flux", root); let p = 0, n = 1, pas = 1;
      const mesurer = () => { const w = L.clientWidth; X.style.columnWidth = w + "px"; pas = w; n = Math.max(1, Math.round(X.scrollWidth / w)); aller(Math.min(p, n - 1), false); };
      const aller = (k, son = true) => { k = Math.max(0, Math.min(n - 1, k)); if (son && k !== p) sfx.whoosh(); p = k; X.style.transform = `translateX(${-p * pas}px)`; $("#pg", root).textContent = p ? `Page ${p + 1} sur ${n}` : "Couverture"; $("#av", root).disabled = p === 0; $("#ap", root).disabled = p === n - 1; };
      mesurer(); document.fonts?.ready.then(() => X.isConnected && mesurer());
      $("#av", root).onclick = () => aller(p - 1); $("#ap", root).onclick = () => aller(p + 1);
      let x0 = null; L.onpointerdown = (e) => { x0 = e.clientX; };
      L.onpointerup = (e) => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) aller(p + (d < 0 ? 1 : -1)); else { const r = L.getBoundingClientRect(); aller(p + (e.clientX - r.left > r.width / 2 ? 1 : -1)); } };
      const tl = (e) => { if (e.key === "ArrowRight") aller(p + 1); if (e.key === "ArrowLeft") aller(p - 1); };
      addEventListener("keydown", tl); addEventListener("resize", mesurer);
      $("#txt", root).onclick = () => shareText(b.titre, `${b.titre.toUpperCase()}\n${b.auteur}\n${b.dedicace ? `\n${b.dedicace}\n` : ""}\n${ecrites.map(([s, i]) => `${i + 1}. ${s.titre || SCENES[i].t}\n\n${s.text.trim()}`).join("\n\n\n")}${b.fin ? "\n\nFIN" : ""}`);
      const pdf = $("#pdf", root);
      if (pdf) pdf.onclick = async () => {
        pdf.disabled = true; pdf.textContent = "Impression en cours…";
        try {
          const { livrePDF } = await import("../pdf.js");
          const blob = await livrePDF(b), nom = (b.titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "nouvelle") + ".pdf";
          const f = new File([blob], nom, { type: "application/pdf" });
          const v = await modal(`<div class="center"><div style="font-size:3rem">📄</div><h3>Votre livre est prêt !</h3></div><p>Un PDF au format A5, à garder, à envoyer ou à imprimer.</p>`, [...(navigator.canShare?.({ files: [f] }) ? [{ label: "📤 Envoyer à quelqu'un", value: "envoi" }] : []), { label: "💾 Enregistrer sur l'appareil", value: "garde", cls: "velvet" }, { label: "Fermer", value: null, cls: "ghost" }]);
          if (v === "envoi") await navigator.share({ files: [f], title: b.titre }).catch((e) => { if (e.name !== "AbortError") throw e; });
          if (v === "garde") { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); toast("Le livre est dans vos téléchargements."); }
        } catch (e) { console.warn(e); toast("Le PDF n'a pas pu être créé. Réessayez dans un instant."); }
        pdf.disabled = false; pdf.textContent = "📄 Créer le PDF";
      };
      const corr = $("#corr", root);
      if (corr) corr.onclick = async () => { const v = await modal(`<h3>Que voulez-vous corriger ?</h3>`, [{ label: "L'affiche et la dédicace", value: "aff", cls: "small" }, ...SCENES.map((s, i) => ({ label: `${i + 1}. ${esc(b.scenes[i].titre || s.t)}`, value: i, cls: "ghost small" })), { label: "Annuler", value: null, cls: "small wood" }]); if (v === "aff") editer(b); else if (v != null) go(`#/tournage/${id}/scene/${v}`); };
      const sup = $("#sup", root);
      if (sup) sup.onclick = async () => { if (await confirmBox(`<h3>Retirer « ${esc(b.titre)} » ?</h3><p>La nouvelle sera définitivement effacée. Pensez à créer le PDF avant !</p>`, "Effacer")) { S.tournage.books = S.tournage.books.filter((z) => z !== b); save(); go("#/tournage"); } };
      return () => { removeEventListener("keydown", tl); removeEventListener("resize", mesurer); };
    },
  };
}

export const tournageRoutes = [
  [/^\/tournage$/, hub], [/^\/tournage\/nouveau$/, nouveau],
  [/^\/tournage\/(f\w+)\/scene\/(\d)$/, scene], [/^\/tournage\/(f\w+)\/clap$/, clap], [/^\/tournage\/(f\w+)\/lire$/, lire],
];

// Carte de l'accueil
export function carteAccueil() {
  const b = film(), finis = S.tournage.books.filter((x) => x.fin).length;
  let k = "LE TOURNAGE", h = finis ? "Écrivez une nouvelle histoire" : "Écrivez votre propre nouvelle", s = finis ? `📚 ${pl(finis, "livre")} dans votre bibliothèque` : "10 scènes à débloquer en jouant, un vrai livre à la fin", p = 0;
  if (b) {
    const n = faites(b), m = manque(b); p = n / NOMBRE; k = `LE TOURNAGE · ${genre(b.genre).nom.toUpperCase()}`; h = esc(b.titre);
    s = n === NOMBRE ? "🎞️ Tout est en boîte : clap de fin !" : !b.scenes[b.open].ok ? `✍️ Scène ${b.open + 1} à écrire : ${SCENES[b.open].t}` : `🎲 Encore ${pl(m, "partie")} avant la scène ${b.open + 2}`;
  }
  return `<a class="film-card" href="#/tournage" data-sfx="projector"><div class="perf"></div><div class="in"><div class="i">${b ? genre(b.genre).icon : "🎬"}</div><div style="flex:1;min-width:0"><div class="k">${k}</div><div class="h">${h}</div><div class="small">${s}</div>${b ? `<div style="margin-top:8px">${filmbar(p)}</div>` : ""}</div></div><div class="perf"></div></a>`;
}
