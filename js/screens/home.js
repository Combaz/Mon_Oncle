import { S, save, rank, nextRank, rankIndex, completion, pct, dayKey, yesterdayKey, addTickets, checkTrophies } from "../store.js";
import { ICON, ticketsChip, filmbar, esc, $, seeded, shuffle, setSound, install, pick, BRAVO, OUPS } from "../ui.js";
import { sfx } from "../sound.js";
import { footprintAvailable, revealNextClue, PAW } from "../frebugue.js";
import { QUESTIONS, THEMES } from "../data/quiz.js";
import { DEVINETTES } from "../data/devinettes.js";
import { MOTS } from "../data/dico.js";
import { carteAccueil } from "./tournage.js";
import { poserDevinette } from "./devinettes.js";
import { partie } from "../partie.js";

export function homeScreen() {
  const r = rank(), nx = nextRank(), c = completion();
  const prog = nx ? (S.tickets - r.min) / (nx.min - r.min) : 1;
  const today = dayKey();
  const dailyDone = S.daily.last === today;
  const streak = S.daily.last === today || S.daily.last === yesterdayKey() ? S.daily.streak : 0;
  const rub = (href, icon, title, sub, p, extra = "") => `
    <a class="ticket rubrique ${extra}" href="${href}" data-sfx="projector">
      <div class="ico">${icon}</div>
      <div><div class="tk-title">${title}</div><div class="tk-sub">${sub}</div>
      <div class="pct"><span>Complété</span><span>${pct(p)} %</span></div>${filmbar(p)}</div>
    </a>`;

  const html = `
  <div class="row" style="justify-content:space-between;margin-bottom:4px">
    <button class="iconbtn" id="snd" aria-label="Son">${S.sound ? ICON.soundOn : ICON.soundOff}</button>
    ${ticketsChip()}
  </div>
  <section class="marquee">
    <div class="pre">Cinéma de quartier · séances permanentes</div>
    <h1>Mon Oncle</h1>
    <div class="sub">À l'affiche : Laurent</div>
  </section>

  <a class="card rank-card" href="#/progression" style="text-decoration:none;color:inherit;display:flex">
    <div class="star">${ICON.rankStar}</div>
    <div style="flex:1;min-width:0">
      <div class="small muted">Votre rang</div>
      <div class="name">${r.name}</div>
      <div style="margin:6px 0 4px">${filmbar(prog)}</div>
      <div class="small muted">${nx ? `${nx.min - S.tickets} tickets avant « ${nx.name} »` : "Sommet atteint. Respect."}</div>
    </div>
  </a>

  <div style="margin-top:14px">${carteAccueil()}</div>

  <div style="margin-top:12px">
    <a class="daily ${dailyDone ? "done" : ""}" href="#/seance" data-sfx="projector">
      <div class="k">${dailyDone ? "SÉANCE DU JOUR · VUE ✓" : "SÉANCE DU JOUR"}</div>
      <div class="h">${dailyDone ? "Revenez demain pour la suivante" : "3 questions, 1 devinette, 1 néologisme"}</div>
      <div class="small" style="opacity:.85">${streak > 0 ? `🎞️ Série en cours : ${streak} jour${streak > 1 ? "s" : ""}` : "Lancez votre série de séances quotidiennes"}${dailyDone ? "" : " · +15 🎟️"}</div>
    </a>
  </div>

  <h2 class="section">Au programme</h2>
  <div class="grid2">
    ${rub("#/quiz", ICON.clap, "Quiz", "Culture ciné, thèmes & Million", c.quiz)}
    ${rub("#/jeux", ICON.reel, "Jeux", "Observation, mots, répliques…", c.jeux)}
    ${rub("#/devinettes", ICON.sphinx, "Devinettes", "Charades, rébus, énigmes…", c.devinettes)}
    ${rub("#/dico", ICON.book, "Dictionnaire", "Néologismes & vos inventions", c.dico)}
    <a class="ticket rubrique wide west" href="#/defis" data-sfx="bang">
      <div class="ico" style="color:#4a1c0e;width:48px;height:48px">${ICON.star}</div>
      <div style="flex:1"><div class="tk-title">Le Saloon des défis</div><div class="tk-sub">Défis d'écriture : relevez le duel !</div>
      <div class="pct"><span>Complété</span><span>${pct(c.defis)} %</span></div>${filmbar(c.defis)}</div>
    </a>
    <a class="ticket rubrique wide" href="#/carnet" data-sfx="tap">
      <div class="ico" style="width:44px;height:44px">${ICON.note}</div>
      <div style="flex:1"><div class="tk-title">Mon carnet</div><div class="tk-sub">${S.carnet.length ? `${S.carnet.length} texte${S.carnet.length > 1 ? "s" : ""} écrit${S.carnet.length > 1 ? "s" : ""}` : "Tous vos textes, au même endroit"}</div></div>
    </a>
  </div>

  <h2 class="section">Coulisses</h2>
  <div class="grid2">
    <a class="list-btn" href="#/vitrine" style="margin:0"><span class="ico">🏆</span><span class="grow"><span class="t">Vitrine</span><span class="s">${Object.keys(S.trophies).length} trophée${Object.keys(S.trophies).length > 1 ? "s" : ""}</span></span></a>
    <a class="list-btn" href="#/progression" style="margin:0"><span class="ico">📊</span><span class="grow"><span class="t">Progression</span><span class="s">${pct(c.global)} % du film</span></span></a>
    <a class="list-btn" href="#/generique" style="margin:0"><span class="ico">📜</span><span class="grow"><span class="t">Générique</span><span class="s">La distribution</span></span></a>
    <a class="list-btn" href="#/reglages" style="margin:0"><span class="ico">⚙️</span><span class="grow"><span class="t">Réglages</span><span class="s">Son, sauvegarde…</span></span></a>
  </div>
  <div id="install"></div>
  <p class="center small muted" style="margin-top:26px">Une production Julien · pour mon oncle, cultivé, passionné, et un peu fou</p>
  `;

  return {
    html,
    mount(root) {
      $("#snd", root).onclick = (e) => { setSound(!S.sound); e.currentTarget.innerHTML = S.sound ? ICON.soundOn : ICON.soundOff; if (S.sound) sfx.good(); };
      const showInstall = () => {
        if (!install.prompt) return;
        $("#install", root).innerHTML = `<button class="btn velvet block install-banner">📲 Installer Mon Oncle sur l'écran d'accueil</button>`;
        $("#install button", root).onclick = async () => { install.prompt.prompt(); await install.prompt.userChoice; install.prompt = null; $("#install", root).innerHTML = ""; };
      };
      showInstall(); document.addEventListener("installable", showInstall);
      if (footprintAvailable()) {
        const fp = document.createElement("button"); fp.className = "footprint"; fp.setAttribute("aria-label", "Une empreinte étrange");
        fp.innerHTML = PAW;
        const spots = [[".marquee", "right:-6px;bottom:-20px;transform:rotate(25deg)"], [".rank-card", "right:6px;top:-22px;transform:rotate(-15deg)"]];
        const [sel, style] = pick(spots);
        const host = $(sel, root); host.style.position = "relative"; fp.style.cssText = style; host.append(fp);
        fp.onclick = (e) => { e.preventDefault(); e.stopPropagation(); fp.remove(); revealNextClue(); };
      }
      return () => document.removeEventListener("installable", showInstall);
    },
  };
}

