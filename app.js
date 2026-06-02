// ═══════════════════════════════════════════════════════════════════════════
//  KB Coach — plan-getriebene Trainings-App
//  Liest PLAN (aus plan.js), zeigt Tagesempfehlung, lässt dich das Workout
//  dokumentieren (Gewicht/Wdh pro Übung, Gefühl, Notiz) und speichert alles
//  lokal im Browser (localStorage). Verlauf + Streak inklusive.
// ═══════════════════════════════════════════════════════════════════════════

const WEIGHTS = [8, 12, 16, 20, 24, 28, 32];          // kg-Optionen
const FEEL = { 1: '😓', 2: '😐', 3: '💪', 4: '🔥' };
const FEEL_LABEL = { 1: 'Anstrengend', 2: 'Okay', 3: 'Stark', 4: 'Bestform' };

// ── State ──────────────────────────────────────────────────────────────────
let currentView = 'home';
let activeDay = null;       // aktuell geöffneter Plan-Tag (Objekt)
let draft = null;           // laufende Dokumentation des Workouts

// ── localStorage Helfer ─────────────────────────────────────────────────────
const LS = {
  sessions() { return JSON.parse(localStorage.getItem('kb_sessions') || '[]'); },
  saveSessions(s) { localStorage.setItem('kb_sessions', JSON.stringify(s)); },
  lastWeight(ex) { return Number(localStorage.getItem('kb_w_' + ex)) || null; },
  setLastWeight(ex, w) { localStorage.setItem('kb_w_' + ex, String(w)); },
};

function addSession(session) {
  const s = LS.sessions();
  s.unshift(session);
  LS.saveSessions(s);
}

// ── Datum / Streak ──────────────────────────────────────────────────────────
function todayKey() { return new Date().toISOString().split('T')[0]; }

function fmtDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
}

function calcStreak() {
  const days = [...new Set(LS.sessions().map(s => s.date))].sort().reverse();
  if (!days.length) return 0;
  let streak = 0, cursor = new Date();
  for (const day of days) {
    const d = new Date(day + 'T00:00:00');
    const diff = Math.round((cursor - d) / 86400000);
    if (diff <= 1) { streak++; cursor = d; } else break;
  }
  return streak;
}

function hasSessionOn(dateStr) { return LS.sessions().some(s => s.date === dateStr); }

// Welcher Plan-Tag ist als Nächstes dran? (rotiert 1→7→1 nach Anzahl Workouts)
function recommendedDay() {
  const count = LS.sessions().length;
  return PLAN.days[count % PLAN.days.length];
}

// ── Header ───────────────────────────────────────────────────────────────────
function renderHeader() {
  document.getElementById('top-title').textContent = PLAN.meta.title;
  document.getElementById('top-sub').textContent =
    new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const streak = calcStreak();
  const el = document.getElementById('streak-display');
  el.innerHTML = streak > 0
    ? `🔥<br><b>${streak}</b><span>${streak === 1 ? 'Tag' : 'Tage'}</span>`
    : `<span class="muted">Start<br>heute!</span>`;
}

// ── Mini-Bausteine ────────────────────────────────────────────────────────────
function weightBadge(w) {
  if (!w || w === '–') return '';
  const cls = { L: 'wb-l', M: 'wb-m', S: 'wb-s' }[w] || '';
  return `<span class="wbadge ${cls}" title="${PLAN.weightLegend[w] || ''}">${w}</span>`;
}

function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

// ═══════════════════════════════════════════════════════════════════════════
//  VIEW: HOME (Heute)
// ═══════════════════════════════════════════════════════════════════════════
function renderHome() {
  const view = document.getElementById('view');
  const rec = recommendedDay();
  const doneToday = hasSessionOn(todayKey());

  view.innerHTML = '';

  // Wochenstreifen
  view.appendChild(weekStrip());

  // Tages-Empfehlung
  const card = el(`
    <div class="card hero">
      <div class="hero-tag">${doneToday ? '✓ Heute schon trainiert – weiter so!' : 'Heute dran'}</div>
      <h2>${rec.name}</h2>
      <p class="subtitle">${rec.focus}</p>
      <div class="hero-meta">
        <span>⏱ ca. ${rec.estMinutes} Min</span>
        <span>🏋️ ${countMainExercises(rec)} Hauptübungen</span>
      </div>
      <button class="btn-primary full" id="start-rec">▶ ${doneToday ? 'Nochmal trainieren' : 'Training starten'}</button>
      <button class="btn-ghost full" id="open-list">Übungen als Liste (selbst abhaken)</button>
      <button class="btn-ghost full" id="pick-other">Anderen Tag wählen</button>
    </div>
  `);
  view.appendChild(card);

  card.querySelector('#start-rec').onclick = () => startGuided(rec.id);
  card.querySelector('#open-list').onclick = () => openWorkout(rec.id);
  card.querySelector('#pick-other').onclick = () => switchView('plan');

  // Kurzer Hinweis
  view.appendChild(el(`<div class="tip-box"><strong>Hinweis</strong>${PLAN.meta.notes}</div>`));
}

