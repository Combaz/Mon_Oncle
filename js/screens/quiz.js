import { S, save, addTickets, checkTrophies, rankIndex } from "../store.js";
import { QUESTIONS, THEMES, LEVELS, FREBUGUE_QUESTION } from "../data/quiz.js";
import { topbar, esc, $, $$, shuffle, pick, filmbar, BRAVO, OUPS, modal, confetti, ICON, ticketsChip } from "../ui.js";
import { sfx } from "../sound.js";
import { partie } from "../partie.js";

const theme = (id) => THEMES.find((t) => t.id === id);
const okCount = (filter) => QUESTIONS.reduce((n, q, i) => n + (filter(q) && S.quiz.ok[i] ? 1 : 0), 0);
const total = (filter) => QUESTIONS.filter(filter).length;
const levelOpen = (d) => d === 1 || (S.quiz.levels[d - 1] || 0) >= 7;

function hub() {
  return {
    html: `${topbar("Quiz")}
    <a class="ticket" href="#/quiz/million" data-sfx="whoosh" style="background:linear-gradient(135deg,#1c2a5e,#0b1129);color:#fff">
      <div class="row"><div style="font-size:2.4rem">💰</div><div style="flex:1"><div class="tk-title" style="color:#f5c04a">Le Million du 7ᵉ art</div>
      <div class="tk-sub" style="color:#c9d3f5">15 questions de plus en plus dures, 3 jokers. Façon jeu télé !</div></div></div>
    </a>
    <h2 class="section">Culture ciné · 5 niveaux</h2>
    <div class="stack">${LEVELS.map((l) => {
      const open = levelOpen(l.d), best = S.quiz.levels[l.d];
      const p = okCount((q) => q[1] === l.d) / total((q) => q[1] === l.d);
      return `<a class="ticket ${open ? "" : "locked"}" href="${open ? `#/quiz/niveau/${l.d}` : "javascript:void 0"}" data-lock="${open ? "" : l.d}" data-sfx="projector">
        <div class="row"><div class="tk-icon">${open ? ["🟢", "🔵", "🔴", "⚪", "🟡"][l.d - 1] : "🔒"}</div>
        <div style="flex:1"><div class="tk-title">Niveau ${l.d} · ${l.name}</div>
        <div class="tk-sub">${open ? (best != null ? `Meilleur score : ${best}/10 · ${l.ticket}` : `${l.ticket} · 10 questions`) : `Obtenez 7/10 au niveau ${l.d - 1} pour entrer`}</div>
        <div style="margin-top:6px">${filmbar(p)}</div></div></div></a>`;
    }).join("")}</div>
    <h2 class="section">Quiz par thème</h2>
    <div class="grid2">${THEMES.map((t) => {
      const p = okCount((q) => q[0] === t.id) / total((q) => q[0] === t.id);
      return `<a class="ticket rubrique" style="min-height:120px" href="#/quiz/theme/${t.id}" data-sfx="projector">
        <div class="tk-icon">${t.icon}</div><div><div class="tk-title" style="font-size:1rem">${t.name}</div><div class="tk-sub">${t.desc}</div>
        <div class="pct"><span></span><span>${Math.floor(p * 100)} %</span></div>${filmbar(p)}</div></a>`;
    }).join("")}</div>`,
    mount(root) {
      $$("[data-lock]", root).forEach((a) => a.dataset.lock && (a.onclick = (e) => { e.preventDefault(); sfx.fail(); modal(`<h3>Séance complète</h3><p>Le niveau ${a.dataset.lock} ouvre ses portes quand vous obtenez au moins <b>7/10</b> au niveau ${a.dataset.lock - 1}.</p>`); }));
    },
  };
}

function pickQuestions(filter, n = 10, sortByDiff = false) {
  const pool = QUESTIONS.map((q, i) => i).filter((i) => filter(QUESTIONS[i]));
  const fresh = shuffle(pool.filter((i) => !S.quiz.ok[i]));
  const old = shuffle(pool.filter((i) => S.quiz.ok[i]));
  let sel = [...fresh, ...old].slice(0, n);
  if (sortByDiff) sel.sort((a, b) => QUESTIONS[a][1] - QUESTIONS[b][1]);
  return sel;
}

