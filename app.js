(() => {
  const EMAIL = 'konduruchaitanya99@gmail.com';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  let toastTimer;
  function showToast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2100);
  }

  // Theme toggle
  const savedTheme = localStorage.getItem('kc-theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    $('#themeBtn').textContent = theme === 'dark' ? 'Light' : 'Dark';
    localStorage.setItem('kc-theme', theme);
  }
  applyTheme(savedTheme);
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

  // Blueprint mouse coordinate readout
  const hero = $('.hero');
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    $('#coordBadge').textContent = `x: ${Math.round(e.clientX - r.left)} · y: ${Math.round(e.clientY - r.top)}`;
  }, { passive: true });

  // ── 0. Interactive Hero Console ──
  const CMDS = {
    whoami: 'Konduru Chaitanya — Junior Software Developer (Acting Frontend Team Lead)\nThe Valor Solution · Bengaluru · IIIT Trichy B.Tech CSE \'24 (8.17 CGPA)',
    stack: 'Frontend: React, Vite, Redux, Material UI, React Hook Form, Angular\nBackend:  Node.js, Express, REST APIs, TypeORM, Mongoose\nDB & AI:  MongoDB, SQL, OpenAI APIs, Multi-Prompt Workflows, whisper.cpp',
    work: 'Oct 2024 – Nov 2025 → Core UI pages, backend APIs, acting lead (3 frontend devs)\nNov 2025 – Present  → End-to-end AI hospice docs platform + outbound sync APIs',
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

  // ── Workbench Tab Switcher ──
  const TAB_META = {
    'ai-docs': { path: 'workbench / 01-ai-docs-diff-lab', status: 'Sanitized Overview' },
    gymcoach: { path: 'workbench / 02-gymcoach-set-logger', status: 'Frontend & Backend Built' },
    darling: { path: 'workbench / 03-darling-menubar-audit', status: 'AI-Directed · Private' },
    ipo: { path: 'workbench / 04-ipo-risk-gauge', status: 'Live Math' }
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
  }
  $$('.wb-tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));

  // ── TAB 1: Prompt-Only vs. Prompt + Code Flags Diff Lab ──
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

  // ── TAB 2: GymCoach Interactive Live Workout Set Logger ──
  const GC_SPLITS = {
    3: ['Full A', 'Full B', 'Full C'],
    4: ['Upper A', 'Lower A', 'Upper B', 'Lower B'],
    6: ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B']
  };
  const GC_SETS = [
    { ex: 'Bench Press', kg: 60, reps: 10 },
    { ex: 'Incline DB Press', kg: 22, reps: 12 },
    { ex: 'Lat Pulldown', kg: 50, reps: 10 },
    { ex: 'Shoulder Press', kg: 35, reps: 10 }
  ];
  let gcDays = 4, gcDone = [true, false, false, false];
  function renderGc() {
    const names = GC_SPLITS[gcDays];
    $('#gcDaysGrid').innerHTML = Array.from({ length: 6 }, (_, i) => {
      const on = i < gcDays;
      return `<div class="gc-day ${on ? 'active' : 'rest'}"><strong>D${i + 1}</strong>${on ? names[i] : 'Rest'}</div>`;
    }).join('');
    let logged = 0, total = 0;
    $('#gcSetList').innerHTML = GC_SETS.map((s, i) => {
      const v = s.kg * s.reps;
      total += v;
      if (gcDone[i]) logged += v;
      return `<div class="set-row ${gcDone[i] ? 'done' : ''}">
        <strong>${s.ex}</strong><span>${s.kg} kg</span><span>× ${s.reps}</span>
        <button class="set-check" type="button" data-i="${i}" aria-label="Toggle ${s.ex} set">${gcDone[i] ? '✓' : ''}</button>
      </div>`;
    }).join('');
    $('#gcVol').textContent = `${logged.toLocaleString()} / ${total.toLocaleString()} kg`;
    $('#gcVolFill').style.width = `${Math.round((logged / total) * 100)}%`;
    $$('#gcSetList .set-check').forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.i);
      gcDone[i] = !gcDone[i];
      renderGc();
    }));
  }
  $$('#gcDaysCtrl .seg-btn').forEach((b) => b.addEventListener('click', () => {
    gcDays = Number(b.dataset.d);
    $$('#gcDaysCtrl .seg-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    renderGc();
  }));
  renderGc();

  // ── TAB 3: Darling Menu-Bar Simulator + Live Audit Log ──
  const BLOCKED = ['whatsapp', 'mail', 'messages', 'contacts', 'keychain', '1password', 'bitwarden', '.ssh', '.aws', '.gnupg'];
  function nowTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  function tickClock() {
    $('#macClock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  tickClock(); setInterval(tickClock, 30000);

  function addAudit(kind, msg) {
    const log = $('#auditLog');
    const row = document.createElement('div');
    row.className = 'audit-row';
    const cls = kind === 'DENY' ? 'a-no' : kind === 'LOCAL' ? 'a-loc' : 'a-ok';
    row.innerHTML = `<span style="color:#64748b">${nowTime()}</span><span class="${cls}">[${kind}]</span><span>${msg}</span>`;
    log.prepend(row);
  }
  function runDarling() {
    const txt = ($('#drInput').value || '').trim();
    if (!txt) return;
    const low = txt.toLowerCase();
    const hit = BLOCKED.find((k) => low.includes(k));
    if (hit) {
      addAudit('DENY', `Blocked "${txt}" — firewall rule matched "${hit}"`);
    } else if (/\b(squat|bench|press|deadlift|curl|workout|sets|reps|cardio)\b/.test(low)) {
      addAudit('ALLOW', `fitness_log → local MongoDB (word-boundary safe)`);
    } else if (/\b(remind|schedule|call|review|deploy|buy|tomorrow|pm|am)\b/.test(low)) {
      addAudit('ALLOW', `task_reminder → Kanban + Apple EventKit (127.0.0.1:5051)`);
    } else {
      addAudit('LOCAL', `voice_note → stored offline (no external API call)`);
    }
  }
  addAudit('ALLOW', 'Loopback privacy firewall online (127.0.0.1:5050)');
  $('#drRun').addEventListener('click', runDarling);
  $('#trayPing').addEventListener('click', () => { $('#drInput').focus(); addAudit('LOCAL', 'Tray popover invoked — awaiting command'); });
  $('#drInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') runDarling(); });
  $$('#panel-darling [data-pr]').forEach((b) => b.addEventListener('click', () => { $('#drInput').value = b.dataset.pr; runDarling(); }));

  // ── TAB 4: Live IPO Gauge & SL Ladder ──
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

  // ── Horizontal Career Milestone Ribbon ──
  const MILES = {
    ai: {
      title: 'Junior Software Developer — AI Documentation Platform',
      sub: 'The Valor Solution · Bengaluru · Nov 2025 – Present',
      pts: [
        'Own the hospice documentation application end-to-end across React, Vite, Material UI, Redux, Node.js, Express, TypeORM, MongoDB, OpenAI/GPT APIs, prompts, and document templates.',
        'Built and maintained multi-prompt workflows separating global rules, category templates, data extraction, historical review (prior saved notes & uploaded documents), and final generation — plus living care plans updated across visits.',
        'Combined prompt rules with deterministic code-level state flags, stored AI chats message-by-message in MongoDB for recovery, and wrote outbound APIs to forward saved notes & care plans to a separate downstream sync service.'
      ]
    },
    core: {
      title: 'Junior Software Developer — Core Product & Acting Frontend Lead',
      sub: 'The Valor Solution · Bengaluru · Oct 2024 – Nov 2025',
      pts: [
        'Delivered multiple frontend UI pages, backend REST APIs, authentication, admin/clinic/patient modules, settings workflows, and cross-team integrations.',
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

  // ── Accordion Engineering Notes ──
  $$('#notesAcc .acc-trigger').forEach((btn) => btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const willOpen = !item.classList.contains('open');
    item.classList.toggle('open', willOpen);
    btn.querySelector('.plus').textContent = willOpen ? '−' : '+';
  }));

  // ── Command Palette (Cmd+K) ──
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
