import { S, save, addTickets, checkTrophies, addToCarnet, rankIndex } from "../store.js";
import { DEFIS, DEFI_PRIME, DEFI_NIVEAU } from "../data/defis.js";
import { topbar, esc, $, $$, pick, modal, toast, words, go, confetti, BRAVO } from "../ui.js";
import { sfx } from "../sound.js";
import { partie } from "../partie.js";
import { collectedClues, CLUES } from "../frebugue.js";

let filter = 0;

function hub() {
  const undone = DEFIS.map((_, i) => i).filter((i) => !S.defis.done[i]);
  let cur = undone.length ? pick(undone) : Math.floor(Math.random() * DEFIS.length);
  const showFreb = !S.freb.found && (S.freb.clue > 0 || S.freb.quizClue || S.freb.impClue || rankIndex() >= 1);
  return {
    html: `${topbar("Le Saloon des défis", { western: true })}
      <div class="saloon-head"><div class="doors">🚪🤠🚪</div><p class="muted" style="margin:4px 0 0">Un défi d'écriture vous attend sur le panneau. Le relèverez-vous ?</p></div>
      <div id="poster"></div>
      <div class="spacer"></div>
      <div class="row"><button class="btn wood" id="accept">Relever le duel</button><button class="btn ghost" id="other" style="flex:0 0 auto">Autre affiche</button></div>
      ${showFreb ? `<h2 class="section">Avis de recherche</h2>
      <button class="wanted" id="freb" style="width:100%;border:none;display:block;transform:rotate(.8deg)">
        <div class="w-title" style="font-size:2rem">RECHERCHÉ</div>
        <div class="w-name">${S.freb.trace ? "LE FRÉBUGUE" : "ESPÈCE INCONNUE"}</div>
        <div style="width:70px;margin:0 auto;opacity:.8">${'<svg viewBox="0 0 64 64"><g fill="#3b1d0c"><ellipse cx="32" cy="42" rx="13" ry="11"/><path d="M14 22l6 12-9-3z"/><ellipse cx="25" cy="20" rx="4.5" ry="6.5" transform="rotate(-12 25 20)"/><path d="M36 12c6 2 6 10 0 12l-3-6z"/><ellipse cx="49" cy="28" rx="4" ry="6" transform="rotate(25 49 28)"/></g></svg>'}</div>
        <div class="w-body" style="font-size:.95rem">${S.freb.trace ? "Première trace retrouvée ! Voir la fiche." : "Ni mort ni vif : disparu. Touchez l'affiche pour consulter les indices."}</div>
        <div class="w-prime">Récompense : inestimable</div>
      </button>` : ""}
      <h2 class="section">Tous les défis</h2>
      <div class="tabs">${["Tous", "★", "★★", "★★★"].map((l, k) => `<button data-f="${k}" class="${filter === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <div id="list"></div>`,
    mount(root) {
      const poster = () => {
        const d = DEFIS[cur];
        $("#poster", root).innerHTML = `<div class="wanted">
          <div class="w-title">WANTED</div><div class="w-sub">${DEFI_NIVEAU[d.lvl].toUpperCase()}</div>
          ${S.defis.done[cur] ? `<div class="stamp">RELEVÉ</div>` : ""}
          <div class="w-name">${esc(d.t)}</div>
          <div class="w-body">${esc(d.c)}</div>
          ${d.chrono ? `<div class="western" style="margin-bottom:6px">⏱ ${d.chrono} minutes, pas une de plus</div>` : ""}
          <div class="w-prime">PRIME : ${DEFI_PRIME[d.lvl]} TICKETS</div></div>`;
      };
      const drawList = () => {
        $("#list", root).innerHTML = DEFIS.map((d, i) => [d, i]).filter(([d]) => !filter || d.lvl === filter).map(([d, i]) => `<a class="list-btn ${S.defis.done[i] ? "done" : ""}" href="#/defi/${i}"><span class="ico">${S.defis.done[i] ? "🏅" : d.chrono ? "⏱️" : "📜"}</span><span class="grow"><span class="t western" style="font-weight:400">${esc(d.t)}</span><span class="s">${"★".repeat(d.lvl)} · ${DEFI_PRIME[d.lvl]} tickets · ${esc(d.c)}</span></span></a>`).join("");
      };
      poster(); drawList();
      $("#other", root).onclick = () => { sfx.whoosh(); const u = DEFIS.map((_, i) => i).filter((i) => !S.defis.done[i] && i !== cur); cur = u.length ? pick(u) : Math.floor(Math.random() * DEFIS.length); poster(); };
      $("#accept", root).onclick = () => { sfx.bang(); setTimeout(() => go(`#/defi/${cur}`), 250); };
      $$("[data-f]", root).forEach((b) => (b.onclick = () => { filter = +b.dataset.f; $$("[data-f]", root).forEach((x) => x.classList.toggle("on", x === b)); drawList(); }));
      const fb = $("#freb", root);
      if (fb) fb.onclick = () => {
        if (S.freb.trace) return go("#/frebugue");
        const clues = collectedClues();
        sfx.mystery();
        modal(`<h3>Carnet d'enquête</h3>${clues.length ? `<ol style="padding-left:20px">${clues.map((c) => `<li style="margin-bottom:8px">${esc(c)}</li>`).join("")}</ol>` : "<p>Aucun indice pour l'instant. Ouvrez l'œil : des empreintes apparaissent parfois dans le hall du cinéma.</p>"}
          <p class="muted small">${S.freb.clue < CLUES.length ? "D'autres indices apparaîtront à mesure que votre rang progresse (une empreinte par jour au maximum)." : "Tous les indices sont réunis. À vous de jouer."}</p>`);
      };
    },
  };
}

