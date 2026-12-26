import { S, save, TROPHIES, RANKS, rank, rankIndex, nextRank, completion, pct, exportState, importState, resetAll, checkTrophies, addToCarnet } from "../store.js";
import { topbar, esc, $, $$, filmbar, modal, toast, confirmBox, shareText, fmtDate, words, go, ICON, setSound, install, confetti } from "../ui.js";
import { sfx, unlock } from "../sound.js";
import { ficheHTML } from "../frebugue.js";
import { QUESTIONS } from "../data/quiz.js";
import { DEVINETTES } from "../data/devinettes.js";

// ---------------- Ouverture ----------------
const dejaInstallee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const aideInstallation = () => modal(/iPhone|iPad/.test(navigator.userAgent)
  ? `<h3>Installer Mon Oncle</h3><p>Dans Safari, touche le bouton <b>Partager</b>, puis <b>Sur l'écran d'accueil</b>.</p>`
  : `<h3>Installer Mon Oncle</h3><p>Dans Chrome, touche le menu <b>⋮</b> en haut à droite, puis <b>Ajouter à l'écran d'accueil</b> ou <b>Installer l'application</b>.</p><p class="small muted">Si l'icône Mon Oncle est déjà sur ton téléphone, c'est que tout est prêt.</p>`, [{ label: "Compris", value: true }]);

export function introScreen() {
  return {
    html: `<div class="intro" id="intro">
      <button class="admit" id="admit"><div class="sm">Ticket d'entrée · séance unique</div><div class="big">ADMIT ONE</div><div class="sm">Nom du spectateur : Laurent</div><div class="sm" style="font-style:normal;margin-top:10px">👆 Touchez pour entrer</div></button>
    </div>`,
    mount(root) {
      const box = $("#intro", root);
      let timers = [], done = false, sweep = null, arreter = null;
      const later = (fn, ms) => timers.push(setTimeout(fn, ms));
      const finish = () => {
        if (done) return; done = true; timers.forEach(clearTimeout); clearInterval(sweep);
        lettre();
      };
      // Dernier carton : le mot de Julien et l'installation (aussi atteint avec « Passer »)
      const entrer = () => { S.introSeen = true; save(); sfx.projector(8); checkTrophies(); go("#/"); };
      const lettre = () => {
        box.classList.add("defile"); box.scrollTop = 0;
        box.innerHTML = `<div class="lettre"><div class="paper"><h2>Joyeux Noël, mon oncle !</h2>
          <p>Voici ton cadeau : un petit cinéma de quartier qui tient dans la poche, fabriqué rien que pour toi.</p>
          <p>Au programme : des quiz, des jeux, des devinettes, des mots qui n'existent pas (encore), et même une nouvelle à écrire, scène après scène.</p>
          <p>Prends ton ticket, installe-toi bien : la séance dure aussi longtemps que tu veux.</p>
          <p class="sig">— Julien</p></div>
          <div class="stack" id="choix"></div></div>`;
        const choix = $("#choix", box);
        const boutonEntrer = (cls, label) => { choix.insertAdjacentHTML("beforeend", `<button class="btn block ${cls}" id="enter">${label}</button>`); $("#enter", choix).onclick = entrer; };
        if (dejaInstallee()) return boutonEntrer("", "Entrer dans la salle");
        choix.innerHTML = `<button class="btn block" id="inst">📲 Installer l'application</button><p class="small muted center">Elle aura son icône sur ton téléphone et marchera même sans Internet.</p>`;
        boutonEntrer("ghost", "Entrer sans installer");
        arreter = brancherInstallation($("#inst", choix), () => {
          S.introSeen = true; save(); // l'app installée s'ouvrira directement dans le hall
          choix.innerHTML = `<p class="center">🎉 C'est parti ! L'icône <b>Mon Oncle</b> arrive sur ton écran d'accueil dans quelques instants.</p>`;
          boutonEntrer("", "Entrer dans la salle");
        });
      };
      $("#admit", root).onclick = () => {
        unlock(); sfx.projector(30);
        box.innerHTML = `<div class="leader flicker"><div class="cross-h"></div><div class="cross-v"></div><div class="num" id="num">3</div></div><button class="skip" id="skip">Passer ›</button>`;
        $("#skip", root).onclick = finish;
        const leader = $(".leader", root);
        let a = 0; sweep = setInterval(() => { a = (a + 12) % 360; leader?.style.setProperty("--a", a + "deg"); }, 22);
        later(() => { $("#num", root).textContent = "2"; sfx.beep(); }, 1000);
        later(() => { $("#num", root).textContent = "1"; sfx.beep(); }, 2000);
        later(() => {
          clearInterval(sweep); sfx.whoosh();
          box.innerHTML = `<div class="title-card"><div class="k">Une production</div><div class="deco" style="font-size:2.4rem;color:#f5dc9c;letter-spacing:.12em;margin:6px 0">JULIEN</div><div class="k">présente</div></div><button class="skip" id="skip">Passer ›</button>`;
          $("#skip", root).onclick = finish;
        }, 3000);
        later(() => {
          sfx.fanfare();
          box.innerHTML = `<div class="title-card"><div class="big">Mon Oncle</div><div class="k">un film en Technicolor, en Cinémascope et en néologismes</div></div><button class="skip" id="skip">Passer ›</button>`;
          $("#skip", root).onclick = finish;
        }, 6000);
        later(() => {
          box.innerHTML = `<div><div class="dedicace">« Pour mon oncle, cultivé, passionné, et un peu fou. »<div class="sig">— Julien</div></div><div class="spacer"></div><div class="spacer"></div><button class="btn" id="enter">Continuer</button></div>`;
          $("#enter", root).onclick = finish;
        }, 9500);
      };
      return () => { timers.forEach(clearTimeout); clearInterval(sweep); arreter?.(); };
    },
  };
}