// Moteur commun des quiz de 10 questions
function play(title, ids, { level = null, themeId = null, back = "#/quiz", replay }) {
  // Indice Frébugue : une question piège glissée une seule fois
  const items = ids.map((i) => ({ i }));
  if (!S.freb.quizClue && rankIndex() >= 1 && Math.random() < .5) items.splice(4, 0, { freb: true });
  return {
    html: `${topbar(title, { back })}<div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root);
      let k = 0, good = 0, earned = 0; const marks = [];
      const scored = items.filter((x) => !x.freb).length;
      const dots = () => `<div class="dots">${items.filter((x) => !x.freb).map((_, j) => `<i class="${marks[j] || (j === marks.length ? "cur" : "")}"></i>`).join("")}</div>`;
      const show = () => {
        if (k >= items.length) return end();
        const it = items[k];
        const q = it.freb ? [null, 0, FREBUGUE_QUESTION.q, ...FREBUGUE_QUESTION.a] : QUESTIONS[it.i];
        const answers = shuffle([q[3], q[4], q[5], q[6]]);
        const th = it.freb ? { icon: "🐾", name: "Question non répertoriée" } : theme(q[0]);
        stage.innerHTML = `<div class="q-head"><span>${it.freb ? "Question bonus ?!" : `Question ${marks.length + 1} / ${scored}`}</span>${dots()}</div>
          <div class="paper question"><div class="theme-tag">${th.icon} ${th.name}${it.freb ? "" : ` · ${"★".repeat(q[1])}`}</div><div>${esc(q[2])}</div></div>
          <div class="answers">${answers.map((a, j) => `<button class="answer" data-a="${esc(a)}"><span class="letter">${"ABCD"[j]}</span><span>${esc(a)}</span></button>`).join("")}</div>
          <div id="after"></div>`;
        $$(".answer", stage).forEach((b) => (b.onclick = () => {
          $$(".answer", stage).forEach((x) => (x.disabled = true));
          if (it.freb) {
            S.freb.quizClue = true; save(); sfx.mystery();
            b.classList.add("ok");
            $("#after", stage).innerHTML = `<div class="explain">${b.dataset.a === q[3] ? "Exact… et pourtant, certains jurent l'avoir vu. Une seule trace connue : un gros caillou." : "Hmm. Celui-là a été filmé mille fois. Mais il existe une espèce que personne n'a jamais filmée : le <b>Frébugue</b>."} Cette question ne compte pas… mais notez-la dans un coin.</div><div class="spacer"></div><button class="btn block" id="nx">Reprendre le quiz</button>`;
            $("#nx", stage).onclick = () => { k++; show(); };
            return;
          }
          const ok = b.dataset.a === q[3];
          $$(".answer", stage).forEach((x) => { if (x.dataset.a === q[3]) x.classList.add("ok"); else if (x !== b) x.classList.add("dim"); });
          if (ok) {
            sfx.good(); good++;
            earned += S.quiz.ok[it.i] ? 1 : 1 + q[1];
            S.quiz.ok[it.i] = 1; S.quiz.correct++; S.quiz.byTheme[q[0]] = (S.quiz.byTheme[q[0]] || 0) + 1;
          } else { b.classList.add("ko"); sfx.fail(); }
          marks.push(ok ? "ok" : "ko"); save();
          $("#after", stage).innerHTML = `${q[7] ? `<div class="explain">${esc(q[7])}</div>` : ""}<div class="spacer"></div><button class="btn block" id="nx">${k + 1 >= items.length ? "Voir le résultat" : "Question suivante"}</button>`;
          $("#nx", stage).onclick = () => { k++; show(); };
          $("#nx", stage).scrollIntoView({ behavior: "smooth", block: "nearest" });
        }));
      };
      const end = () => {
        if (level) S.quiz.levels[level] = Math.max(S.quiz.levels[level] || 0, good);
        if (themeId) S.quiz.themes[themeId] = Math.max(S.quiz.themes[themeId] || 0, good) || 0.5;
        const perfect = good === scored && scored >= 10;
        if (perfect) { S.quiz.perfect++; earned += 10; }
        save();
        const stars = good >= 10 ? 5 : good >= 8 ? 4 : good >= 6 ? 3 : good >= 4 ? 2 : good >= 2 ? 1 : 0;
        const verdicts = ["Navet intégral", "Série B", "Film du dimanche soir", "Beau succès en salles", "Chef-d'œuvre", "Palme d'or !"];
        stage.innerHTML = `<div class="paper result-hero">
          <div class="score" style="color:#7a151c">${good}<span style="font-size:1.6rem">/${scored}</span></div>
          <div class="stars">${"★".repeat(stars)}<span style="opacity:.25">${"★".repeat(5 - stars)}</span></div>
          <div class="verdict" style="color:#3a2416">${verdicts[stars]}</div>
          <div class="quote" style="color:#7c5a38">${pick(good >= 6 ? BRAVO : OUPS)}</div>
          ${earned ? `<p style="margin-top:12px"><b>+${earned} tickets</b>${perfect ? " (dont 10 de bonus sans-faute)" : ""}</p>` : ""}
          ${level && level < 5 && good >= 7 ? `<p><b>🎟️ Niveau ${level + 1} débloqué !</b></p>` : ""}
          ${level && good < 7 ? `<p class="small" style="color:#7c5a38">Il faut 7/10 pour ouvrir le niveau suivant.</p>` : ""}
        </div>
        <div class="spacer"></div>
        <div class="stack">${level && level < 5 && good >= 7 ? `<a class="btn block velvet" href="#/quiz/niveau/${level + 1}">Niveau suivant</a>` : ""}
        <button class="btn block" id="again">Rejouer</button><a class="btn block ghost" href="${back}">Retour aux quiz</a></div>`;
        if (good >= 8) { sfx.fanfare(); confetti(40); }
        $("#again", stage).onclick = replay;
        addTickets(earned, "quiz");
        checkTrophies(); partie("quiz");
      };
      show();
    },
  };
}

function rerender() { dispatchEvent(new HashChangeEvent("hashchange")); }

function level(d) {
  d = +d; const L = LEVELS[d - 1];
  if (!L || !levelOpen(d)) return { html: "", mount() { location.hash = "#/quiz"; } };
  return play(`Niveau ${d} · ${L.name}`, pickQuestions((q) => q[1] === d), { level: d, replay: rerender });
}
function byTheme(id) {
  const t = theme(id); if (!t) return { html: "", mount() { location.hash = "#/quiz"; } };
  return play(`${t.icon} ${t.name}`, pickQuestions((q) => q[0] === id, 10, true), { themeId: id, replay: rerender });
}

// ---------------- Le Million du 7ᵉ art ----------------
const AMOUNTS = ["1 000", "2 000", "3 000", "5 000", "10 000", "20 000", "40 000", "80 000", "150 000", "300 000", "500 000", "1 000 000", "2 000 000", "5 000 000", "10 000 000"];
const DIFF = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5];
const SAFE = [4, 9]; // index (0-based) des paliers de sécurité : 5e et 10e
const FRIENDS = [
  { id: "nicolas", name: "Nicolas", acc: .8, say: (a) => `« C'est 100 % logique : je dirais <b>${a}</b>. Et si c'était une question de basket, je serais encore plus sûr. »` },
  { id: "francoise", name: "Françoise", acc: .7, say: (a) => `« Je ne le sens pas trop… mais je dirais <b>${a}</b>. Et le gratin est prêt dans dix minutes. »` },
  { id: "julien", name: "Julien", acc: .75, say: (a) => `« J'aurais mis <b>${a}</b>. Au fait, tu as trouvé le F… ? Non, oublie, je n'ai rien dit. »` },
  { id: "karine", name: "Karine", acc: .7, say: (a) => `« Je pense que c'est <b>${a}</b> ! Je te fais confiance, grand frère. »` },
  { id: "nicole", name: "Nicole", acc: .65, say: (a) => `« Je dirais <b>${a}</b>, mon Dounet. Et mets un pull, il fait froid. »` },
  { id: "oncles", name: "Michel, Bruno & Maurice", acc: .5, say: (a, b) => `Michel dit <b>${a}</b>, Bruno dit <b>${b}</b>, et Maurice affirme que, de toute façon, c'est la faute du gouvernement.` },
];

function million() {
  return {
    html: `<header class="topbar"><a class="iconbtn" href="#/quiz" aria-label="Retour">${ICON.back}</a><div class="title" style="color:#f5c04a">Le Million du 7ᵉ art</div>${ticketsChip()}</header><div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root);
      const used = new Set();
      const qs = DIFF.map((d) => {
        const pool = shuffle(QUESTIONS.map((q, i) => i).filter((i) => QUESTIONS[i][1] === d && !used.has(i)));
        const i = pool[0]; used.add(i); return i;
      });
      let n = 0, jokers = { fifty: true, public: true, ami: true }, removed = new Set(), locked = false, current = [];
      const ladder = () => `<div class="ladder">${AMOUNTS.map((a, i) => [a, i]).reverse().map(([a, i]) => `<div class="${i === n ? "cur" : ""} ${i < n ? "done" : ""} ${SAFE.includes(i) ? "safe" : ""}"><span>${i + 1}</span><span>${a} F</span></div>`).join("")}</div>`;
      const intro = () => {
        stage.innerHTML = `<div class="card" style="background:linear-gradient(180deg,#16204a,#0b1129);border-color:#8aa0d8;text-align:center">
          <div style="font-size:3rem">💰</div><h3 class="deco" style="color:#f5c04a;font-size:1.5rem">Qui veut gagner un million… de francs (fictifs) ?</h3>
          <p>15 questions de plus en plus difficiles. Deux paliers de sécurité : <b>10 000 F</b> et <b>500 000 F</b>.</p>
          <p>3 jokers : <b>50:50</b>, <b>l'avis du public</b> et <b>l'appel à un ami</b> (la famille est au bout du fil).</p>
          <p class="small" style="color:#c9d3f5">Les francs restent fictifs, mais les tickets sont bien réels !</p></div>
          <div class="spacer"></div>${ladder()}<div class="spacer"></div><button class="btn block" id="go">Lancer le jeu</button>`;
        $("#go", stage).onclick = () => { sfx.whoosh(); show(); };
      };
      const show = () => {
        const q = QUESTIONS[qs[n]];
        current = shuffle([q[3], q[4], q[5], q[6]]); removed = new Set(); locked = false;
        stage.innerHTML = `<div class="million-top">
            <div class="jokers">
              <button class="joker" id="j50" ${jokers.fifty ? "" : "disabled"} aria-label="50:50">50:50</button>
              <button class="joker" id="jpub" ${jokers.public ? "" : "disabled"} aria-label="Avis du public">👥</button>
              <button class="joker" id="jami" ${jokers.ami ? "" : "disabled"} aria-label="Appel à un ami">📞</button>
            </div>
            <div class="palier">Q${n + 1} · ${AMOUNTS[n]} F</div>
          </div>
          <div class="spacer"></div>
          <div class="mq">${esc(q[2])}</div>
          <div class="manswers">${current.map((a, j) => `<button class="manswer" data-a="${esc(a)}"><b>${"ABCD"[j]} :</b> <span>${esc(a)}</span></button>`).join("")}</div>
          <div class="spacer"></div>
          <div class="row"><button class="btn ghost small" id="stop">Je m'arrête (${n ? AMOUNTS[n - 1] + " F" : "0 F"})</button><button class="btn ghost small" id="lad">Pyramide</button></div>`;
        $$(".manswer", stage).forEach((b) => (b.onclick = () => answer(b, q)));
        $("#j50", stage).onclick = () => {
          if (!jokers.fifty || locked) return; jokers.fifty = false; sfx.whoosh();
          shuffle(current.filter((a) => a !== q[3])).slice(0, 2).forEach((a) => { removed.add(a); stage.querySelector(`.manswer[data-a="${CSS.escape(a)}"]`)?.classList.add("gone"); });
          $("#j50", stage).disabled = true;
        };
        $("#jpub", stage).onclick = () => {
          if (!jokers.public || locked) return; jokers.public = false; $("#jpub", stage).disabled = true;
          const vis = current.filter((a) => !removed.has(a));
          let good = [70, 60, 50, 42, 35][q[1] - 1] + Math.floor(Math.random() * 16);
          if (Math.random() < (q[1] - 1) * .07) good = 15 + Math.floor(Math.random() * 15); // le public se trompe parfois
          let rest = 100 - good; const others = vis.filter((a) => a !== q[3]);
          const vals = {}; others.forEach((a, j) => { const v = j === others.length - 1 ? rest : Math.floor(Math.random() * rest); vals[a] = v; rest -= v; });
          vals[q[3]] = good;
          const maxV = Math.max(...Object.values(vals));
          modal(`<h3>L'avis du public</h3><div class="bars">${current.map((a, j) => removed.has(a) ? `<div><i style="height:0"></i>${"ABCD"[j]}<br>–</div>` : `<div><i style="height:${(vals[a] / maxV) * 110}px"></i><b>${"ABCD"[j]}</b><br>${vals[a]} %</div>`).join("")}</div>`, [{ label: "Merci le public", value: 1 }]);
        };
        $("#jami", stage).onclick = async () => {
          if (!jokers.ami || locked) return;
          const who = await modal(`<h3>Appel à un ami</h3><p>Qui appelle-t-on ?</p>`, [...FRIENDS.map((f) => ({ label: `📞 ${f.name}`, value: f.id, cls: "small" })), { label: "Finalement non", value: null, cls: "ghost small" }]);
          if (!who) return;
          jokers.ami = false; $("#jami", stage).disabled = true;
          const f = FRIENDS.find((x) => x.id === who);
          const vis = current.filter((a) => !removed.has(a));
          const wrong = () => pick(vis.filter((a) => a !== q[3]));
          const ans = Math.random() < f.acc - (q[1] - 1) * .05 ? q[3] : wrong();
          const letter = (a) => "ABCD"[current.indexOf(a)] + " : " + a;
          sfx.beep();
          modal(`<h3>📞 ${f.name}</h3><p>${f.say(esc(letter(ans)), esc(letter(Math.random() < .5 ? q[3] : wrong())))}</p>`, [{ label: "Merci, je raccroche", value: 1 }]);
        };
        $("#stop", stage).onclick = async () => {
          if (locked) return;
          if (await modal(`<h3>Vous vous arrêtez ?</h3><p>Vous repartez avec <b>${n ? AMOUNTS[n - 1] : "0"} F</b>.</p>`, [{ label: "Oui, je prends l'argent", value: true, cls: "velvet" }, { label: "Non, je continue", value: false, cls: "ghost" }])) finish(n, "stop");
        };
        $("#lad", stage).onclick = () => modal(`<h3>La pyramide</h3><div style="background:#0b1129;padding:8px;border-radius:10px">${ladder()}</div>`);
      };
      const answer = async (b, q) => {
        if (locked) return; locked = true;
        b.classList.add("sel"); sfx.tick();
        await new Promise((r) => setTimeout(r, 1400));
        const ok = b.dataset.a === q[3];
        stage.querySelector(`.manswer[data-a="${CSS.escape(q[3])}"]`).classList.add("ok");
        if (ok) {
          b.classList.remove("sel"); sfx.good();
          if (!S.quiz.ok[qs[n]]) { S.quiz.ok[qs[n]] = 1; } S.quiz.correct++; S.quiz.byTheme[q[0]] = (S.quiz.byTheme[q[0]] || 0) + 1; save();
          await new Promise((r) => setTimeout(r, 1100));
          n++;
          if (n >= 15) return finish(15, "win");
          if (SAFE.includes(n - 1)) { sfx.fanfare(); await modal(`<div class="center"><div style="font-size:3rem">🛡️</div><h3>Palier de sécurité !</h3><p>${AMOUNTS[n - 1]} F sont désormais assurés.</p></div>`, [{ label: "Question suivante", value: 1 }]); }
          show();
        } else {
          b.classList.remove("sel"); b.classList.add("ko"); sfx.bang();
          await new Promise((r) => setTimeout(r, 1600));
          const safe = n > 9 ? 10 : n > 4 ? 5 : 0;
          finish(safe, "lose", q);
        }
      };
      const finish = (reached, how, q) => {
        S.quiz.millionBest = Math.max(S.quiz.millionBest, how === "lose" ? n : reached);
        if (how === "win") S.quiz.millionWins++;
        save();
        const tickets = reached * 3 + (how === "win" ? 15 : 0);
        const gain = reached ? AMOUNTS[reached - 1] + " F" : "0 F";
        stage.innerHTML = `<div class="card result-hero" style="background:linear-gradient(180deg,#16204a,#0b1129);border-color:#8aa0d8">
          <div style="font-size:3rem">${how === "win" ? "🏆" : how === "stop" ? "💼" : "💥"}</div>
          <div class="verdict">${how === "win" ? "MILLIONNAIRE ! (10 millions, même)" : how === "stop" ? "Sage décision." : "Pan ! Mauvaise réponse."}</div>
          <div class="score" style="color:#f5c04a;font-size:2.4rem;margin-top:10px">${gain}</div>
          ${q ? `<p class="small" style="color:#c9d3f5">La bonne réponse était : <b>${esc(q[3])}</b></p>` : ""}
          <p>${tickets ? `<b>+${tickets} tickets</b> bien réels.` : "Aucun ticket cette fois-ci."}</p>
          <p class="quote">${pick(how === "lose" ? OUPS : BRAVO)}</p></div>
          <div class="spacer"></div><div class="stack"><button class="btn block" id="again">Rejouer</button><a class="btn block ghost" href="#/quiz">Retour aux quiz</a></div>`;
        if (how === "win") { sfx.fanfare(); confetti(120); }
        $("#again", stage).onclick = rerender;
        addTickets(tickets, "million"); checkTrophies(); partie("million");
      };
      intro();
    },
  };
}

export const quizRoutes = [
  [/^\/quiz$/, hub],
  [/^\/quiz\/niveau\/(\d)$/, level],
  [/^\/quiz\/theme\/(\w+)$/, byTheme],
  [/^\/quiz\/million$/, million],
];