function countMainExercises(day) {
  const m = day.blocks.find(b => b.type === 'main');
  return m ? m.exercises.length : 0;
}

function weekStrip() {
  const wrap = el('<div id="week-strip"></div>');
  const today = new Date();
  const labels = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const done = hasSessionOn(key);
    const isToday = i === 0;
    wrap.appendChild(el(`
      <div class="day-cell ${done ? 'done' : ''} ${isToday ? 'today' : ''}">
        <span class="day-label">${labels[d.getDay()]}</span>
        <span class="day-dot">${done ? '✓' : '·'}</span>
      </div>
    `));
  }
  return wrap;
}

// ═══════════════════════════════════════════════════════════════════════════
//  VIEW: PLAN (alle Tage)
// ═══════════════════════════════════════════════════════════════════════════
function renderPlan() {
  const view = document.getElementById('view');
  view.innerHTML = '';
  const rec = recommendedDay();

  view.appendChild(el(`<div class="section-head">Dein 7-Tage-Plan<span class="muted">${PLAN.meta.subtitle}</span></div>`));

  PLAN.days.forEach(day => {
    const isRec = day.id === rec.id;
    const c = el(`
      <div class="card day-card ${isRec ? 'is-rec' : ''}">
        <div class="day-card-top">
          <h2>${day.name}</h2>
          ${isRec ? '<span class="pill">Heute dran</span>' : ''}
        </div>
        <p class="subtitle">${day.focus}</p>
        <div class="hero-meta"><span>⏱ ${day.estMinutes} Min</span></div>
      </div>
    `);
    c.onclick = () => openWorkout(day.id);
    view.appendChild(c);
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  WORKOUT-ANSICHT (öffnet einen Tag, Dokumentation)
// ═══════════════════════════════════════════════════════════════════════════
function initWorkout(dayId) {
  activeDay = PLAN.days.find(d => d.id === dayId);
  // Draft anlegen: pro Übung ein Log-Eintrag
  draft = { dayId, logs: {}, rpe: 3, notes: '' };
  activeDay.blocks.forEach((block, bi) => {
    block.exercises.forEach((ex, ei) => {
      const key = bi + '.' + ei;
      draft.logs[key] = {
        block: block.type,
        name: ex.name,
        dose: ex.dose,
        done: false,
        weight: block.type === 'main' && ex.weight !== '–' ? (LS.lastWeight(ex.name) || null) : null,
        reps: ''
      };
    });
  });
}

// Liste zum Selbst-Abhaken
function openWorkout(dayId) {
  initWorkout(dayId);
  currentView = 'workout';
  renderWorkout();
}

// Geführtes Workout (Timer leitet durch) – siehe Runner-Sektion
function startGuided(dayId) {
  initWorkout(dayId);
  openRunner();
}

function renderWorkout() {
  const view = document.getElementById('view');
  const day = activeDay;
  view.innerHTML = '';

  view.appendChild(el(`
    <div class="wk-head">
      <button class="back" id="wk-back">‹ Zurück</button>
      <div><h2>${day.name}</h2><p class="subtitle">${day.focus} · ca. ${day.estMinutes} Min</p></div>
    </div>
  `));
  view.querySelector('#wk-back').onclick = () => switchView(currentBackView || 'home');

  // Großer Button: geführtes Workout (Timer leitet Schritt für Schritt)
  const guidedBtn = el('<button class="btn-primary full guided-cta">▶ Geführt durchstarten – der Timer leitet dich</button>');
  guidedBtn.onclick = () => startGuided(day.id);
  view.appendChild(guidedBtn);
  view.appendChild(el('<div class="or-line">oder unten selbst abhaken</div>'));

  // Rest-Timer
  const mainBlock = day.blocks.find(b => b.type === 'main');
  view.appendChild(buildTimer(mainBlock ? mainBlock.rest : 45));

  // Blöcke
  day.blocks.forEach((block, bi) => {
    const card = el(`<div class="card block-card block-${block.type}"></div>`);
    const head = `<div class="block-head"><h3>${block.title}</h3>${
      block.type === 'main' && block.rounds ? `<span class="rounds">${block.rounds} Runden · Pause ${block.rest}s</span>` : ''
    }</div>`;
    card.innerHTML = head;

    block.exercises.forEach((ex, ei) => {
      const key = bi + '.' + ei;
      const log = draft.logs[key];
      const isMain = block.type === 'main';
      const row = el(`
        <div class="exrow" data-key="${key}">
          <button class="check" aria-label="erledigt">${log.done ? '✓' : ''}</button>
          <div class="exrow-body">
            <div class="exrow-top">
              <strong>${ex.name}</strong>
              <span class="dose">${ex.dose} ${weightBadge(ex.weight)}</span>
            </div>
            <div class="cue">${ex.cue}</div>
            ${ex.video ? '<button class="vid-toggle" type="button">🎥 Technik-Video</button><div class="vid-box"></div>' : ''}
            ${isMain && ex.weight !== '–' ? logInputs(key, log) : ''}
          </div>
        </div>
      `);
      // Check-Toggle
      const checkBtn = row.querySelector('.check');
      checkBtn.onclick = () => {
        log.done = !log.done;
        checkBtn.textContent = log.done ? '✓' : '';
        row.classList.toggle('done', log.done);
      };
      if (log.done) row.classList.add('done');

      // Technik-Video (eingebettet, mit Fallback-Link)
      const vidBtn = row.querySelector('.vid-toggle');
      if (vidBtn) wireVideoToggle(vidBtn, row.querySelector('.vid-box'), ex.video);

      card.appendChild(row);
    });

    view.appendChild(card);
  });

  // Dokumentation: Gefühl + Notiz
  const docCard = el(`
    <div class="card">
      <label>Wie war's? (Gefühl)</label>
      <div class="chip-row" id="feel-chips">
        ${[1,2,3,4].map(v => `<button class="chip feel ${draft.rpe===v?'active':''}" data-val="${v}">${FEEL[v]}</button>`).join('')}
      </div>
      <label>Notiz (optional)</label>
      <textarea id="notes" rows="2" placeholder="z.B. Swing fühlte sich stark an, nächstes Mal schwerer...">${draft.notes}</textarea>
      <button class="btn-primary full" id="finish">✓ Workout abschließen</button>
    </div>
  `);
  view.appendChild(docCard);

  docCard.querySelectorAll('.feel').forEach(b => b.onclick = () => {
    draft.rpe = Number(b.dataset.val);
    docCard.querySelectorAll('.feel').forEach(x => x.classList.toggle('active', x === b));
  });
  docCard.querySelector('#notes').oninput = e => draft.notes = e.target.value;
  docCard.querySelector('#finish').onclick = finishWorkout;

  stopTimer(); // sauberer Start
}

// Gewicht (kg) + Wdh Eingabe für eine Hauptübung
function logInputs(key, log) {
  const chips = WEIGHTS.map(w =>
    `<button class="chip wchip ${log.weight===w?'active':''}" data-w="${w}">${w}</button>`
  ).join('');
  return `
    <div class="loginputs" data-key="${key}">
      <div class="li-label">Gewicht (kg)</div>
      <div class="chip-row wchips">${chips}</div>
      <div class="li-row">
        <span class="li-label">Geschaffte Wdh</span>
        <input class="reps" type="number" inputmode="numeric" placeholder="${log.dose}" value="${log.reps}" />
      </div>
    </div>`;
}

// Delegiertes Handling für Gewicht-Chips & Reps (nach Render gebunden in renderWorkout via event delegation)
document.addEventListener('click', e => {
  const wchip = e.target.closest('.wchip');
  if (!wchip || currentView !== 'workout') return;
  const box = wchip.closest('.loginputs');
  const key = box.dataset.key;
  const w = Number(wchip.dataset.w);
  draft.logs[key].weight = w;
  box.querySelectorAll('.wchip').forEach(c => c.classList.toggle('active', c === wchip));
});
document.addEventListener('input', e => {
  if (!e.target.classList.contains('reps') || currentView !== 'workout') return;
  const box = e.target.closest('.loginputs');
  draft.logs[box.dataset.key].reps = e.target.value;
});

function finishWorkout() {
  // Gewichte pro Übung merken
  Object.values(draft.logs).forEach(l => { if (l.weight) LS.setLastWeight(l.name, l.weight); });

  const session = {
    id: Date.now(),
    date: todayKey(),
    ts: Date.now(),
    dayId: activeDay.id,
    dayName: activeDay.name,
    durationMin: activeDay.estMinutes,
    rpe: draft.rpe,
    notes: draft.notes.trim(),
    exercises: Object.values(draft.logs).map(l => ({
      block: l.block, name: l.name, dose: l.dose,
      done: l.done, weight: l.weight, reps: l.reps
    }))
  };
  addSession(session);
  stopTimer();

  // Erfolgs-Overlay
  const ov = el(`
    <div class="overlay">
      <div class="overlay-card">
        <div class="big">🎉</div>
        <h2>Stark gemacht!</h2>
        <p>${activeDay.name} dokumentiert.</p>
        <p class="muted">🔥 ${calcStreak()} Tage in Folge</p>
        <button class="btn-primary full" id="ov-ok">Weiter</button>
      </div>
    </div>
  `);
  document.body.appendChild(ov);
  ov.querySelector('#ov-ok').onclick = () => { ov.remove(); switchView('home'); };
}

// ═══════════════════════════════════════════════════════════════════════════
//  VIEW: VERLAUF
// ═══════════════════════════════════════════════════════════════════════════
function renderHistory() {
  const view = document.getElementById('view');
  const sessions = LS.sessions();
  view.innerHTML = '';

  // Statistik
  const total = sessions.length;
  const week = sessions.filter(s => {
    const diff = (Date.now() - new Date(s.date + 'T00:00:00')) / 86400000;
    return diff < 7;
  }).length;
  view.appendChild(el(`
    <div class="stats">
      <div class="stat"><b>${total}</b><span>Workouts</span></div>
      <div class="stat"><b>${calcStreak()}</b><span>Streak 🔥</span></div>
      <div class="stat"><b>${week}</b><span>diese Woche</span></div>
    </div>
  `));

  if (!sessions.length) {
    view.appendChild(el('<div class="empty-state">Noch keine Einträge.<br>Starte dein erstes Workout! 💪</div>'));
    return;
  }

  sessions.forEach(s => {
    const mainLogs = s.exercises.filter(e => e.block === 'main');
    const detail = mainLogs.map(e =>
      `<div class="hl-ex">${e.done ? '✓' : '·'} ${e.name}${e.weight ? ` · ${e.weight}kg` : ''}${e.reps ? ` · ${e.reps} Wdh` : ''}</div>`
    ).join('');
    const entry = el(`
      <div class="card hist-card">
        <div class="hist-top">
          <div><b>${s.dayName}</b><div class="muted small">${fmtDate(s.date)} · ${s.durationMin} Min</div></div>
          <div class="feel-big">${FEEL[s.rpe] || ''}</div>
        </div>
        <div class="hist-detail">${detail}</div>
        ${s.notes ? `<div class="hist-note">„${s.notes}"</div>` : ''}
      </div>
    `);
    view.appendChild(entry);
  });

  const clear = el('<button class="btn-danger">Alle Einträge löschen</button>');
  clear.onclick = () => {
    if (confirm('Wirklich ALLE Trainingseinträge löschen?')) {
      localStorage.removeItem('kb_sessions');
      renderHeader(); renderHistory();
    }
  };
  view.appendChild(clear);
}

// ═══════════════════════════════════════════════════════════════════════════
//  REST-TIMER (Ring)
// ═══════════════════════════════════════════════════════════════════════════
let timerInt = null, timerRemain = 0, timerTotal = 45, timerRunning = false;

function buildTimer(defaultRest) {
  timerTotal = defaultRest || 45;
  timerRemain = timerTotal;
  const card = el(`
    <div class="card timer-card">
      <div class="timer-ring-wrap">
        <svg width="150" height="150" viewBox="0 0 160 160">
          <circle class="ring-bg" cx="80" cy="80" r="72"/>
          <circle class="ring-progress" id="ring" cx="80" cy="80" r="72"/>
        </svg>
        <div class="timer-inner">
          <div id="timer-display">${fmtT(timerRemain)}</div>
          <div id="timer-phase">Pause-Timer</div>
        </div>
      </div>
      <div class="chip-row" id="dur-chips">
        ${[30,45,60,90].map(s => `<button class="chip dchip ${s===timerTotal?'active':''}" data-s="${s}">${s}s</button>`).join('')}
      </div>
      <div class="timer-buttons">
        <button class="btn-primary" id="t-start">▶ Start</button>
        <button class="btn-ghost" id="t-reset">↺</button>
      </div>
    </div>
  `);
  card.querySelector('#t-start').onclick = toggleTimer;
  card.querySelector('#t-reset').onclick = resetTimer;
  card.querySelectorAll('.dchip').forEach(b => b.onclick = () => {
    timerTotal = Number(b.dataset.s);
    card.querySelectorAll('.dchip').forEach(x => x.classList.toggle('active', x === b));
    resetTimer();
  });
  setTimeout(() => updateTimerUI(), 0);
  return card;
}

function fmtT(s) {
  const m = Math.floor(s / 60), ss = s % 60;
  return m > 0 ? `${m}:${String(ss).padStart(2,'0')}` : String(ss);
}

function updateTimerUI() {
  const disp = document.getElementById('timer-display');
  const phase = document.getElementById('timer-phase');
  const ring = document.getElementById('ring');
  if (!disp) return;
  disp.textContent = fmtT(timerRemain);
  disp.className = timerRunning ? 'running' : (timerRemain === 0 ? 'done' : '');
  if (phase) phase.textContent = timerRunning ? 'Pause läuft…' : (timerRemain === 0 ? 'Fertig! 🔔' : 'Pause-Timer');
  if (ring) {
    const r = 72, circ = 2 * Math.PI * r;
    ring.style.strokeDasharray = circ;
    ring.style.strokeDashoffset = circ * (1 - (timerTotal ? timerRemain / timerTotal : 0));
    ring.closest('.timer-ring-wrap').classList.toggle('ring-done', timerRemain === 0);
  }
}

function toggleTimer() {
  const btn = document.getElementById('t-start');
  if (timerRunning) { stopTimer(); btn.textContent = '▶ Weiter'; return; }
  if (timerRemain === 0) timerRemain = timerTotal;
  timerRunning = true; btn.textContent = '⏸ Pause';
  timerInt = setInterval(() => {
    timerRemain--;
    updateTimerUI();
    if (timerRemain <= 0) {
      clearInterval(timerInt); timerRunning = false;
      const b = document.getElementById('t-start'); if (b) b.textContent = '▶ Start';
      beep();
    }
  }, 1000);
  updateTimerUI();
}

function stopTimer() {
  clearInterval(timerInt); timerRunning = false;
  updateTimerUI();
}

function resetTimer() {
  clearInterval(timerInt); timerRunning = false;
  timerRemain = timerTotal;
  const b = document.getElementById('t-start'); if (b) b.textContent = '▶ Start';
  updateTimerUI();
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.3, 0.6].forEach(d => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.3, ctx.currentTime + d);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + 0.25);
      o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 0.25);
    });
    if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
  } catch (e) {}
}

// ═══════════════════════════════════════════════════════════════════════════
//  TECHNIK-VIDEO (YouTube eingebettet, datensparsam, mit Fallback-Link)
// ═══════════════════════════════════════════════════════════════════════════
function videoEmbed(id) {
  const watch = 'https://www.youtube.com/watch?v=' + id;
  return `<div class="vid-frame">
      <iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1"
        title="Technik-Video" loading="lazy" frameborder="0"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    </div>
    <a class="vid-fallback" href="${watch}" target="_blank" rel="noopener">Lädt nicht / offline? ▶ auf YouTube öffnen</a>`;
}

// Verbindet einen Button mit einer Video-Box (ein-/ausklappen; Entfernen stoppt das Video)
function wireVideoToggle(btn, box, id) {
  let open = false;
  btn.onclick = () => {
    open = !open;
    if (open) { box.innerHTML = videoEmbed(id); box.classList.add('open'); btn.textContent = '✕ Video schließen'; }
    else { box.innerHTML = ''; box.classList.remove('open'); btn.textContent = '🎥 Technik-Video'; }
  };
}

// ═══════════════════════════════════════════════════════════════════════════
//  GEFÜHRTES WORKOUT (Runner) — Timer + Übungen leiten Schritt für Schritt
// ═══════════════════════════════════════════════════════════════════════════
let runner = null;   // { steps, idx, int, remain, phase }

// Dose interpretieren: zeitbasiert (Sek/Min) oder wiederholungsbasiert (Wdh/Schritte)
function parseDose(dose) {
  const sides = /Seite|Richtung/i.test(dose) ? 2 : 1;
  let m = dose.match(/(\d+)\s*Sek/i);
  if (m) return { mode: 'time', secs: Number(m[1]), sides };
  m = dose.match(/(\d+)\s*Min/i);
  if (m) return { mode: 'time', secs: Number(m[1]) * 60, sides: 1 };
  return { mode: 'reps', sides };
}

// Flache Schrittliste aus dem Tag bauen (Runden ausmultipliziert, Pausen dazwischen)
function buildSteps(day) {
  const steps = [];
  day.blocks.forEach((block, bi) => {
    const rounds = block.rounds || 1;
    for (let r = 1; r <= rounds; r++) {
      block.exercises.forEach((ex, ei) => {
        steps.push({ type: 'work', ex, bi, ei, blockTitle: block.title, blockType: block.type, round: r, rounds });
        if (block.type === 'main' && block.rest) steps.push({ type: 'rest', secs: block.rest });
      });
    }
  });
  while (steps.length && steps[steps.length - 1].type === 'rest') steps.pop();
  steps.push({ type: 'finish' });
  return steps;
}

function openRunner() {
  runner = { steps: buildSteps(activeDay), idx: 0 };
  const old = document.getElementById('runner');
  if (old) old.remove();
  const ov = el('<div class="runner" id="runner"></div>');
  document.body.appendChild(ov);
  document.body.classList.add('runner-open');
  renderRunner();
}

function closeRunner() {
  if (runner && runner.int) clearInterval(runner.int);
  runner = null;
  const ov = document.getElementById('runner');
  if (ov) ov.remove();
  document.body.classList.remove('runner-open');
}

function confirmExit() {
  if (confirm('Workout beenden? Der Fortschritt wird nicht gespeichert.')) closeRunner();
}

function nextWorkStep(from) {
  for (let i = from; i < runner.steps.length; i++) if (runner.steps[i].type === 'work') return runner.steps[i];
  return null;
}

function runnerGo(delta) {
  const cur = runner.steps[runner.idx];
  if (delta > 0 && cur && cur.type === 'work') {       // Übung beim Weitergehen als erledigt markieren
    const log = draft.logs[cur.bi + '.' + cur.ei];
    if (log) log.done = true;
  }
  if (runner.int) { clearInterval(runner.int); runner.int = null; }
  runner.idx = Math.max(0, Math.min(runner.steps.length - 1, runner.idx + delta));
  renderRunner();
}

// ── Timer-Engine für den Runner (Ring + Pause/Weiter, läuft von selbst) ──
function paintCount() {
  const c = document.getElementById('rnr-count');
  if (c) c.textContent = fmtT(Math.max(0, runner.remain));
  const ring = document.getElementById('rnr-ring');
  if (ring) {
    const circ = 2 * Math.PI * 72;
    ring.style.strokeDasharray = circ;
    ring.style.strokeDashoffset = circ * (1 - (runner.total ? Math.max(0, runner.remain) / runner.total : 0));
  }
}

function setPause(running) {
  const b = document.getElementById('rnr-pause');
  if (b) b.textContent = running ? '⏸ Pause' : '▶ Weiter';
}

// Startet einen Countdown, der von allein durchläuft; ruft onDone() bei 0
function startTick(secs, total, onDone) {
  if (runner.int) clearInterval(runner.int);
  runner.remain = secs; runner.total = total;
  paintCount();
  setPause(true);
  runner.int = setInterval(() => {
    runner.remain--;
    paintCount();
    if (runner.remain <= 0) { clearInterval(runner.int); runner.int = null; onDone(); }
  }, 1000);
}

// Pause/Weiter bei Zeit-Übungen
function rnrPauseToggle() {
  if (runner.int) {                       // läuft → anhalten
    clearInterval(runner.int); runner.int = null;
    setPause(false);
    const s = document.getElementById('rnr-state'); if (s) s.textContent = 'pausiert';
  } else if (runner._resume) {            // angehalten → weiter
    runner._resume();
  }
}

function renderRunner() {
  const ov = document.getElementById('runner');
  if (!ov) return;
  if (runner.int) { clearInterval(runner.int); runner.int = null; }
  const step = runner.steps[runner.idx];
  const totalWork = runner.steps.filter(s => s.type === 'work').length;
  const workIdx = runner.steps.slice(0, runner.idx + 1).filter(s => s.type === 'work').length;
  const pct = Math.round(workIdx / totalWork * 100);

  if (step.type === 'finish') return renderRunnerFinish(ov);
  if (step.type === 'rest') return renderRunnerRest(ov, step, pct);
  return renderRunnerWork(ov, step, pct, workIdx, totalWork);
}

// ── Pause zwischen den Sätzen (läuft automatisch durch) ──
function renderRunnerRest(ov, step, pct) {
  const nxt = nextWorkStep(runner.idx + 1);
  ov.innerHTML = `
    <div class="rnr-bar"><div class="rnr-fill" style="width:${pct}%"></div></div>
    <button class="rnr-exit" id="rnr-exit" aria-label="Beenden">✕</button>
    <div class="rnr-body rnr-rest">
      <div class="rnr-kicker">Pause</div>
      <div class="rnr-focus">
        <div class="rnr-ring-wrap">
          <svg viewBox="0 0 160 160"><circle class="rnr-ring-bg" cx="80" cy="80" r="72"/><circle class="rnr-ring-fg" id="rnr-ring" cx="80" cy="80" r="72"/></svg>
          <div class="rnr-ring-inner"><div class="rnr-count" id="rnr-count">${fmtT(step.secs)}</div><div class="rnr-state">durchatmen</div></div>
        </div>
      </div>
      <div class="rnr-next-big">Gleich: <b>${nxt ? nxt.ex.name : 'Abschluss'}</b>${nxt && nxt.rounds > 1 ? ' · Runde ' + nxt.round + '/' + nxt.rounds : ''}</div>
      <div class="rnr-actions">
        <button class="btn-ghost" id="rnr-prev">‹</button>
        <button class="btn-ghost" id="rnr-plus">+15s</button>
        <button class="btn-primary" id="rnr-next">Weiter ▶</button>
      </div>
    </div>`;
  ov.querySelector('#rnr-exit').onclick = confirmExit;
  ov.querySelector('#rnr-prev').onclick = () => runnerGo(-1);
  ov.querySelector('#rnr-next').onclick = () => runnerGo(1);
  ov.querySelector('#rnr-plus').onclick = () => { runner.remain += 15; runner.total += 15; paintCount(); };
  startTick(step.secs, step.secs, () => { beep(); runnerGo(1); });
}

// ── Arbeits-Schritt (eine Übung), aufgeräumt mit einem klaren Fokus ──
function renderRunnerWork(ov, step, pct, workIdx, totalWork) {
  const ex = step.ex;
  const pd = parseDose(ex.dose);
  const key = step.bi + '.' + step.ei;
  const log = draft.logs[key];
  const showW = step.blockType === 'main' && ex.weight !== '–';
  const timed = pd.mode === 'time';
  const nxt = nextWorkStep(runner.idx + 1);

  ov.innerHTML = `
    <div class="rnr-bar"><div class="rnr-fill" style="width:${pct}%"></div></div>
    <button class="rnr-exit" id="rnr-exit" aria-label="Beenden">✕</button>
    <div class="rnr-body rnr-work">
      <div class="rnr-kicker">${step.blockTitle}${step.rounds > 1 ? ' · Runde ' + step.round + '/' + step.rounds : ''} · ${workIdx}/${totalWork}</div>
      <h2 class="rnr-title">${ex.name}</h2>
      ${timed ? `
        <div class="rnr-focus">
          <div class="rnr-ring-wrap">
            <svg viewBox="0 0 160 160"><circle class="rnr-ring-bg" cx="80" cy="80" r="72"/><circle class="rnr-ring-fg" id="rnr-ring" cx="80" cy="80" r="72"/></svg>
            <div class="rnr-ring-inner"><div class="rnr-count" id="rnr-count">${fmtT(pd.secs)}</div><div class="rnr-state" id="rnr-state">gleich geht's los…</div></div>
          </div>
          <button class="rnr-pause" id="rnr-pause">⏸ Pause</button>
        </div>`
      : `
        <div class="rnr-focus rnr-focus-reps">
          <div class="rnr-reps-dose">${ex.dose} ${weightBadge(ex.weight)}</div>
          <div class="rnr-state">${pd.sides > 1 ? 'beide Seiten · in deinem Tempo' : 'in deinem Tempo'}</div>
        </div>`}
      <div class="rnr-cue">${ex.cue}</div>
      ${ex.video ? '<button class="rnr-demo" id="rnr-vid">🎥 Technik-Video ansehen</button><div class="vid-box" id="rnr-vidbox"></div>' : ''}
      ${showW ? '<div class="rnr-wrow"><span class="rnr-wlabel">Gewicht (kg)</span><div class="chip-row wchips" id="rnr-w">' + WEIGHTS.map(w => `<button class="chip ${log.weight === w ? 'active' : ''}" data-w="${w}">${w}</button>`).join('') + '</div></div>' : ''}
      <div class="rnr-actions">
        <button class="btn-ghost" id="rnr-prev" aria-label="Zurück">‹</button>
        ${timed ? '<button class="btn-ghost" id="rnr-next">Überspringen ▶</button>'
                : '<button class="btn-primary big" id="rnr-next">Fertig ▶</button>'}
      </div>
      <div class="rnr-next-foot">Als Nächstes: <b>${nxt ? nxt.ex.name : 'Abschluss 🎉'}</b></div>
    </div>`;

  ov.querySelector('#rnr-exit').onclick = confirmExit;
  ov.querySelector('#rnr-prev').onclick = () => runnerGo(-1);
  ov.querySelector('#rnr-next').onclick = () => runnerGo(1);
  if (ex.video) wireVideoToggle(ov.querySelector('#rnr-vid'), ov.querySelector('#rnr-vidbox'), ex.video);
  if (showW) ov.querySelector('#rnr-w').onclick = e => {
    const b = e.target.closest('button[data-w]'); if (!b) return;
    log.weight = Number(b.dataset.w);
    ov.querySelectorAll('#rnr-w button').forEach(x => x.classList.toggle('active', x === b));
  };

  if (timed) {
    const pb = ov.querySelector('#rnr-pause');
    if (pb) pb.onclick = rnrPauseToggle;
    startTimedFlow(pd);
  }
}

// Zeit-Übung: 3s Vorbereitung → automatischer Countdown → (bei 2 Seiten) Wechsel → weiter
function startTimedFlow(pd) {
  runner.phase = 1;
  const state = txt => { const e = document.getElementById('rnr-state'); if (e) e.textContent = txt; };

  const beginHold = () => {
    const label = pd.sides > 1 ? 'Seite ' + runner.phase + '/' + pd.sides + ' · halten' : 'halten';
    runner._resume = () => { state(label); startTick(runner.remain, pd.secs, holdDone); };
    state(label);
    startTick(pd.secs, pd.secs, holdDone);
  };

  const holdDone = () => {
    beep();
    if (pd.sides > 1 && runner.phase < pd.sides) {
      runner.phase++;
      runner._resume = () => { state('Seite wechseln!'); startTick(runner.remain, 4, beginHold); };
      state('Seite wechseln!');
      startTick(4, 4, beginHold);
    } else {
      runnerGo(1);
    }
  };

  // 3s Vorbereitung, läuft von allein los
  runner._resume = () => { state("gleich geht's los…"); startTick(runner.remain, 3, beginHold); };
  state("gleich geht's los…");
  startTick(3, 3, beginHold);
}

function renderRunnerFinish(ov) {
  if (runner.int) { clearInterval(runner.int); runner.int = null; }
  ov.innerHTML = `
    <div class="rnr-body rnr-finish">
      <div class="big">🎉</div>
      <h2 class="rnr-title">Geschafft!</h2>
      <p class="muted">${activeDay.name}</p>
      <div class="rnr-wlabel">Wie war's?</div>
      <div class="chip-row" id="rnr-feel">${[1,2,3,4].map(v => `<button class="chip feel ${draft.rpe === v ? 'active' : ''}" data-val="${v}">${FEEL[v]}</button>`).join('')}</div>
      <textarea id="rnr-notes" rows="2" placeholder="Notiz (optional)…">${draft.notes}</textarea>
      <button class="btn-primary full big" id="rnr-save">✓ Speichern</button>
      <button class="btn-ghost full" id="rnr-prev">‹ Zurück</button>
    </div>`;
  ov.querySelector('#rnr-feel').onclick = e => {
    const b = e.target.closest('button[data-val]'); if (!b) return;
    draft.rpe = Number(b.dataset.val);
    ov.querySelectorAll('#rnr-feel button').forEach(x => x.classList.toggle('active', x === b));
  };
  ov.querySelector('#rnr-notes').oninput = e => draft.notes = e.target.value;
  ov.querySelector('#rnr-prev').onclick = () => runnerGo(-1);
  ov.querySelector('#rnr-save').onclick = () => { closeRunner(); finishWorkout(); };
}

// ═══════════════════════════════════════════════════════════════════════════
//  Navigation
// ═══════════════════════════════════════════════════════════════════════════
let currentBackView = 'home';

function switchView(v) {
  if (runner) closeRunner();
  currentView = v;
  stopTimer();
  renderHeader();
  document.querySelectorAll('.tabbtn').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  if (v === 'home') renderHome();
  else if (v === 'plan') renderPlan();
  else if (v === 'history') renderHistory();
  document.getElementById('view').scrollTo(0, 0);
  window.scrollTo(0, 0);
}

document.querySelectorAll('.tabbtn').forEach(btn => {
  btn.onclick = () => { currentBackView = btn.dataset.view; switchView(btn.dataset.view); };
});

// ── Service Worker (für PWA / Offline, nur über http/https aktiv) ─────────────
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// ── Init ──────────────────────────────────────────────────────────────────────
renderHeader();
switchView('home');