// Chrome n'autorise l'installation qu'après environ 30 s passées sur la page : on patiente au lieu d'afficher une notice.
function brancherInstallation(btn, onOk) {
  const LABEL = btn.textContent;
  let tic = null;
  const stop = () => { clearInterval(tic); tic = null; document.removeEventListener("installable", pret); };
  const repos = (label) => { stop(); btn.disabled = false; btn.textContent = label; };
  const lancer = async () => {
    const p = install.prompt; install.prompt = null;
    try {
      p.prompt(); const { outcome } = await p.userChoice;
      if (outcome === "accepted") { stop(); onOk(); } else repos(LABEL);
    } catch { repos(LABEL); aideInstallation(); }
  };
  // La fenêtre de Chrome exige un toucher récent ; sinon le bouton redevient actif et un toucher suffit
  function pret() { repos("📲 C'est prêt : installer !"); if (navigator.userActivation?.isActive) lancer(); }
  btn.onclick = async () => {
    if (install.prompt) return lancer();
    if (!("onbeforeinstallprompt" in window)) {
      if (!/Android/.test(navigator.userAgent)) return aideInstallation();
      if (await modal("<h3>Direction Chrome</h3><p>Ce navigateur ne sait pas installer l'application. Ouvre-la dans Chrome, et le bouton fera le reste.</p>", [{ label: "Ouvrir dans Chrome", value: true }, { label: "Plus tard", value: false, cls: "ghost" }]))
        location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
      return;
    }
    btn.disabled = true;
    const apps = await navigator.getInstalledRelatedApps?.().catch(() => []);
    if (apps?.length) { repos(LABEL); return modal("<h3>Déjà installée !</h3><p>L'icône <b>Mon Oncle</b> est sur ton téléphone : ouvre l'application depuis là.</p>", [{ label: "Compris", value: true }]); }
    if (install.prompt) return repos("📲 C'est prêt : installer !");
    const fin = Math.max(performance.now(), 30000), abandon = fin + 15000;
    const maj = () => {
      if (performance.now() > abandon) { repos(LABEL); return aideInstallation(); }
      const s = Math.ceil((fin - performance.now()) / 1000);
      btn.textContent = s > 0 ? `⏳ Installation prête dans ${s} s` : "⏳ Encore un instant…";
    };
    document.addEventListener("installable", pret); tic = setInterval(maj, 500); maj();
  };
  return stop;
}