// ---------------- Séance du jour ----------------
function dailyContent() {
  const rnd = seeded("seance-" + dayKey());
  const pickIn = (arr) => arr[Math.floor(rnd() * arr.length)];
  const idx = (f) => QUESTIONS.map((q, i) => [q, i]).filter(([q]) => f(q[1])).map(([, i]) => i);
  const qs = [pickIn(idx((d) => d <= 2)), pickIn(idx((d) => d === 3)), pickIn(idx((d) => d >= 4))];
  const devs = DEVINETTES.map((d, i) => i).filter((i) => !DEVINETTES[i].frebugue);
  return { qs, dev: pickIn(devs), mot: pickIn(MOTS.map((m, i) => i)) };
}

export const seanceRoute = [/^\/seance$/, () => {
  const today = dayKey();
  const content = dailyContent();
  const already = S.daily.last === today;
  return {
    html: `<header class="topbar"><a class="iconbtn" href="#/" aria-label="Retour">${ICON.back}</a><div class="title">Séance du jour</div>${ticketsChip()}</header><div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root);
      let step = already ? 5 : 0, good = 0;
      const theme = (id) => THEMES.find((t) => t.id === id);
      const show = () => {
        if (step < 3) {
          const q = QUESTIONS[content.qs[step]];
          const answers = shuffle([q[3], q[4], q[5], q[6]]);
          stage.innerHTML = `<div class="q-head"><span>Question ${step + 1} / 3</span><span>${theme(q[0]).icon} ${theme(q[0]).name}</span></div>
            <div class="paper question">${esc(q[2])}</div>
            <div class="answers">${answers.map((a, i) => `<button class="answer" data-a="${esc(a)}"><span class="letter">${"ABCD"[i]}</span><span>${esc(a)}</span></button>`).join("")}</div><div id="after"></div>`;
          stage.querySelectorAll(".answer").forEach((b) => (b.onclick = () => {
            const ok = b.dataset.a === q[3];
            stage.querySelectorAll(".answer").forEach((x) => { x.disabled = true; if (x.dataset.a === q[3]) x.classList.add("ok"); else if (x !== b) x.classList.add("dim"); });
            if (!ok) b.classList.add("ko");
            ok ? (sfx.good(), good++) : sfx.fail();
            if (ok) { S.quiz.ok[content.qs[step]] = 1; S.quiz.correct++; S.quiz.byTheme[q[0]] = (S.quiz.byTheme[q[0]] || 0) + 1; save(); }
            $("#after", stage).innerHTML = `${q[7] ? `<div class="explain">${esc(q[7])}</div>` : ""}<div class="spacer"></div><button class="btn block" id="nx">Suivant</button>`;
            $("#nx", stage).onclick = () => { step++; show(); };
          }));
        } else if (step === 3) {
          const d = DEVINETTES[content.dev];
          stage.innerHTML = `<div class="q-head"><span>La devinette du jour</span></div><div id="dv"></div><div id="sv"></div>`;
          poserDevinette($("#dv", stage), d, ({ trouve }) => {
            if (trouve) { good++; S.dev.solved[content.dev] = 1; save(); sfx.good(); }
            $("#sv", stage).innerHTML = `${trouve ? `<p class="center gold" style="margin:0 0 14px">${pick(BRAVO)}</p>` : ""}<button class="btn block" id="nx">Suivant</button>`;
            $("#nx", stage).onclick = () => { step++; show(); };
          });
        } else if (step === 4) {
          const m = MOTS[content.mot];
          S.dico.read["m" + content.mot] = 1; save();
          stage.innerHTML = `<div class="q-head"><span>Le néologisme du jour</span></div>
            <div class="paper entry"><div class="w">${esc(m[0])}</div><div class="n">${esc(m[1])}</div><div class="d">${esc(m[2])}</div><div class="e">${esc(m[3])}</div></div>
            <div class="spacer"></div><button class="btn block" id="fin">Fin de la séance</button>`;
          $("#fin", stage).onclick = () => {
            const y = yesterdayKey();
            S.daily.streak = S.daily.last === y ? S.daily.streak + 1 : 1;
            S.daily.best = Math.max(S.daily.best, S.daily.streak);
            S.daily.last = today; S.daily.count++; save();
            addTickets(15 + good * 2 + Math.min(S.daily.streak - 1, 10) * 2, "séance"); partie("seance");
            step = 5; show(true);
          };
        } else {
          const m = MOTS[content.mot];
          stage.innerHTML = `<div class="paper result-hero"><div style="font-size:3rem">🍿</div><div class="verdict" style="color:#3a2416">${already ? "Séance déjà vue aujourd'hui" : "Séance terminée !"}</div>
            <p>Série en cours : <b>${S.daily.streak} jour${S.daily.streak > 1 ? "s" : ""}</b> (record : ${S.daily.best})</p>
            <p class="muted">Néologisme du jour : <b>${esc(m[0])}</b></p>
            <p class="quote" style="color:#7c5a38">${already ? "La prochaine séance commence demain à l'aube." : pick(good >= 3 ? BRAVO : OUPS)}</p></div>
            <div class="spacer"></div><a class="btn block" href="#/">Retour au hall</a>`;
          checkTrophies();
        }
      };
      show();
    },
  };
}];
