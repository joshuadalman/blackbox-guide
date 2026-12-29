(() => {
  const STORAGE_KEY = "blackbox_field_guide_v1";
  const DATA = window.BLACKBOX_DATA;
  const $ = (id) => document.getElementById(id);

  const defaultState = () => ({
    studied: {},      // lessonId -> true
    studiedDates: {}, // lessonId -> "YYYY-MM-DD"
    notes: {},        // lessonId -> string
    drillStats: {},   // drillId -> { attempts, correct, lastWrong }
    labs: {},         // labId -> { offense, logs, patched }
    dailyGoal: { label: "Daily Reps", target: 10 },
    dailyLog: {}      // "YYYY-MM-DD" -> [{ pts, reason, auto }]
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
    } catch {
      return defaultState();
    }
  }

  let STATE = loadState();
  if (!STATE.dailyGoal) STATE.dailyGoal = { label: "Daily Reps", target: 10 };
  if (!STATE.dailyLog) STATE.dailyLog = {};
  if (!STATE.studiedDates) STATE.studiedDates = {};
  // Backfill any already-studied chapters onto today so the Chapter icon appears cleanly
  Object.keys(STATE.studied || {}).forEach((lid) => {
    if (STATE.studied[lid] && !STATE.studiedDates[lid]) STATE.studiedDates[lid] = todayISO();
  });

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  let SELECTED_ISO = todayISO();
  let CAL_OPEN = true;
  let CAL_MODE = "week"; // "week" | "month"
  let CAL_YEAR = new Date().getFullYear();
  let CAL_MONTH = new Date().getMonth();
  let ACTIVE_PHASE = "phase1";
  let ACTIVE_DRILL_TRACK = "all";
  let ACTIVE_REF_CAT = "all";
  let DRILL_QUEUE = [];
  let DRILL_IDX = 0;
  let DRILL_ANSWERED = false;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE));
    } catch {}
    renderStats();
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied to clipboard ✓");
    } catch {
      prompt("Copy command:", text);
    }
  }

  // ==================== DAILY GOAL & ACTIVITY CALENDAR ====================
  function getDayEntries(iso) {
    const list = STATE.dailyLog?.[iso];
    return Array.isArray(list) ? list : [];
  }
  function getDayTotal(iso) {
    return getDayEntries(iso).reduce((sum, e) => sum + Number(e.pts || 0), 0);
  }
  function getDayChapters(iso) {
    return DATA.lessons.filter((l) => STATE.studied[l.id] && STATE.studiedDates?.[l.id] === iso);
  }
  // Crisp 8-bit pixel SVG micro-icons (Microchip = Daily Goal, Floppy Disk = Chapter, Terminal >_ = Reps)
  const IC_GOAL = `<svg class="cal-ic cal-ic-goal" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-label="Daily Goal Hit"><path fill="currentColor" fill-rule="evenodd" d="M5 1h2v2H5V1zm4 0h2v2H9V1zM5 13h2v2H5v-2zm4 0h2v2H9v-2zM1 5h2v2H1V5zm0 4h2v2H1V9zm12-4h2v2h-2V5zm0 4h2v2h-2V9zM3 3h10v10H3V3zm2 2v6h6V5H5zm2 2h2v2H7V7z"/></svg>`;
  const IC_CHAPTER = `<svg class="cal-ic cal-ic-chap" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-label="Chapter Completed"><path fill="currentColor" fill-rule="evenodd" d="M2 2h10l2 2v10H2V2zm3 1v4h5V3H5zm3 1h1v2H8V4zM4 9v4h8V9H4z"/></svg>`;
  const IC_REPS = `<svg class="cal-ic cal-ic-reps" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-label="Reps Logged"><path fill="currentColor" d="M2 3h2v2H2V3zm2 2h2v2H4V5zm2 2h2v2H6V7zM4 9h2v2H4V9zm-2 2h2v2H2v-2zm7 0h5v2H9v-2z"/></svg>`;
  function addDailyPoints(pts, reason, auto = false, overrideIso = null) {
    const n = Math.max(1, Math.round(Number(pts || 1)));
    const iso = overrideIso || (auto ? todayISO() : SELECTED_ISO);
    if (!STATE.dailyLog) STATE.dailyLog = {};
    if (!Array.isArray(STATE.dailyLog[iso])) STATE.dailyLog[iso] = [];
    STATE.dailyLog[iso].push({ pts: n, reason: String(reason || "Study"), auto: Boolean(auto) });
    saveState();
    renderDailyAndCalendar();
  }
  function undoDailyPoints(iso) {
    const list = getDayEntries(iso);
    if (!list.length) return;
    list.pop();
    if (!list.length) delete STATE.dailyLog[iso];
    saveState();
    renderDailyAndCalendar();
    showToast("Undid last daily entry.");
  }
  window.BLACKBOX_CREDIT = (pts = 1, reason = "Rep") => addDailyPoints(pts, reason, true, todayISO());

  function fmtShortDate(iso) {
    const d = new Date(`${iso}T12:00:00`);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  function renderDailyAndCalendar() {
    const strip = $("bbxDailyStrip");
    const cal = $("bbxCalCard");
    if (!strip) return;

    const goal = Math.max(1, Number(STATE.dailyGoal?.target || 10));
    const label = String(STATE.dailyGoal?.label || "Daily Reps").trim() || "Daily Reps";
    const today = todayISO();
    const isToday = SELECTED_ISO === today;
    const entries = getDayEntries(SELECTED_ISO);
    const total = entries.reduce((s, e) => s + Number(e.pts || 0), 0);
    const autoPts = entries.filter((e) => e.auto).reduce((s, e) => s + Number(e.pts || 0), 0);
    const pct = Math.min(100, Math.round((total / goal) * 100));
    const hit = total >= goal;

    strip.innerHTML = `
      <div class="daily-slim-top">
        <div class="daily-slim-label">
          ${esc(label)}${isToday ? "" : ` <span class="daily-slim-sub">· ${esc(fmtShortDate(SELECTED_ISO))}</span>`}${autoPts > 0 ? ` <span class="daily-slim-sub">(+${autoPts} app)</span>` : ""}
        </div>
        <div class="daily-slim-count mono ${hit ? "is-hit" : ""}">${total}<span> / ${goal}${hit ? " ★" : ""}</span></div>
      </div>
      <div class="daily-slim-bar">
        <div class="daily-slim-fill ${hit ? "is-hit" : ""}" style="width:${pct}%;"></div>
      </div>
      <div class="daily-slim-actions">
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button class="btn btn-xs btn-primary mono" type="button" data-daily-add="1">+1</button>
          <button class="btn btn-xs btn-primary mono" type="button" data-daily-add="2">+2</button>
          <button class="btn btn-xs btn-primary mono" type="button" data-daily-add="5">+5</button>
          ${entries.length ? `<button class="btn btn-xs" type="button" id="btnDailyUndo">Undo</button>` : ""}
          ${!isToday ? `<button class="btn btn-xs" type="button" id="btnDailyToday">Today</button>` : ""}
        </div>
        <button class="btn btn-xs" type="button" id="btnToggleCal">${CAL_OPEN ? "Calendar ▴" : "Calendar ▾"}</button>
      </div>`;

    strip.querySelectorAll("[data-daily-add]").forEach((b) => {
      b.addEventListener("click", () => {
        const n = Number(b.dataset.dailyAdd || 1);
        addDailyPoints(n, "Manual Study", false, SELECTED_ISO);
        showToast(`+${n} ${label} ✓`);
      });
    });
    $("btnDailyUndo")?.addEventListener("click", () => undoDailyPoints(SELECTED_ISO));
    $("btnDailyToday")?.addEventListener("click", () => {
      SELECTED_ISO = today;
      const now = new Date();
      CAL_YEAR = now.getFullYear();
      CAL_MONTH = now.getMonth();
      renderDailyAndCalendar();
    });
    $("btnToggleCal")?.addEventListener("click", () => {
      CAL_OPEN = !CAL_OPEN;
      renderDailyAndCalendar();
    });

    if (!cal) return;
    if (!CAL_OPEN) {
      cal.style.display = "none";
      return;
    }
    cal.style.display = "block";

    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    let cells = [];
    let title = "";

    if (CAL_MODE === "week") {
      const anchor = new Date(`${SELECTED_ISO}T12:00:00`);
      const monOffset = (anchor.getDay() + 6) % 7;
      const mon = new Date(anchor);
      mon.setDate(anchor.getDate() - monOffset);
      const sun = new Date(mon);
      sun.setDate(mon.getDate() + 6);
      title = `${mon.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${sun.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
      for (let i = 0; i < 7; i++) {
        const d = new Date(mon);
        d.setDate(mon.getDate() + i);
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        cells.push({ iso, num: d.getDate(), outside: false });
      }
    } else {
      const first = new Date(CAL_YEAR, CAL_MONTH, 1);
      title = first.toLocaleDateString(undefined, { month: "long", year: "numeric" });
      const lead = (first.getDay() + 6) % 7;
      const daysInMo = new Date(CAL_YEAR, CAL_MONTH + 1, 0).getDate();
      for (let i = 0; i < lead; i++) cells.push({ empty: true });
      for (let day = 1; day <= daysInMo; day++) {
        const iso = `${CAL_YEAR}-${String(CAL_MONTH + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        cells.push({ iso, num: day, outside: false });
      }
    }

    const selChapters = getDayChapters(SELECTED_ISO);
    const selParts = [];
    if (total > 0) selParts.push(`${total}/${goal} ${label}`);
    if (selChapters.length) selParts.push(`${selChapters.length} chapter${selChapters.length === 1 ? "" : "s"} (${selChapters.map((c) => c.title.split(":")[0]).join(", ")})`);
    const selSummary = selParts.length
      ? `${fmtShortDate(SELECTED_ISO)}: ${selParts.join(" · ")}`
      : `${fmtShortDate(SELECTED_ISO)}: Nothing logged yet.`;

    cal.innerHTML = `
      <div class="row-between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <div class="row" style="gap:6px;">
          <button class="btn btn-xs" id="btnCalPrev" type="button">←</button>
          <strong style="font-size:0.84rem;">${esc(title)}</strong>
          <button class="btn btn-xs" id="btnCalNext" type="button">→</button>
        </div>
        <div class="pill-group" role="group" aria-label="Calendar Range">
          <button class="pill-btn ${CAL_MODE === "week" ? "active" : ""}" id="btnCalWeek" type="button">Week</button>
          <button class="pill-btn ${CAL_MODE === "month" ? "active" : ""}" id="btnCalMonth" type="button">Month</button>
        </div>
      </div>
      <div class="cal-grid">
        ${dayNames.map((n) => `<div class="cal-dow">${n}</div>`).join("")}
        ${cells.map((c) => {
          if (c.empty) return `<div class="cal-cell empty"></div>`;
          const tot = getDayTotal(c.iso);
          const chaps = getDayChapters(c.iso);
          const isHit = tot >= goal;
          const hasReps = tot > 0;
          const hasChap = chaps.length > 0;
          const isSel = c.iso === SELECTED_ISO;
          const isT = c.iso === today;
          const marks = [
            isHit ? IC_GOAL : (hasReps ? IC_REPS : ""),
            hasChap ? IC_CHAPTER : ""
          ].filter(Boolean).join("");
          return `
            <button type="button" class="cal-cell ${isSel ? "selected" : ""} ${isT ? "today" : ""} ${isHit ? "hit" : ""}" data-cal-iso="${esc(c.iso)}">
              <span class="cal-num mono">${c.num}</span>
              <span class="cal-marks">${marks}</span>
            </button>`;
        }).join("")}
      </div>
      <div class="cal-legend">
        <span class="cal-leg-item">${IC_GOAL} Daily Goal (${goal}+)</span>
        <span class="cal-leg-item">${IC_CHAPTER} Chapter Done</span>
        <span class="cal-leg-item">${IC_REPS} Reps</span>
      </div>
      <div class="cal-detail-bar">${esc(selSummary)}</div>`;

    $("btnCalWeek")?.addEventListener("click", () => { CAL_MODE = "week"; renderDailyAndCalendar(); });
    $("btnCalMonth")?.addEventListener("click", () => { CAL_MODE = "month"; renderDailyAndCalendar(); });
    $("btnCalPrev")?.addEventListener("click", () => {
      if (CAL_MODE === "week") {
        const d = new Date(`${SELECTED_ISO}T12:00:00`);
        d.setDate(d.getDate() - 7);
        SELECTED_ISO = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      } else {
        CAL_MONTH -= 1;
        if (CAL_MONTH < 0) { CAL_MONTH = 11; CAL_YEAR -= 1; }
      }
      renderDailyAndCalendar();
    });
    $("btnCalNext")?.addEventListener("click", () => {
      if (CAL_MODE === "week") {
        const d = new Date(`${SELECTED_ISO}T12:00:00`);
        d.setDate(d.getDate() + 7);
        SELECTED_ISO = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      } else {
        CAL_MONTH += 1;
        if (CAL_MONTH > 11) { CAL_MONTH = 0; CAL_YEAR += 1; }
      }
      renderDailyAndCalendar();
    });
    cal.querySelectorAll("[data-cal-iso]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SELECTED_ISO = btn.dataset.calIso;
        renderDailyAndCalendar();
      });
    });
  }

  // ==================== STATS ====================
  function getWeakDrillIds() {
    return DATA.drills
      .filter((d) => {
        const s = STATE.drillStats[d.id];
        return s && s.lastWrong;
      })
      .map((d) => d.id);
  }

  function renderStats() {
    const weakCount = getWeakDrillIds().length;
    const badge = $("navWeakBadge");
    if (badge) {
      if (weakCount > 0) {
        badge.textContent = String(weakCount);
        badge.style.display = "inline-block";
      } else {
        badge.style.display = "none";
      }
    }
  }

  // ==================== TABS ====================
  function switchTab(tabName) {
    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
  }

  // ==================== LEARN TAB (4-PHASE ROADMAP + CHUNKED CHAPTERS + INSTANT CHECKS) ====================
  function renderStudy() {
    const grid = $("phaseGrid");
    const box = $("studyList");
    const phases = DATA.phases || [];

    if (grid) {
      grid.innerHTML = phases.map((ph) => {
        const list = DATA.lessons.filter((l) => l.phase === ph.id);
        const done = list.filter((l) => STATE.studied[l.id]).length;
        const pct = list.length ? Math.round((done / list.length) * 100) : 0;
        const active = ACTIVE_PHASE === ph.id;
        return `
          <button class="phase-card ${active ? "active" : ""}" type="button" data-phase="${esc(ph.id)}">
            <div class="row-between" style="width:100%;">
              <span class="phase-num mono">${esc(ph.num)}</span>
              <span class="badge ${done === list.length && list.length ? "badge-good" : ""} mono">${done}/${list.length}</span>
            </div>
            <div class="phase-title">${esc(ph.title)}</div>
            <div class="phase-desc">${esc(ph.desc)}</div>
            <div class="phase-bar"><div class="phase-bar-fill" style="width:${pct}%;"></div></div>
          </button>`;
      }).join("");
    }

    const activeMeta = phases.find((p) => p.id === ACTIVE_PHASE) || phases[0];
    const lessons = DATA.lessons
      .filter((l) => l.phase === ACTIVE_PHASE)
      .sort((a, b) => Number(a.step || 0) - Number(b.step || 0));

    const cardsHtml = lessons.map((l) => {
      const done = Boolean(STATE.studied[l.id]);
      const note = STATE.notes[l.id] || "";
      const lvlCls = l.level === "Basic" ? "badge-good" : (l.level === "Core" ? "badge-accent" : "");
      const chkHtml = l.check ? `
        <div class="chapter-check" data-check-lesson="${esc(l.id)}">
          <div class="chapter-check-title">Quick Check · Did It Stick?</div>
          <div class="chapter-check-q">${esc(l.check.q)}</div>
          <div class="chapter-check-opts">
            ${l.check.opts.map((opt, idx) => `
              <button class="drill-opt" type="button" data-chk-opt="${idx}" data-chk-id="${esc(l.id)}">${esc(opt)}</button>
            `).join("")}
          </div>
          <div class="chapter-check-fb" id="chkFb-${esc(l.id)}"></div>
        </div>` : "";
      const linksHtml = (l.links && l.links.length) ? `
        <div class="deep-links">
          <span class="deep-links-lbl">Free Deep-Dive:</span>
          ${l.links.map((lk) => `
            <a class="deep-link-pill" href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer">${esc(lk.label)} ↗</a>
          `).join("")}
        </div>` : "";

      return `
        <article class="lesson-card ${done ? "is-done" : ""}" data-lesson="${esc(l.id)}">
          <div class="lesson-summary" data-toggle-lesson="${esc(l.id)}">
            <div>
              <div class="lesson-meta" style="margin-top:0;margin-bottom:4px;">
                <span class="badge ${lvlCls} mono">Chapter ${esc(l.step || 1)} · ${esc(l.level || "Basic")}</span>
                ${done ? `<span class="badge badge-good">✓ Studied</span>` : ""}
              </div>
              <div class="lesson-title">${esc(l.title)}</div>
              <div class="lesson-plain-preview">${esc(l.plain || l.summary || "")}</div>
            </div>
            <span class="mono" style="color:var(--muted);font-weight:800;">▾</span>
          </div>
          <div class="lesson-body">
            <div class="chapter-block">
              <div class="chapter-kicker">1 · In Plain English</div>
              <p class="chapter-plain">${esc(l.plain || l.summary || "")}</p>
            </div>
            <div class="chapter-block">
              <div class="chapter-kicker">2 · Key Takeaways</div>
              <ul class="lesson-points">
                ${l.points.map((p) => `<li>${esc(p)}</li>`).join("")}
              </ul>
            </div>
            <div class="chapter-block">
              <div class="chapter-kicker">3 · Real Example</div>
              <div class="code-box">
                <div class="code-head">
                  <span>${esc(l.codeLabel)}</span>
                  <button class="btn btn-xs copy-btn" data-copy="${esc(l.code)}" type="button">Copy</button>
                </div>
                <pre><code>${esc(l.code)}</code></pre>
              </div>
              <div class="code-box">
                <div class="code-head">
                  <span>Try Live on Your Mac</span>
                  <button class="btn btn-xs copy-btn" data-copy="${esc(l.tryCmd)}" type="button">Copy</button>
                </div>
                <pre><code>${esc(l.tryCmd)}</code></pre>
              </div>
            </div>
            ${chkHtml}
            ${linksHtml}
            <div class="row-between" style="margin-top:14px;padding-top:10px;border-top:1px solid var(--border);flex-wrap:wrap;">
              <label class="lab-check-lbl">
                <input type="checkbox" data-mark-studied="${esc(l.id)}" ${done ? "checked" : ""} />
                <span>Mark chapter studied</span>
              </label>
              <span style="font-size:0.74rem;color:var(--muted);">Your notes save automatically</span>
            </div>
            <textarea class="lesson-note-box" data-lesson-note="${esc(l.id)}" placeholder="Write what clicked, commands you ran, or questions to revisit...">${esc(note)}</textarea>
          </div>
        </article>`;
    }).join("");

    box.innerHTML = `
      <div class="track-section">
        <div class="track-section-head">
          <span class="track-section-title">${esc(activeMeta ? `${activeMeta.num} · ${activeMeta.title}` : "Chapters")}</span>
          <span style="font-size:0.76rem;color:var(--muted);">Read in order: Chapter 1 → ${lessons.length}</span>
        </div>
        <div class="stack" style="gap:10px;">
          ${cardsHtml}
        </div>
      </div>`;
  }

  // ==================== DRILLS TAB ====================
  function buildDrillQueue(shuffle = false) {
    let pool = [];
    if (ACTIVE_DRILL_TRACK === "weak") {
      const weakSet = new Set(getWeakDrillIds());
      pool = DATA.drills.filter((d) => weakSet.has(d.id));
    } else if (ACTIVE_DRILL_TRACK === "all") {
      pool = [...DATA.drills];
    } else {
      pool = DATA.drills.filter((d) => d.track === ACTIVE_DRILL_TRACK);
    }
    if (shuffle) {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
    }
    DRILL_QUEUE = pool;
    DRILL_IDX = 0;
    DRILL_ANSWERED = false;
    renderDrill();
  }

  function recordDrillResult(drillId, isCorrect) {
    const prev = STATE.drillStats[drillId] || { attempts: 0, correct: 0, lastWrong: false };
    STATE.drillStats[drillId] = {
      attempts: prev.attempts + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      lastWrong: !isCorrect
    };
    saveState();
    addDailyPoints(1, "Drill", true, todayISO());
  }

  function normalizeCmd(str) {
    return String(str || "").trim().replace(/\s+/g, " ");
  }

  function renderDrill() {
    const stage = $("drillStage");
    if (!DRILL_QUEUE.length) {
      stage.innerHTML = `
        <div class="card-soft" style="text-align:center;padding:24px;">
          <strong>${ACTIVE_DRILL_TRACK === "weak" ? "No weak drills right now." : "No drills in this filter."}</strong>
          <div style="font-size:0.82rem;color:var(--muted);margin-top:4px;">Switch to "All" to run through packets, HTTP, terminal, and Python drills.</div>
        </div>`;
      return;
    }

    const d = DRILL_QUEUE[DRILL_IDX % DRILL_QUEUE.length];
    const stat = STATE.drillStats[d.id];
    const statText = stat ? `${stat.correct}/${stat.attempts} right` : "New";

    let interactionHtml = "";
    if (d.type === "mcq") {
      interactionHtml = `
        <div class="drill-options">
          ${d.options.map((opt, idx) => `
            <button class="drill-opt" type="button" data-drill-opt="${idx}">${esc(opt)}</button>
          `).join("")}
        </div>`;
    } else {
      interactionHtml = `
        <form id="cmdDrillForm">
          <div class="terminal-input-wrap">
            <span class="terminal-prompt">${esc(d.prompt || "$")}</span>
            <input type="text" class="terminal-input" id="cmdDrillInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the real command..." />
          </div>
          <div class="row" style="margin-top:10px;gap:8px;">
            <button class="btn btn-primary btn-sm" type="submit">Run Check</button>
            <button class="btn btn-sm" id="btnRevealCmd" type="button">Show Answer</button>
          </div>
        </form>`;
    }

    stage.innerHTML = `
      <div class="drill-card">
        <div class="row-between" style="flex-wrap:wrap;">
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="badge badge-accent">${esc(DATA.tracks[d.track] || d.track)}</span>
            <span class="badge">${esc(d.label)}</span>
          </div>
          <span class="badge mono">${DRILL_IDX + 1} / ${DRILL_QUEUE.length} · ${esc(statText)}</span>
        </div>

        <div class="code-box" style="margin-top:10px;">
          <div class="code-head"><span>Live Evidence / Prompt</span></div>
          <pre><code>${esc(d.snippet)}</code></pre>
        </div>

        <div class="drill-q">${esc(d.question)}</div>
        ${interactionHtml}
        <div id="drillFeedbackSlot"></div>
      </div>`;

    if (d.type === "cmd") {
      const inp = $("cmdDrillInput");
      if (inp) inp.focus();
      $("cmdDrillForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        if (DRILL_ANSWERED) return;
        const userAns = normalizeCmd(inp.value);
        if (!userAns) return;
        const matched = d.accepted.some((a) => normalizeCmd(a).toLowerCase() === userAns.toLowerCase());
        DRILL_ANSWERED = true;
        recordDrillResult(d.id, matched);
        $("drillFeedbackSlot").innerHTML = `
          <div class="drill-feedback ${matched ? "ok" : "bad"}">
            <strong>${matched ? "✓ Exact match" : "✗ Not quite"}</strong>
            ${!matched ? `<div style="margin-top:4px;">Expected: <code class="mono">${esc(d.displayAnswer)}</code></div>` : ""}
            <div style="margin-top:6px;">${esc(d.explain)}</div>
          </div>`;
      });
      $("btnRevealCmd")?.addEventListener("click", () => {
        if (DRILL_ANSWERED) return;
        DRILL_ANSWERED = true;
        recordDrillResult(d.id, false);
        $("drillFeedbackSlot").innerHTML = `
          <div class="drill-feedback">
            <strong>Answer:</strong> <code class="mono">${esc(d.displayAnswer)}</code>
            <div style="margin-top:6px;">${esc(d.explain)}</div>
          </div>`;
      });
    } else {
      stage.querySelectorAll("[data-drill-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (DRILL_ANSWERED) return;
          DRILL_ANSWERED = true;
          const chosen = Number(btn.dataset.drillOpt);
          const ok = chosen === d.answer;
          recordDrillResult(d.id, ok);
          stage.querySelectorAll("[data-drill-opt]").forEach((b) => {
            const idx = Number(b.dataset.drillOpt);
            b.disabled = true;
            if (idx === d.answer) b.classList.add("correct");
            else if (idx === chosen && !ok) b.classList.add("wrong");
          });
          $("drillFeedbackSlot").innerHTML = `
            <div class="drill-feedback ${ok ? "ok" : "bad"}">
              <strong>${ok ? "✓ Correct" : "✗ Missed — added to Weak Drills"}</strong>
              <div style="margin-top:5px;">${esc(d.explain)}</div>
            </div>`;
        });
      });
    }
  }

  // ==================== REFERENCE TAB ====================
  function renderReference() {
    const q = ($("refSearchInput")?.value || "").trim().toLowerCase();
    const rows = DATA.reference.filter((r) => {
      if (ACTIVE_REF_CAT !== "all" && r.cat !== ACTIVE_REF_CAT) return false;
      if (!q) return true;
      return `${r.key} ${r.title} ${r.desc} ${r.tip}`.toLowerCase().includes(q);
    });
    const box = $("refResults");
    if (!rows.length) {
      box.innerHTML = `<div class="card-soft" style="text-align:center;color:var(--muted);">No matching reference entries.</div>`;
      return;
    }
    box.innerHTML = rows.map((r) => `
      <div class="ref-row">
        <div class="ref-top">
          <span class="ref-key">${esc(r.key)}</span>
          <div class="row" style="gap:6px;">
            <span class="badge">${esc(r.title)}</span>
            <button class="btn btn-xs copy-btn" data-copy="${esc(r.key)}" type="button">Copy</button>
          </div>
        </div>
        <div class="ref-desc">${esc(r.desc)}</div>
        <div class="ref-tip">${esc(r.tip)}</div>
      </div>`).join("");
  }

  // ==================== LABS TAB ====================
  function renderLabs() {
    const box = $("labsList");
    box.innerHTML = DATA.labs.map((lab) => {
      const st = STATE.labs[lab.id] || { offense: false, logs: false, patched: false };
      const allDone = st.offense && st.logs && st.patched;
      return `
        <article class="lab-card" style="${allDone ? "border-left:4px solid var(--primary);" : ""}">
          <div class="row-between" style="flex-wrap:wrap;margin-bottom:6px;">
            <strong style="font-size:0.96rem;">${esc(lab.title)}</strong>
            ${allDone ? `<span class="badge badge-good">✓ Complete</span>` : `<span class="badge">Hands-On</span>`}
          </div>
          <p style="margin:0 0 10px;font-size:0.84rem;color:var(--muted);">${esc(lab.goal)}</p>

          <div class="code-box">
            <div class="code-head">
              <span>Starter Command</span>
              <button class="btn btn-xs copy-btn" data-copy="${esc(lab.cmd)}" type="button">Copy</button>
            </div>
            <pre><code>${esc(lab.cmd)}</code></pre>
          </div>

          <div style="margin-top:10px;">
            <strong style="font-size:0.8rem;color:var(--warn);text-transform:uppercase;letter-spacing:0.04em;">Offense (Terminal / Python)</strong>
            <ol class="lesson-points" style="margin-top:4px;">
              ${lab.offenseSteps.map((s) => `<li>${esc(s)}</li>`).join("")}
            </ol>
          </div>

          <div style="margin-top:8px;">
            <strong style="font-size:0.8rem;color:var(--primary);text-transform:uppercase;letter-spacing:0.04em;">Defense (Logs / Packets / Code Patch)</strong>
            <ol class="lesson-points" style="margin-top:4px;">
              ${lab.defenseSteps.map((s) => `<li>${esc(s)}</li>`).join("")}
            </ol>
          </div>

          <div class="lab-checks">
            <label class="lab-check-lbl">
              <input type="checkbox" data-lab-chk="${esc(lab.id)}" data-lab-part="offense" ${st.offense ? "checked" : ""} />
              <span>Attack Executed</span>
            </label>
            <label class="lab-check-lbl">
              <input type="checkbox" data-lab-chk="${esc(lab.id)}" data-lab-part="logs" ${st.logs ? "checked" : ""} />
              <span>Logs / Packets Read</span>
            </label>
            <label class="lab-check-lbl">
              <input type="checkbox" data-lab-chk="${esc(lab.id)}" data-lab-part="patched" ${st.patched ? "checked" : ""} />
              <span>Code Patched</span>
            </label>
          </div>
        </article>`;
    }).join("");
  }

  // ==================== SETTINGS (THEME, DENSITY, BACKUP, UPDATES) ====================
  function applyTheme(t) {
    const mode = t === "dark" ? "dark" : "light";
    if (mode === "dark") document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    try { localStorage.setItem("bbx_theme", mode); } catch {}
    $("btnThemeLight")?.classList.toggle("active", mode === "light");
    $("btnThemeDark")?.classList.toggle("active", mode === "dark");
  }

  function applyDensity(d) {
    const mode = (d === "compact" || d === "comfortable") ? d : "default";
    document.documentElement.dataset.density = mode;
    try { localStorage.setItem("bbx_density", mode); } catch {}
    $("btnDensityCompact")?.classList.toggle("active", mode === "compact");
    $("btnDensityDefault")?.classList.toggle("active", mode === "default");
    $("btnDensityComfortable")?.classList.toggle("active", mode === "comfortable");
  }

  // ==================== WIRE EVENTS ====================
  function init() {
    applyTheme(localStorage.getItem("bbx_theme") || "light");
    applyDensity(localStorage.getItem("bbx_density") || "default");

    document.querySelectorAll(".nav-btn").forEach((b) => {
      b.addEventListener("click", () => switchTab(b.dataset.tab));
    });

    $("btnQuickDrillTop")?.addEventListener("click", () => {
      switchTab("drills");
      buildDrillQueue(true);
    });

    // 4-Phase Roadmap selector (smooth-scrolls right to its Chapters on mobile!)
    $("phaseGrid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-phase]");
      if (!btn) return;
      ACTIVE_PHASE = btn.dataset.phase;
      renderStudy();
      if (window.innerWidth <= 720) {
        $("studyList")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    $("studyList")?.addEventListener("click", (e) => {
      const copyBtn = e.target.closest(".copy-btn");
      if (copyBtn) { copyText(copyBtn.dataset.copy || ""); return; }
      const chkBtn = e.target.closest("[data-chk-opt]");
      if (chkBtn) {
        const lid = chkBtn.dataset.chkId;
        const chosen = Number(chkBtn.dataset.chkOpt);
        const lesson = DATA.lessons.find((x) => x.id === lid);
        if (!lesson || !lesson.check) return;
        const wrap = chkBtn.closest(".chapter-check");
        const ok = chosen === lesson.check.ans;
        wrap.querySelectorAll("[data-chk-opt]").forEach((b) => {
          const i = Number(b.dataset.chkOpt);
          b.disabled = true;
          if (i === lesson.check.ans) b.classList.add("correct");
          else if (i === chosen && !ok) b.classList.add("wrong");
        });
        const fb = $(`chkFb-${lid}`);
        if (fb) {
          fb.innerHTML = `<div class="drill-feedback ${ok ? "ok" : "bad"}"><strong>${ok ? "✓ Locked in! (+1 Daily Goal)" : "✗ Review this takeaway:"}</strong> ${esc(lesson.check.why)}</div>`;
        }
        addDailyPoints(1, "Quick Check", true, todayISO());
        return;
      }
      const head = e.target.closest("[data-toggle-lesson]");
      if (head) {
        const card = head.closest(".lesson-card");
        card?.classList.toggle("open");
      }
    });

    $("studyList")?.addEventListener("change", (e) => {
      const chk = e.target.closest("[data-mark-studied]");
      if (!chk) return;
      const lid = chk.dataset.markStudied;
      const wasDone = Boolean(STATE.studied[lid]);
      STATE.studied[lid] = chk.checked;
      if (!STATE.studiedDates) STATE.studiedDates = {};
      if (chk.checked) STATE.studiedDates[lid] = SELECTED_ISO || todayISO();
      else delete STATE.studiedDates[lid];
      saveState();
      if (chk.checked && !wasDone) addDailyPoints(2, "Chapter", true, SELECTED_ISO || todayISO());
      else renderDailyAndCalendar();
      const card = chk.closest(".lesson-card");
      card?.classList.toggle("is-done", chk.checked);
      const openIds = new Set([...document.querySelectorAll(".lesson-card.open")].map((c) => c.dataset.lesson));
      renderStudy();
      openIds.forEach((id) => {
        document.querySelector(`.lesson-card[data-lesson="${id}"]`)?.classList.add("open");
      });
    });

    $("studyList")?.addEventListener("input", (e) => {
      const ta = e.target.closest("[data-lesson-note]");
      if (!ta) return;
      STATE.notes[ta.dataset.lessonNote] = ta.value;
      saveState();
    });

    // Drills filters
    $("drillTrackFilters")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dtrack]");
      if (!btn) return;
      ACTIVE_DRILL_TRACK = btn.dataset.dtrack;
      $("drillTrackFilters").querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      buildDrillQueue(false);
    });
    $("btnNextDrill")?.addEventListener("click", () => {
      if (!DRILL_QUEUE.length) return;
      DRILL_IDX = (DRILL_IDX + 1) % DRILL_QUEUE.length;
      DRILL_ANSWERED = false;
      renderDrill();
    });
    $("btnShuffleDrills")?.addEventListener("click", () => buildDrillQueue(true));

    // Reference search & filters
    $("refSearchInput")?.addEventListener("input", renderReference);
    $("refCatFilters")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-refcat]");
      if (!btn) return;
      ACTIVE_REF_CAT = btn.dataset.refcat;
      $("refCatFilters").querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderReference();
    });

    // Global copy button fallback (reference & labs)
    document.body.addEventListener("click", (e) => {
      if (e.target.closest("#studyList")) return;
      const copyBtn = e.target.closest(".copy-btn");
      if (copyBtn) copyText(copyBtn.dataset.copy || "");
    });

    // Labs checkboxes
    $("labsList")?.addEventListener("change", (e) => {
      const chk = e.target.closest("[data-lab-chk]");
      if (!chk) return;
      const id = chk.dataset.labChk;
      const part = chk.dataset.labPart;
      if (!STATE.labs[id]) STATE.labs[id] = { offense: false, logs: false, patched: false };
      const was = Boolean(STATE.labs[id][part]);
      STATE.labs[id][part] = chk.checked;
      saveState();
      if (chk.checked && !was) addDailyPoints(2, "Lab", true, todayISO());
      renderLabs();
    });

    // Settings modal
    $("btnOpenSettings")?.addEventListener("click", () => {
      if ($("inputDailyGoalLabel")) $("inputDailyGoalLabel").value = STATE.dailyGoal?.label || "Daily Reps";
      if ($("inputDailyGoalTarget")) $("inputDailyGoalTarget").value = Number(STATE.dailyGoal?.target || 10);
      $("settingsModal").classList.add("open");
    });
    $("btnSaveDailyGoal")?.addEventListener("click", () => {
      const lbl = ($("inputDailyGoalLabel")?.value || "").trim() || "Daily Reps";
      const tgt = Math.max(1, Math.min(500, Math.round(Number($("inputDailyGoalTarget")?.value || 10))));
      STATE.dailyGoal = { label: lbl, target: tgt };
      saveState();
      renderDailyAndCalendar();
      showToast(`Daily Goal set to ${tgt} ${lbl} ✓`);
    });
    document.querySelectorAll("[data-close]").forEach((b) => {
      b.addEventListener("click", () => $(b.dataset.close)?.classList.remove("open"));
    });
    $("settingsModal")?.addEventListener("click", (e) => {
      if (e.target === $("settingsModal")) $("settingsModal").classList.remove("open");
    });

    $("btnThemeLight")?.addEventListener("click", () => applyTheme("light"));
    $("btnThemeDark")?.addEventListener("click", () => applyTheme("dark"));
    $("btnDensityCompact")?.addEventListener("click", () => applyDensity("compact"));
    $("btnDensityDefault")?.addEventListener("click", () => applyDensity("default"));
    $("btnDensityComfortable")?.addEventListener("click", () => applyDensity("comfortable"));

    $("btnCheckUpdates")?.addEventListener("click", () => {
      const url = new URL(window.location.href);
      url.searchParams.set("u", String(Date.now()));
      window.location.replace(url.toString());
    });

    $("btnExportData")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(STATE, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `blackbox-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      showToast("Progress exported ✓");
    });

    $("btnImportData")?.addEventListener("click", () => $("importFileInput").click());
    $("importFileInput")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        STATE = { ...defaultState(), ...parsed };
        saveState();
        renderStudy();
        buildDrillQueue(false);
        renderLabs();
        showToast("Progress imported ✓");
      } catch {
        showToast("Invalid backup file.");
      }
      e.target.value = "";
    });

    $("btnResetProgress")?.addEventListener("click", () => {
      if (!confirm("Reset all studied topics, drill stats, reps, and lab checkboxes?")) return;
      STATE = defaultState();
      try { localStorage.removeItem("blackbox_reps_v1"); } catch {}
      saveState();
      renderStudy();
      buildDrillQueue(false);
      renderLabs();
      window.location.reload();
    });

    renderStats();
    renderDailyAndCalendar();
    renderStudy();
    buildDrillQueue(false);
    renderReference();
    renderLabs();
  }

  init();
})();