// ---------------- Carnet ----------------
const TYPE = { defi: ["🤠", "Défi d'écriture"], pitch: ["🎰", "Pitch absurde"], cadavre: ["🃏", "Cadavre exquis"], nouvelle: ["🎬", "Tournage interrompu"], libre: ["📝", "Page libre"] };
function carnet() {
  return {
    html: `${topbar("Mon carnet")}
      <button class="btn block" id="new">📝 Nouvelle page blanche</button>
      <div class="spacer"></div>
      ${S.carnet.length ? S.carnet.map((e) => `<a class="list-btn" href="#/carnet/${e.id}"><span class="ico">${TYPE[e.type]?.[0] || "📝"}</span><span class="grow"><span class="t">${esc(e.title)}</span><span class="s">${TYPE[e.type]?.[1] || ""} · ${fmtDate(e.updated || e.date)} · ${words(e.text)} mots</span></span></a>`).join("")
        : `<div class="paper center"><div style="font-size:2.6rem">📓</div><p>Votre carnet est vide pour le moment.</p><p class="muted">Les défis d'écriture, les pitchs absurdes et les cadavres exquis viendront s'y ranger tout seuls.</p></div>`}`,
    mount(root) {
      $("#new", root).onclick = () => { const e = addToCarnet({ type: "libre", title: "Page libre", prompt: "", text: "" }); go(`#/carnet/${e.id}`); };
    },
  };
}
function carnetEntry(id) {
  const e = S.carnet.find((x) => x.id === id); if (!e) return { html: "", mount() { go("#/carnet"); } };
  return {
    html: `${topbar(TYPE[e.type]?.[1] || "Carnet", { back: "#/carnet" })}
      ${e.prompt ? `<div class="card small" style="font-style:italic">${esc(e.prompt)}</div><div class="spacer"></div>` : ""}
      <div class="paper">
        <input id="t" type="text" value="${esc(e.title)}" maxlength="80" style="font-weight:700;font-size:1.1rem">
        <div class="spacer"></div>
        <textarea id="x" class="lined">${esc(e.text)}</textarea>
        <div class="small muted" id="info">Écrit le ${fmtDate(e.date)} · enregistrement automatique</div>
      </div>
      <div class="spacer"></div>
      <div class="stack"><button class="btn block" id="share">📤 Partager ce texte</button>
      <div class="row"><button class="btn ghost" id="copy">Copier</button><button class="btn ghost" id="del">Supprimer</button></div></div>`,
    mount(root) {
      let t;
      const persist = () => { e.title = $("#t", root).value.trim() || "Sans titre"; e.text = $("#x", root).value; e.updated = Date.now(); save(); $("#info", root).textContent = `Enregistré · ${words(e.text)} mots`; };
      const deb = () => { clearTimeout(t); t = setTimeout(persist, 400); };
      $("#t", root).oninput = deb; $("#x", root).oninput = deb;
      $("#share", root).onclick = () => { persist(); shareText(e.title, `${e.title}\n\n${e.text}`); };
      $("#copy", root).onclick = async () => { persist(); try { await navigator.clipboard.writeText(`${e.title}\n\n${e.text}`); toast("Copié !"); } catch { toast("Copie impossible ici."); } };
      $("#del", root).onclick = async () => { if (await confirmBox(`<h3>Supprimer ce texte ?</h3><p>« ${esc(e.title)} » sera définitivement effacé.</p>`, "Supprimer")) { S.carnet = S.carnet.filter((x) => x.id !== id); save(); go("#/carnet"); } };
      if (!e.text) $("#x", root).focus();
      return () => { clearTimeout(t); if (S.carnet.includes(e)) { if (!e.text.trim() && e.type === "libre" && e.title === "Page libre") { S.carnet = S.carnet.filter((x) => x !== e); } save(); } };
    },
  };
}

