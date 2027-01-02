(() => {
  const EMAIL = 'konduruchaitanya99@gmail.com';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  let toastTimer;
  function showToast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2100);
  }

  // Always default to DARK cosmic mode on page load (toggle switches for current session)
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('#themeBtn').textContent = theme === 'dark' ? 'Light' : 'Dark';
  }
  applyTheme('dark');
  $('#themeBtn').addEventListener('click', () => {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  function copyEmail() {
    navigator.clipboard?.writeText(EMAIL).then(
      () => showToast('Copied: ' + EMAIL),
      () => showToast(EMAIL)
    );
  }
  $('#copyEmailHero').addEventListener('click', copyEmail);
  $('#copyEmailFooter').addEventListener('click', copyEmail);

  // ── 1. Full-Page 3D Warp Starfield + Interactive Constellation Overlay ──
  let scrollVel = 0, lastScrollY = scrollY, mx = -999, my = -999;
  (() => {
    const canvas = $('#starCanvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, stars = [], consts = [], shooting = [];

    function init() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      canvas.width = Math.max(1, w * dpr);
      canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starCount = clamp(Math.floor((w * h) / 5600), 140, 290);
      stars = Array.from({ length: starCount }, () => ({
        x: (Math.random() - 0.5) * w * 2,
        y: (Math.random() - 0.5) * h * 2,
        z: Math.random() * w + 1,
        amber: Math.random() < 0.16,
        tw: Math.random() * Math.PI * 2
      }));
      const nodeCount = clamp(Math.floor((w * h) / 34000), 22, 42);
      consts = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() < 0.25 ? 2.6 : 1.7,
        amber: Math.random() < 0.22
      }));
    }

    function frame() {
      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      ctx.clearRect(0, 0, w, h);

      // Decay scroll velocity for smooth warp streaks
      const speed = 0.55 + Math.min(Math.abs(scrollVel) * 0.45, 22);
      scrollVel *= 0.88;

      const cx = w / 2 + (mx > 0 ? (mx - w / 2) * 0.04 : 0);
      const cy = h / 2 + (my > 0 ? (my - h / 2) * 0.04 : 0);

      // Z-depth warp stars
      for (const s of stars) {
        if (!calm) {
          s.z -= speed;
          s.tw += 0.03;
          if (s.z <= 1) {
            s.x = (Math.random() - 0.5) * w * 2;
            s.y = (Math.random() - 0.5) * h * 2;
            s.z = w;
          }
        }
        const k = 320 / s.z;
        const px = s.x * k + cx;
        const py = s.y * k + cy;
        if (px < -40 || px > w + 40 || py < -40 || py > h + 40) continue;
        const depth = 1 - s.z / w;
        const r = clamp(depth * 2.2, 0.4, 2.5);
        const tw = 0.72 + Math.sin(s.tw) * 0.28;
        const alpha = (dark ? depth * 0.96 : depth * 0.42) * tw;
        const rgb = s.amber ? (dark ? '251,191,36' : '180,83,9') : (dark ? '226,245,243' : '15,118,110');

        if (speed > 2.2 && !calm) {
          const prevK = 320 / (s.z + speed * 2.4);
          const ox = s.x * prevK + cx;
          const oy = s.y * prevK + cy;
          ctx.strokeStyle = `rgba(${rgb},${(alpha * 0.65).toFixed(3)})`;
          ctx.lineWidth = r * 0.9;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Interactive constellation web near cursor
      const lineRGB = dark ? '45,212,191' : '15,118,110';
      const amberRGB = dark ? '251,191,36' : '180,83,9';
      for (const n of consts) {
        if (!calm) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
        if (mx > 0) {
          const d = Math.hypot(mx - n.x, my - n.y);
          if (d < 175) {
            ctx.strokeStyle = `rgba(${lineRGB},${((1 - d / 175) * (dark ? 0.38 : 0.24)).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }
        ctx.fillStyle = `rgba(${n.amber ? amberRGB : lineRGB},${dark ? 0.55 : 0.34})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < consts.length; i++) {
        for (let j = i + 1; j < consts.length; j++) {
          const a = consts[i], b = consts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 145) {
            ctx.strokeStyle = `rgba(${lineRGB},${((1 - d / 145) * (dark ? 0.16 : 0.1)).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Rare shooting comet
      if (!calm && dark && shooting.length < 1 && Math.random() < 0.004) {
        shooting.push({ x: Math.random() * w * 0.7, y: Math.random() * h * 0.35, vx: 7 + Math.random() * 5, vy: 2.8 + Math.random() * 2, life: 1 });
      }
      shooting = shooting.filter((s) => {
        s.x += s.vx; s.y += s.vy; s.life -= 0.025;
        if (s.life <= 0) return false;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 11, s.y - s.vy * 11);
        grad.addColorStop(0, `rgba(94,234,212,${s.life})`);
        grad.addColorStop(1, 'rgba(94,234,212,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 11, s.y - s.vy * 11);
        ctx.stroke();
        return true;
      });

      if (!calm) requestAnimationFrame(frame);
    }

    init();
    frame();
    addEventListener('resize', () => { init(); if (calm) frame(); });
  })();

  addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    const cb = $('#coordBadge');
    if (cb) cb.textContent = `x: ${Math.round(e.clientX)} · y: ${Math.round(e.clientY)}`;
  }, { passive: true });

  // ── 2. Scroll Choreography: Progress, Marquee Velocity, 3D Reveals, Bottom Dock ──
  let marqueeX = 0;
  const marqueeTrack = $('#marqueeTrack');
  const dockLinks = $$('.dock-link');
  const dockTargets = dockLinks.map((a) => $('#' + a.dataset.sec));

  const revIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      revIO.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px 30px 0px' });
  $$('.rev').forEach((el) => revIO.observe(el));
  setTimeout(() => {
    $$('.rev:not(.in)').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 1.15) el.classList.add('in');
    });
  }, 800);

  // Count-up animation when metrics strip enters view
  let counted = false;
  const metricsEl = $('#metricsStrip');
  if (metricsEl && !calm) {
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting || counted) return;
      counted = true;
      io.disconnect();
      $$('#metricsStrip [data-count]').forEach((el) => {
        const to = Number(el.dataset.count);
        const pre = el.dataset.prefix || '';
        const suf = el.dataset.suffix || '';
        const t0 = performance.now();
        const step = (now) => {
          const p = clamp((now - t0) / 1100, 0, 1);
          const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
          el.textContent = pre + v + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.25 }).observe(metricsEl);
  }

  function updateScroll() {
    const dy = scrollY - lastScrollY;
    lastScrollY = scrollY;
    scrollVel = clamp(dy * 1.2 + scrollVel * 0.5, -35, 35);

    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const pct = clamp(scrollY / max, 0, 1);
    $('#progressTop').style.transform = `scaleX(${pct})`;
    $('#dockPct').textContent = Math.round(pct * 100) + '%';

    let activeIdx = 0;
    dockTargets.forEach((el, i) => {
      if (el && el.getBoundingClientRect().top < innerHeight * 0.45) activeIdx = i;
    });
    dockLinks.forEach((a, i) => a.classList.toggle('active', i === activeIdx));

    $$('.rev:not(.in)').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 1.05) el.classList.add('in');
    });
  }
  addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  function tickMarquee() {
    if (!calm && marqueeTrack) {
      const half = marqueeTrack.scrollWidth / 2 || 800;
      marqueeX -= 0.75 + scrollVel * 0.16;
      if (marqueeX <= -half) marqueeX += half;
      if (marqueeX > 0) marqueeX -= half;
      marqueeTrack.style.transform = `translate3d(${marqueeX.toFixed(1)}px, 0, 0)`;
    }
    requestAnimationFrame(tickMarquee);
  }
  tickMarquee();

  // ── 3. 3D Mouse Tilt + Glare & Magnetic Buttons ──
  if (!calm && matchMedia('(hover: hover)').matches) {
    $$('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        const rx = (0.5 - py) * 6;
        const ry = (px - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });

    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  // ── 4. Hero Interactive Dev Console ──
  const CMDS = {
    whoami: 'Konduru Chaitanya — Junior Software Developer (Acting Frontend Team Lead)\nThe Valor Solution · Bengaluru · IIIT Trichy B.Tech CSE \'24 (8.17 CGPA)',
    stack: 'Frontend: React, Vite, Redux, Material UI, React Hook Form, Angular\nBackend:  Node.js, Express, REST APIs, TypeORM, Mongoose\nDB & AI:  MongoDB, SQL, OpenAI APIs, Multi-Prompt Workflows, whisper.cpp',
    work: 'Oct 2024 – Nov 2025 → 10 main UI pages, APIs, acting lead (3 frontend devs)\nNov 2025 – Present  → 54 templates, 81 APIs, ~10K+ notes/yr, ~94K cached tokens/call',
    'llm-lesson': 'Prompts alone solve tone & nuance, NOT reliable state transitions.\nBest results come from combining layered prompts + explicit code-level flags.',
    projects: '01 AI Docs Platform (Work · Prompt Diff Lab)\n02 GymCoach AI (Public MERN repo · Live Set Logger)\n03 Darling / ThoughtForge (Private AI-directed macOS app · Audit Log)\n04 IPO Risk Calculator (Live tool · Risk Gauge)',
    contact: `Email:    ${EMAIL}\nGitHub:   github.com/Chaitu4222k\nLinkedIn: linkedin.com/in/chaitanya-konduru-aa2926238`,
    help: 'Try: whoami · stack · work · llm-lesson · projects · contact · clear'
  };
  function printConsole(cmd, out, warn = false) {
    const box = $('#consoleOut');
    const cEl = document.createElement('div');
    cEl.innerHTML = `<div class="c-cmd">$ ${cmd}</div><div class="${warn ? 'c-warn' : 'c-res'}">${out}</div>`;
    box.appendChild(cEl);
    box.scrollTop = box.scrollHeight;
  }
  function runConsole(raw) {
    const cmd = (raw || '').trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') { $('#consoleOut').innerHTML = ''; return; }
    if (CMDS[cmd]) printConsole(cmd, CMDS[cmd]);
    else printConsole(cmd, `Unknown command "${cmd}". Type "help" or click a chip below.`, true);
  }
  printConsole('whoami', CMDS.whoami);
  printConsole('llm-lesson', CMDS['llm-lesson']);
  $$('.c-chip').forEach((b) => b.addEventListener('click', () => runConsole(b.dataset.cmd)));
  $('#consoleForm').addEventListener('submit', (e) => {
    e.preventDefault();
    runConsole($('#consoleInput').value);
    $('#consoleInput').value = '';
  });

  // ── 5. Workbench Tabs + Ambient Aura Hue Shift ──
  const TAB_META = {
    'ai-docs': { path: 'workbench / 01-ai-docs-diff-lab', status: 'Sanitized Overview', glow: 'rgba(45, 212, 191, 0.22)' },
    gymcoach: { path: 'workbench / 02-gymcoach-set-logger', status: 'Frontend & Backend Built', glow: 'rgba(52, 211, 153, 0.22)' },
    darling: { path: 'workbench / 03-darling-menubar-audit', status: 'AI-Directed · Private', glow: 'rgba(251, 191, 36, 0.20)' },
    ipo: { path: 'workbench / 04-ipo-risk-gauge', status: 'Live Math', glow: 'rgba(56, 189, 248, 0.22)' }
  };
  function switchTab(id) {
    $$('.wb-tab').forEach((t) => {
      const on = t.dataset.tab === id;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    $$('.wb-panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + id));
    $('#wbPath').textContent = TAB_META[id].path;
    $('#wbStatus').textContent = TAB_META[id].status;
    $('#wbAura').style.setProperty('--wb-glow', TAB_META[id].glow);
  }
  $$('.wb-tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));

  // TAB 1: Prompt vs Code Diff Lab
  const DIFFS = {
    missing: {
      left: [['del', '- chat: "Generate final note"'], ['del', '- LLM guesses missing fields'], ['neu', '  status: "completed" (premature)']],
      right: [['add', '+ validationGate: missingFields.length > 0'], ['add', '+ status: "awaiting_details"'], ['add', '+ followUpPrompt: request missing items']],
      summary: 'Code-level completeness checks block premature generation while the prompt crafts clear follow-up questions.'
    },
    history: {
      left: [['del', '- entire history dumped into 1 prompt'], ['del', '- old facts bleed into current visit'], ['neu', '  no clear separation of doc types']],
      right: [['add', '+ historicalReviewPrompt(scopedDocs)'], ['add', '+ extractionPrompt -> templateSections'], ['add', '+ livingCarePlan: merge(prev, current)']],
      summary: 'Separating historical review, data extraction, and templates keeps multi-visit context scoped and predictable.'
    },
    regen: {
      left: [['del', '- UI edit overwritten on regenerate'], ['del', '- chat context lost after reload'], ['neu', '  prompt says "remember edits"']],
      right: [['add', '+ mongo.chatMessages[] persisted'], ['add', '+ workflowFlags preserved in DB state'], ['add', '+ finalNote = generate(flags, templates)']],
      summary: 'Message-by-message MongoDB persistence + explicit state flags keep edits and session recovery dependable.'
    },
    sync: {
      left: [['del', '- client app reads raw chat output'], ['del', '- external failure corrupts local save']],
      right: [['add', '+ saveFinalDoc() -> MongoDB source of truth'], ['add', '+ outboundSaveAPI() -> downstream sync queue'], ['neu', '  (proxy integration owned by another dev)']],
      summary: 'Decoupling local save from outbound client handoff APIs isolates external sync concerns cleanly.'
    }
  };
  function renderDiff(key) {
    const d = DIFFS[key];
    $('#diffCols').innerHTML = `
      <div class="diff-pane"><div class="head"><span>Prompt-Only</span><span style="color:var(--red)">fragile</span></div>${d.left.map(([c, t]) => `<div class="diff-line ${c}">${t}</div>`).join('')}</div>
      <div class="diff-pane"><div class="head"><span>Prompt + Code Flags</span><span style="color:var(--green)">reliable</span></div>${d.right.map(([c, t]) => `<div class="diff-line ${c}">${t}</div>`).join('')}</div>
    `;
    $('#diffSummary').textContent = d.summary;
  }
  $$('#diffScenarios .seg-btn').forEach((b) => b.addEventListener('click', () => {
    $$('#diffScenarios .seg-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    renderDiff(b.dataset.sc);
  }));
  renderDiff('missing');

  // TAB 2: GymCoach Real Starter Routines (synced verbatim with server/src/services/routineService.js)
  const GC_ROUTINES = {
    3: {
      note: '≤3 days/wk → 3-day Full Body starter (Day 2 is Active Recovery / Rest in routineService.js).',
      days: [
        { short: 'Full Body', full: 'Day 1: Full Body Foundation', rest: false, exercises: [['Barbell Squat', '3 × 8–10'], ['Barbell Bench Press', '3 × 8–12'], ['Bent-Over Barbell Row', '3 × 8–12'], ['Plank', '3 × 30–60s']] },
        { short: 'Rest', full: 'Day 2: Active Recovery / Rest', rest: true, exercises: [] },
        { short: 'Full Body', full: 'Day 3: Full Body Strength & Hypertrophy', rest: false, exercises: [['Romanian Deadlift', '3 × 8–10'], ['Overhead Barbell Press', '3 × 6–10'], ['Pull-ups', '3 × 6–10'], ['Dumbbell Bicep Curls', '3 × 10–15']] }
      ]
    },
    4: {
      note: '4 days/wk → 4-day Upper / Lower Power & Hypertrophy split (click any day to inspect).',
      days: [
        { short: 'Upper Pow', full: 'Day 1: Upper Body Power', rest: false, exercises: [['Barbell Bench Press', '4 × 6–8'], ['Barbell Bent-Over Row', '4 × 6–8'], ['Overhead Barbell Press', '3 × 8–10']] },
        { short: 'Lower Pow', full: 'Day 2: Lower Body Power', rest: false, exercises: [['Barbell Squat', '4 × 6–8'], ['Romanian Deadlift', '3 × 8–10'], ['Standing Calf Raises', '3 × 12–15']] },
        { short: 'Upper Hyp', full: 'Day 3: Upper Body Hypertrophy', rest: false, exercises: [['Incline Dumbbell Press', '3 × 10–12'], ['Lat Pulldowns', '3 × 10–12'], ['Tricep Rope Pushdowns', '3 × 12–15']] },
        { short: 'Lower/Core', full: 'Day 4: Lower Body & Core Hypertrophy', rest: false, exercises: [['Leg Press', '3 × 10–12'], ['Walking Dumbbell Lunges', '3 × 10–12'], ['Hanging Leg Raises', '3 × 10–15']] }
      ]
    },
    6: {
      note: '5–6 days/wk → Push / Pull / Legs starter (routineService.js currently defines the 3-day PPL cycle).',
      days: [
        { short: 'Push', full: 'Day 1: Push (Chest / Shoulders / Triceps)', rest: false, exercises: [['Barbell Bench Press', '3 × 8–10'], ['Overhead Barbell Press', '3 × 8–10'], ['Incline Dumbbell Press', '3 × 10–12'], ['Dips', '3 × 8–12']] },
        { short: 'Pull', full: 'Day 2: Pull (Back / Biceps / Rear Delts)', rest: false, exercises: [['Conventional Deadlift', '3 × 5–8'], ['Pull-ups', '3 × 8–12'], ['Barbell Bent-Over Row', '3 × 8–12'], ['Barbell Bicep Curl', '3 × 10–12']] },
        { short: 'Legs/Core', full: 'Day 3: Legs & Core', rest: false, exercises: [['Barbell Squat', '4 × 6–10'], ['Romanian Deadlift', '3 × 8–12'], ['Leg Press', '3 × 10–12'], ['Hanging Leg Raises', '3 × 12–15']] }
      ]
    }
  };
  let gcDays = 4, gcDayIdx = 0, gcDoneMap = { '4-0-0': true };
  function renderGc() {
    const r = GC_ROUTINES[gcDays];
    if (!r.days[gcDayIdx] || r.days[gcDayIdx].rest) gcDayIdx = 0;
    $('#gcDaysGrid').innerHTML = r.days.map((d, i) => {
      const cls = d.rest ? 'rest' : `active${i === gcDayIdx ? ' selected' : ''}`;
      return `<button class="gc-day ${cls}" type="button" data-di="${i}" ${d.rest ? 'disabled' : ''}><strong>D${i + 1}</strong>${d.short}</button>`;
    }).join('');
    $$('#gcDaysGrid .gc-day:not([disabled])').forEach((btn) => btn.addEventListener('click', () => {
      gcDayIdx = Number(btn.dataset.di);
      renderGc();
    }));
    const cur = r.days[gcDayIdx];
    $('#gcDayNote').textContent = `${cur.full} · ${r.note}`;
    let doneCount = 0;
    $('#gcSetList').innerHTML = cur.exercises.map(([ex, scheme], i) => {
      const key = `${gcDays}-${gcDayIdx}-${i}`;
      const isDone = Boolean(gcDoneMap[key]);
      if (isDone) doneCount++;
      return `<div class="set-row ${isDone ? 'done' : ''}"><strong>${ex}</strong><span style="font-family:var(--font-mono);color:var(--ink-subtle);font-size:0.78rem;">${scheme}</span><button class="set-check" type="button" data-k="${key}" aria-label="Toggle ${ex}">${isDone ? '✓' : ''}</button></div>`;
    }).join('');
    const total = cur.exercises.length || 1;
    $('#gcVol').textContent = `${doneCount} / ${cur.exercises.length} exercises`;
    $('#gcVolFill').style.width = `${Math.round((doneCount / total) * 100)}%`;
    $$('#gcSetList .set-check').forEach((btn) => btn.addEventListener('click', () => {
      const k = btn.dataset.k;
      gcDoneMap[k] = !gcDoneMap[k];
      renderGc();
    }));
  }
  $$('#gcDaysCtrl .seg-btn').forEach((b) => b.addEventListener('click', () => {
    gcDays = Number(b.dataset.d);
    gcDayIdx = 0;
    $$('#gcDaysCtrl .seg-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    renderGc();
  }));
  renderGc();

  // TAB 3: Darling Menu-Bar Audit Log
  const BLOCKED = ['whatsapp', 'mail', 'messages', 'contacts', 'keychain', '1password', 'bitwarden', '.ssh', '.aws', '.gnupg'];
  const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tickClock = () => { $('#macClock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  tickClock(); setInterval(tickClock, 30000);
  function addAudit(kind, msg) {
    const row = document.createElement('div');
    row.className = 'audit-row';
    const cls = kind === 'DENY' ? 'a-no' : kind === 'LOCAL' ? 'a-loc' : 'a-ok';
    row.innerHTML = `<span style="color:#64748b">${nowTime()}</span><span class="${cls}">[${kind}]</span><span>${msg}</span>`;
    $('#auditLog').prepend(row);
  }
  function runDarling() {
    const txt = ($('#drInput').value || '').trim();
    if (!txt) return;
    const low = txt.toLowerCase();
    const hit = BLOCKED.find((k) => low.includes(k));
    if (hit) addAudit('DENY', `Blocked "${txt}" — firewall rule matched "${hit}"`);
    else if (/\b(squat|bench|press|deadlift|curl|workout|sets|reps|cardio)\b/.test(low)) addAudit('ALLOW', `fitness_log → local MongoDB (word-boundary safe)`);
    else if (/\b(remind|schedule|call|review|deploy|buy|tomorrow|pm|am)\b/.test(low)) addAudit('ALLOW', `task_reminder → Kanban + Apple EventKit (127.0.0.1:5051)`);
    else addAudit('LOCAL', `voice_note → stored offline (no external API call)`);
  }
  addAudit('ALLOW', 'Loopback privacy firewall online (127.0.0.1:5050)');
  $('#drRun').addEventListener('click', runDarling);
  $('#trayPing').addEventListener('click', () => { $('#drInput').focus(); addAudit('LOCAL', 'Tray popover invoked — awaiting command'); });
  $('#drInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') runDarling(); });
  $$('#panel-darling [data-pr]').forEach((b) => b.addEventListener('click', () => { $('#drInput').value = b.dataset.pr; runDarling(); }));

  // TAB 4: Live IPO Risk Arc & SL Ladder
  const ISSUE = 425;
  const tick = (p) => (p < 250 ? 0.01 : p < 1000 ? 0.05 : p < 5000 ? 0.1 : 0.5);
  const roundDown = (p) => Math.floor((p + 1e-9) / tick(p)) * tick(p);
  function netProceeds(q, sell) {
    const to = q * sell;
    const fees = Math.round(to * 0.001) + to * 0.0000307 * 1.18 + 23.6;
    const gain = q * (sell - ISSUE) - fees;
    return to - fees - (gain > 0 ? gain * 0.208 : 0);
  }
  function renderIpo() {
    const live = Number($('#ipLive').value);
    const qty = Number($('#ipQty').value);
    $('#ipLiveLabel').textContent = '₹' + live;
    $('#ipQtyLabel').textContent = qty;
    const invested = qty * ISSUE;
    let sell = -1;
    for (let k = 1; k <= qty; k++) { if (netProceeds(k, live) >= invested) { sell = k; break; } }
    const free = sell === -1 ? 0 : qty - sell;
    const pct = qty ? free / qty : 0;
    $('#gaugeArc').setAttribute('stroke-dashoffset', String(170 - pct * 170));
    $('#gaugeArc').setAttribute('stroke', live >= ISSUE ? 'var(--teal)' : 'var(--red)');
    $('#gaugeVal').textContent = free;
    $('#ipLadder').innerHTML = `
      <div class="lad-cell"><div class="k">Sell to Recover</div><div class="v">${sell === -1 ? 'All ' + qty : sell + ' / ' + qty}</div></div>
      <div class="lad-cell"><div class="k">4% Trail SL</div><div class="v">₹${roundDown(live * 0.96).toFixed(0)}</div></div>
      <div class="lad-cell"><div class="k">6% Trail SL</div><div class="v">₹${roundDown(live * 0.94).toFixed(0)}</div></div>
    `;
  }
  $('#ipLive').addEventListener('input', renderIpo);
  $('#ipQty').addEventListener('input', renderIpo);
  renderIpo();

  // Horizontal Career Milestone Ribbon
  const MILES = {
    ai: {
      title: 'Junior Software Developer — AI Documentation Platform',
      sub: 'The Valor Solution · Bengaluru · Nov 2025 – Present',
      pts: [
        'Own the hospice documentation application end-to-end across 10 main UI pages (with sub-tabs, sub-pages & modals), 81 backend REST APIs, React, Vite, Material UI, Redux, Node.js, Express, TypeORM, MongoDB, and OpenAI/GPT APIs.',
        'Manage 54 subcategory templates and multi-prompt workflows separating global rules, templates, data extraction, historical review (prior saved notes & uploaded documents), and final generation — supporting ~10K+ generated & saved notes/year plus living care plans updated across visits.',
        'Implemented AI prompt caching for concurrent calls sharing static global prompt/template prefixes — saving up to ~94K repeated input tokens per call.',
        'Combined prompt rules with deterministic code-level state flags, stored AI chats message-by-message in MongoDB for recovery, and wrote outbound APIs to forward saved notes & care plans to a separate downstream sync service.'
      ]
    },
    core: {
      title: 'Junior Software Developer — Core Product & Acting Frontend Lead',
      sub: 'The Valor Solution · Bengaluru · Oct 2024 – Nov 2025',
      pts: [
        'Delivered multiple frontend UI pages, backend REST APIs, authentication, admin/clinic/patient modules, settings workflows, and cross-team integrations across a backlog of 1,900+ Jira items (320+ user stories, 1,300+ subtasks, 240+ bugs).',
        'Acted as Frontend Team Lead coordinating coding standards, code reviews, and delivery across 3 frontend developers on parallel projects.'
      ]
    },
    intern: {
      title: 'Full-Stack Development Engineer (Intern)',
      sub: 'NULLCLASS · India · May 2023 – Jul 2023',
      pts: [
        'Built a StackOverflow-style Q&A application using MongoDB, Express.js, React.js, and Node.js.',
        'Implemented real-time chat functionality for live user interaction and troubleshooting.'
      ]
    }
  };
  function renderMile(k) {
    const m = MILES[k];
    $('#mileDetail').innerHTML = `<h3 style="font-family:var(--font-display);font-size:1.22rem;">${m.title}</h3><p style="font-size:0.86rem;color:var(--teal);font-weight:600;margin-top:2px;">${m.sub}</p><ul>${m.pts.map((p) => `<li>${p}</li>`).join('')}</ul>`;
  }
  $$('#mileRibbon .mile-card').forEach((b) => b.addEventListener('click', () => {
    $$('#mileRibbon .mile-card').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    renderMile(b.dataset.m);
  }));
  renderMile('ai');

  // Accordion Engineering Notes
  $$('#notesAcc .acc-trigger').forEach((btn) => btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const willOpen = !item.classList.contains('open');
    item.classList.toggle('open', willOpen);
    btn.querySelector('.plus').textContent = willOpen ? '−' : '+';
  }));

  // Command Palette
  const PAL = [
    { label: 'Workbench: 01 AI Docs Diff Lab', k: 'tab', run: () => { switchTab('ai-docs'); location.hash = '#workbench'; } },
    { label: 'Workbench: 02 GymCoach Set Logger', k: 'tab', run: () => { switchTab('gymcoach'); location.hash = '#workbench'; } },
    { label: 'Workbench: 03 Darling Menu-Bar Audit', k: 'tab', run: () => { switchTab('darling'); location.hash = '#workbench'; } },
    { label: 'Workbench: 04 IPO Risk Gauge', k: 'tab', run: () => { switchTab('ipo'); location.hash = '#workbench'; } },
    { label: 'Open Full 3-Tab IPO Calculator', k: 'link', run: () => window.open('ipo-demo.html', '_blank') },
    { label: 'Toggle Light / Dark Theme', k: 'ui', run: () => $('#themeBtn').click() },
    { label: 'Copy Email', k: 'contact', run: copyEmail },
    { label: 'Download Resume PDF', k: 'pdf', run: () => { const a = document.createElement('a'); a.href = 'resume/Konduru_Chaitanya_Resume.pdf'; a.download = ''; a.click(); } }
  ];
  function renderCmds(q = '') {
    const ql = q.toLowerCase();
    const list = $('#cmdList');
    list.innerHTML = '';
    PAL.filter((c) => c.label.toLowerCase().includes(ql) || c.k.includes(ql)).forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'cmd-item';
      btn.innerHTML = `<span>${c.label}</span><span class="k">${c.k}</span>`;
      btn.addEventListener('click', () => { $('#cmdModal').classList.remove('open'); c.run(); });
      list.appendChild(btn);
    });
  }
  $('#cmdBtn').addEventListener('click', () => { $('#cmdSearch').value = ''; renderCmds(); $('#cmdModal').classList.add('open'); setTimeout(() => $('#cmdSearch').focus(), 20); });
  $('#cmdSearch').addEventListener('input', (e) => renderCmds(e.target.value));
  $('#cmdModal').addEventListener('click', (e) => { if (e.target === $('#cmdModal')) $('#cmdModal').classList.remove('open'); });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('#cmdBtn').click();
    } else if (e.key === 'Escape') {
      $('#cmdModal').classList.remove('open');
    }
  });
})();