// ---------- Contrôles automatiques des contraintes ----------
function checks(d, text) {
  const c = d.check; if (!c) return [];
  const t = text.trim(), lw = t.toLowerCase(), n = words(t);
  const lines = t.split(/\n/).filter((l) => l.trim()).length;
  const ws = t.match(/[\p{L}'’-]+/gu) || [];
  const out = [];
  if (c.noLetter) { const bad = [...lw.normalize("NFD").replace(/[\u0300-\u036f]/g, "")].filter((ch) => ch === c.noLetter).length; out.push([bad === 0 && n > 0, `Aucune lettre « ${c.noLetter.toUpperCase()} » ${bad ? `(${bad} trouvée${bad > 1 ? "s" : ""})` : ""}`]); }
  if (c.minWords) out.push([n >= c.minWords, `Au moins ${c.minWords} mots (${n})`]);
  if (c.maxWords) out.push([n > 0 && n <= c.maxWords, `Au plus ${c.maxWords} mots (${n})`]);
  if (c.exactWords) out.push([n === c.exactWords, `Exactement ${c.exactWords} mots (${n})`]);
  if (c.minLines) out.push([lines >= c.minLines, `Au moins ${c.minLines} lignes (${lines})`]);
  if (c.mustStart) out.push([lw.startsWith(c.mustStart), `Commence par « ${c.mustStart[0].toUpperCase() + c.mustStart.slice(1)}… »`]);
  if (c.allStartWith) { const bad = ws.filter((w) => !w.toLowerCase().startsWith(c.allStartWith)).length; out.push([ws.length > 0 && bad === 0, `Tous les mots commencent par « ${c.allStartWith.toUpperCase()} » ${bad ? `(${bad} intrus)` : ""}`]); }
  if (c.include) c.include.forEach((w) => out.push([lw.includes(w), `Contient « ${w} »`]));
  if (c.palindrome) { const s = lw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, ""); out.push([s.length >= 6 && s === [...s].reverse().join(""), "Se lit dans les deux sens (6 lettres au moins)"]); }
  return out;
}

function defi(idx) {
  idx = +idx; const d = DEFIS[idx]; if (!d) return { html: "", mount() { go("#/defis"); } };
  let timer = null;
  return {
    html: `${topbar(esc(d.t), { back: "#/defis", western: true })}
      <div class="wanted" style="transform:none;padding:14px 16px"><div class="w-sub">${"★".repeat(d.lvl)} · PRIME ${DEFI_PRIME[d.lvl]} TICKETS</div><div class="w-body" style="margin:8px 0 0">${esc(d.c)}</div></div>
      <div class="spacer"></div>
      <div class="paper">
        <div id="chronoBox">${d.chrono ? `<div class="chrono" id="chrono">${d.chrono}:00</div><button class="btn block wood small" id="startc">Dégainer le chrono</button>` : `<button class="btn ghost small" id="optc" style="color:#5a3720;border-color:#b59a6a">⏱ Me chronométrer (10 min)</button>`}</div>
        <label class="lbl" for="title">Titre</label><input id="title" type="text" maxlength="80" placeholder="Titre de votre texte">
        <label class="lbl" for="txt">Votre texte</label>
        <textarea id="txt" class="lined" placeholder="À vous la plume, cow-boy…"></textarea>
        <div class="small muted" id="wc">0 mot</div>
        <ul class="checks" id="checks"></ul>
      </div>
      <div class="spacer"></div>
      <button class="btn block velvet" id="save">Déposer les armes (enregistrer)</button>`,
    mount(root) {
      let endAt = 0, inTime = false, usedChrono = false;
      const txt = $("#txt", root);
      const draft = sessionStorage.getItem("defi-draft-" + idx); if (draft) txt.value = draft;
      const update = () => {
        const n = words(txt.value); $("#wc", root).textContent = `${n} mot${n > 1 ? "s" : ""}`;
        $("#checks", root).innerHTML = checks(d, txt.value).map(([ok, l]) => `<li class="${ok ? "ok" : "ko"}">${ok ? "✔" : "✘"} ${esc(l)}</li>`).join("");
        sessionStorage.setItem("defi-draft-" + idx, txt.value);
      };
      txt.oninput = update; update();
      const startChrono = (min) => {
        usedChrono = true; endAt = Date.now() + min * 60000; inTime = true;
        $("#chronoBox", root).innerHTML = `<div class="chrono" id="chrono"></div>`;
        sfx.bang(); txt.focus();
        timer = setInterval(() => {
          const left = Math.max(0, endAt - Date.now());
          const el = $("#chrono", root); if (!el) return clearInterval(timer);
          el.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}`;
          el.classList.toggle("danger", left < 30000);
          if (left <= 0) { clearInterval(timer); inTime = false; sfx.bang(); el.textContent = "PAN ! Temps écoulé"; toast("Le temps est écoulé ! Vous pouvez quand même enregistrer votre texte."); }
        }, 250);
      };
      const sc = $("#startc", root); if (sc) sc.onclick = () => startChrono(d.chrono);
      const oc = $("#optc", root); if (oc) oc.onclick = () => startChrono(10);
      $("#save", root).onclick = async () => {
        const text = txt.value.trim();
        if (words(text) < 3) { sfx.fail(); return toast("Un duel sans texte, c'est un duel perdu d'avance !"); }
        const res = checks(d, text); const allOk = res.every(([ok]) => ok);
        if (!allOk) {
          const go2 = await modal(`<h3>Contraintes non respectées</h3><p>Le shérif a relevé ${res.filter(([o]) => !o).length} infraction(s). Enregistrer quand même ? La prime sera réduite à 5 tickets.</p>`, [{ label: "Je retouche mon texte", value: false }, { label: "Enregistrer quand même", value: true, cls: "ghost" }]);
          if (!go2) return;
        }
        clearInterval(timer);
        const first = !S.defis.done[idx];
        const prime = allOk ? (first ? DEFI_PRIME[d.lvl] : 5) : 5;
        if (allOk || !d.check) S.defis.done[idx] = Date.now();
        if (usedChrono && inTime && allOk) S.defis.chronoWins++;
        addToCarnet({ type: "defi", title: $("#title", root).value.trim() || d.t, prompt: d.c, text, defi: idx });
        sessionStorage.removeItem("defi-draft-" + idx);
        save(); sfx.fanfare(); confetti(40);
        addTickets(prime, "défi"); checkTrophies(); partie("defi");
        const v = await modal(`<div class="center"><div style="font-size:3rem">🏅</div><h3>Duel remporté !</h3></div><p>Votre texte est rangé dans votre carnet. ${pick(BRAVO)}</p>`, [{ label: "Partager / relire mon texte", value: "carnet" }, { label: "Retour au saloon", value: "saloon", cls: "ghost" }]);
        go(v === "carnet" ? `#/carnet/${S.carnet[0].id}` : "#/defis");
      };
      return () => clearInterval(timer);
    },
  };
}

export const defisRoutes = [
  [/^\/defis$/, hub],
  [/^\/defi\/(\d+)$/, defi],
];