// ---------------- Vitrine ----------------
function vitrine() {
  const got = Object.keys(S.trophies).length;
  return {
    html: `${topbar("La vitrine")}
      <p class="muted center">${got} trophée${got > 1 ? "s" : ""} sur ${TROPHIES.length}${S.freb.trace ? "" : " · certains sont secrets…"}</p>
      <div class="trophies">${TROPHIES.map((t) => {
        const on = !!S.trophies[t.id];
        if (t.secret && !on) return `<button class="trophy off secret" data-id="${t.id}"><div class="m">❓</div><div class="t">Trophée secret</div></button>`;
        return `<button class="trophy ${on ? "on" : "off"}" data-id="${t.id}"><div class="m">${t.m}</div><div class="t">${esc(t.t)}</div></button>`;
      }).join("")}</div>
      ${S.freb.trace ? `<div class="spacer"></div><a class="btn block wood" href="#/frebugue">🐾 Fiche du Frébugue${S.freb.found ? "" : " (incomplète)"}</a>` : ""}`,
    mount(root) {
      $$(".trophy", root).forEach((b) => (b.onclick = () => {
        const t = TROPHIES.find((x) => x.id === b.dataset.id); const on = S.trophies[t.id];
        sfx.tap();
        if (t.secret && !on) return modal(`<div class="trophy-pop"><div class="medal">❓</div><h3>Trophée secret</h3><p>Personne ne sait comment l'obtenir. Enfin… presque personne.</p></div>`);
        modal(`<div class="trophy-pop"><div class="label">${on ? `Obtenu le ${fmtDate(on)}` : "Pas encore obtenu"}</div><div class="medal" style="${on ? "" : "filter:grayscale(1);opacity:.5"}">${t.m}</div><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p></div>`);
      }));
    },
  };
}

// ---------------- Progression ----------------
function progression() {
  const c = completion(), r = rank(), ri = rankIndex(), nx = nextRank();
  const solvedDev = Object.keys(S.dev.solved).length;
  const R = 52, C = 2 * Math.PI * R;
  const row = (label, p, href) => `<a href="${href}" style="display:block;text-decoration:none;color:inherit;margin-bottom:12px"><div class="row" style="justify-content:space-between"><span>${label}</span><b class="gold">${pct(p)} %</b></div>${filmbar(p)}</a>`;
  return {
    html: `${topbar("Progression")}
      <div class="card center">
        <svg viewBox="0 0 140 140" width="170" height="170" style="display:block;margin:0 auto">
          <circle cx="70" cy="70" r="${R}" fill="none" stroke="#2b1d14" stroke-width="16"/>
          <circle cx="70" cy="70" r="${R}" fill="none" stroke="url(#gp)" stroke-width="16" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - c.global)}" transform="rotate(-90 70 70)" stroke-linecap="round"/>
          <defs><linearGradient id="gp"><stop offset="0" stop-color="#f5dc9c"/><stop offset="1" stop-color="#b5843a"/></linearGradient></defs>
          ${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${70 + 26 * Math.cos(a * Math.PI / 180)}" cy="${70 + 26 * Math.sin(a * Math.PI / 180)}" r="6" fill="#1a110c" stroke="#9a7330"/>`).join("")}
          <text x="70" y="76" text-anchor="middle" font-family="Limelight" font-size="22" fill="#f5dc9c">${pct(c.global)}%</text>
        </svg>
        <div class="deco gold" style="font-size:1.1rem">du film déjà vu</div>
      </div>
      <h2 class="section">Par rubrique</h2>
      <div class="card">
        ${row("🎬 Le tournage", c.tournage, "#/tournage")}${row("🎟️ Quiz", c.quiz, "#/quiz")}${row("🎞️ Jeux", c.jeux, "#/jeux")}${row("❔ Devinettes", c.devinettes, "#/devinettes")}${row("📖 Dictionnaire", c.dico, "#/dico")}${row("🤠 Défis d'écriture", c.defis, "#/defis")}
      </div>
      <h2 class="section">Carrière</h2>
      <div class="card">${RANKS.map((x, i) => `<div class="row" style="padding:6px 0;opacity:${i <= ri ? 1 : .45}"><span style="font-size:1.4rem;width:32px">${x.icon}</span><span style="flex:1"><b class="${i === ri ? "gold" : ""}">${x.name}</b><br><span class="small muted">${x.min} tickets</span></span>${i < ri ? "✓" : i === ri ? "◀" : ""}</div>`).join("")}
        ${nx ? `<p class="small muted center">Encore ${nx.min - S.tickets} tickets pour devenir ${nx.name}.</p>` : ""}</div>
      <h2 class="section">Statistiques</h2>
      <div class="grid2">
        ${[["🎟️", S.tickets, "tickets"], ["✅", S.quiz.correct, "bonnes réponses"], ["❔", solvedDev, "devinettes résolues"], ["✒️", S.dico.mine.length, "mots inventés"], ["📝", S.carnet.length, "textes au carnet"], ["📕", S.tournage.books.filter((b) => b.fin).length, "nouvelles terminées"], ["🎲", S.tournage.parties, "parties jouées"], ["🎞️", S.daily.best, "jours de série (record)"], ["💰", S.quiz.millionBest, "meilleur palier au Million"], ["🏆", Object.keys(S.trophies).length, "trophées"]]
          .map(([i, v, l]) => `<div class="card center" style="margin:0"><div style="font-size:1.4rem">${i}</div><div class="deco gold" style="font-size:1.6rem">${v}</div><div class="small muted">${l}</div></div>`).join("")}
      </div>`,
  };
}

// ---------------- Réglages ----------------
function reglages() {
  return {
    html: `${topbar("Réglages")}
      <div class="card">
        <div class="row" style="justify-content:space-between"><span>🔊 Effets sonores</span><button class="btn small ${S.sound ? "" : "ghost"}" id="snd" style="flex:0 0 auto">${S.sound ? "Activés" : "Coupés"}</button></div>
      </div>
      <h2 class="section">Archives</h2>
      <div class="card">
        <p class="small">Vos textes, mots inventés et votre progression sont rangés <b>sur ce téléphone</b>. Faites une sauvegarde de temps en temps (vous pouvez vous l'envoyer par e-mail) pour ne jamais rien perdre.</p>
        <div class="stack"><button class="btn block" id="exp">💾 Sauvegarder mes archives</button>
        <button class="btn block ghost" id="imp">📂 Restaurer une sauvegarde</button></div>
        <input type="file" id="file" accept=".json,application/json" hidden>
      </div>
      <h2 class="section">La salle</h2>
      <div class="stack">
        <a class="btn block ghost" href="#/intro">🎞️ Revoir l'ouverture</a>
        <a class="btn block ghost" href="#/generique">📜 Voir le générique</a>
        <div id="inst"></div>
      </div>
      <h2 class="section">Zone dangereuse</h2>
      <button class="btn block ghost" id="reset" style="color:#f08a7f;border-color:#7a151c">Tout effacer et recommencer</button>
      <p class="center small muted" style="margin-top:28px">Mon Oncle · version 2.1.1 · Noël 2026<br>Une production Julien, pour Laurent.</p>`,
    mount(root) {
      $("#snd", root).onclick = (e) => { setSound(!S.sound); e.target.textContent = S.sound ? "Activés" : "Coupés"; e.target.classList.toggle("ghost", !S.sound); if (S.sound) sfx.good(); };
      $("#exp", root).onclick = async () => {
        const data = exportState();
        const name = `mon-oncle-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
        const file = new File([data], name, { type: "application/json" });
        S.stats.backup = true; save(); checkTrophies();
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Sauvegarde Mon Oncle", text: "Ma sauvegarde de l'application Mon Oncle" }); return; }
        } catch (e) { if (e.name === "AbortError") return; }
        const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast("Sauvegarde téléchargée dans vos fichiers.");
      };
      $("#imp", root).onclick = () => $("#file", root).click();
      $("#file", root).onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try {
          const obj = JSON.parse(await f.text());
          if (!(await confirmBox(`<h3>Restaurer cette sauvegarde ?</h3><p>Elle contient ${obj.tickets} tickets ${obj.carnet?.length || 0} textes au carnet et ${obj.tournage?.books?.length || 0} nouvelle(s). Les données actuelles seront remplacées.</p>`, "Restaurer"))) return;
          importState(obj); toast("Archives restaurées !"); setTimeout(() => location.reload(), 800);
        } catch { toast("Ce fichier n'est pas une sauvegarde de Mon Oncle."); }
      };
      $("#reset", root).onclick = async () => {
        if (!(await confirmBox(`<h3>Tout effacer ?</h3><p>Tickets, trophées, textes et mots inventés seront perdus. Pensez à sauvegarder d'abord !</p>`, "Oui, tout effacer"))) return;
        if (!(await confirmBox(`<h3>Vraiment, vraiment ?</h3><p>Dernière chance.</p>`, "Effacer définitivement"))) return;
        resetAll(); location.hash = "#/intro"; location.reload();
      };
      if (install.prompt) {
        $("#inst", root).innerHTML = `<button class="btn block velvet">📲 Installer sur l'écran d'accueil</button>`;
        $("#inst button", root).onclick = async () => { install.prompt.prompt(); await install.prompt.userChoice; install.prompt = null; $("#inst", root).innerHTML = ""; };
      }
    },
  };
}

// ---------------- Générique ----------------
function generique() {
  const L = (role, who, what = "") => `<div class="role">${role}</div><div class="who">${who}</div>${what ? `<div class="what">${what}</div>` : ""}`;
  return {
    html: `<div class="credits-wrap"><div class="credits" id="cr">
      <h2>Mon Oncle</h2>
      <div class="what">Une application de Julien, pour Laurent</div>
      ${L("Scénario, dialogues & néologismes", "Julien", "le neveu, complice d'humour et d'écriture")}
      ${L("Dans son propre rôle", "Laurent", "alias « Mon oncle », alias « Dounet », cinéphile, photographe, auteur et un peu fou")}
      ${L("Avec", "Françoise", "la cheffe étoilée — sans odorat, sans rivale, depuis plus de trente ans")}
      ${L("", "Nicolas", "le fils : ingénieur, basketteur, pitre ambulant, 100 % logique")}
      ${L("", "Nicole", "la mère, toujours là pour les autres")}
      ${L("", "Karine", "la petite sœur aimante")}
      ${L("Et le conseil des ministres du dimanche", "Michel, Bruno & Maurice", "dans leur débat politique permanent")}
      ${L("Avec la participation exceptionnelle", S.freb.trace ? "Le Frébugue" : "???", S.freb.trace ? "enfin retrouvé" : "espèce non encore retrouvée")}
      ${L("Le caillou", "Lui-même", "dans le rôle du vestige")}
      ${L("Musique originale", "Un harmonica enrhumé", "et un piano de saloon accordé à peu près")}
      ${L("Remerciements", "Jacques Tati, Michel Audiard, Ennio Morricone", "les frères Lumière, et tous les figurants")}
      ${L("Les maths par la main", "Merci à l'association", "pour tous les jeunes qu'elle aide à compter sur eux-mêmes")}
      <div class="memoriam">À la mémoire de <b>Jean-Claude Tary</b>,<br>qui disait « un joueur de footballeur »,<br>et qui avait raison.</div>
      <div class="memoriam">Et à la mémoire de <b>Franck</b>,<br>toujours élégant, toujours drôle,<br>toujours sur son 31.</div>
      <div class="what">Aucun Frébugue n'a été maltraité pendant le tournage.<br>Aucun n'a été vu non plus.</div>
      <div class="fin">FIN</div>
    </div></div>
    <a class="btn small ghost credits-skip" href="#/">Quitter</a>`,
    mount(root) {
      const cr = $("#cr", root);
      const end = () => { if (!S.stats.generique) { S.stats.generique = true; save(); checkTrophies(); } };
      cr.addEventListener("animationend", end);
      return () => {};
    },
  };
}

// ---------------- Fiche du Frébugue ----------------
function frebugue() {
  if (!S.freb.trace) return { html: "", mount() { go("#/"); } };
  return {
    html: `${topbar("Muséum d'histoire surnaturelle", { back: "#/vitrine" })}${ficheHTML(S.freb.found)}
      ${S.freb.found ? "" : `<div class="spacer"></div><div class="card small center">Les parties noircies seront révélées au rang <b>Légende du 7ᵉ art</b>. Encore ${Math.max(0, RANKS[5].min - S.tickets)} tickets.</div>`}`,
  };
}

export const diversRoutes = [
  [/^\/intro$/, introScreen],
  [/^\/carnet$/, carnet],
  [/^\/carnet\/([\w-]+)$/, carnetEntry],
  [/^\/vitrine$/, vitrine],
  [/^\/progression$/, progression],
  [/^\/reglages$/, reglages],
  [/^\/generique$/, generique],
  [/^\/frebugue$/, frebugue],
];
