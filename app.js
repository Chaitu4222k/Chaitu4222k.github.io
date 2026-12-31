(() => {
  const EMAIL = 'konduruchaitanya99@gmail.com';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  // Toast helper
  let toastTimer;
  function showToast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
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

  // Copy email buttons
  function copyEmail() {
    navigator.clipboard?.writeText(EMAIL).then(
      () => showToast('Email copied: ' + EMAIL),
      () => showToast(EMAIL)
    );
  }
  $('#copyEmailHero').addEventListener('click', copyEmail);
  $('#copyEmailFooter').addEventListener('click', copyEmail);

  // 1. Clinical AI Rule Explorer
  const hcState = { primary: true, mandatory: true, treated: false, untreated: false, denied: false };
  function renderHc() {
    const lines = [];
    if (!hcState.mandatory) {
      lines.push('<span class="err">BLOCKED:</span> Mandatory clinical fields missing — generation halted; assistant requests missing info.');
    } else {
      lines.push('<span class="ok">GATE OPEN:</span> All mandatory fields present → note generation allowed.');
    }
    const roles = [];
    if (hcState.primary) roles.push('{ item: "CHF (cardiovascular)", diagnosisRole: "primary" }');
    if (hcState.treated) roles.push('{ item: "Treated comorbidity", diagnosisRole: "secondary" }');
    if (hcState.untreated) roles.push('{ item: "Untreated comorbidity", diagnosisRole: null /* kept in description */ }');
    if (hcState.denied) roles.push('<span class="warn">GUARD:</span> "denies nausea" excluded from positive symptoms.');
    if (!roles.length) roles.push('{ diagnosisRole: null }');
    $('#hcOutput').innerHTML = lines.join('<br>') + '<br><br>' + roles.join('<br>');
  }
  $$('#hcToggles .chip-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.k;
      hcState[k] = !hcState[k];
      btn.classList.toggle('active', hcState[k]);
      renderHc();
    });
  });
  renderHc();

  // 2. GymCoach Split Recommender (mirrors backend deterministic engine)
  function renderGymCoach() {
    const days = Number($('#gcDays').value);
    const goal = $('#gcGoal').value;
    const goalNote = goal === 'strength' ? '4–6 reps compound focus' : goal === 'fatloss' ? 'superset density + cardio finisher' : '8–12 reps progressive overload';
    let splitName, schedule;
    if (days <= 3) {
      splitName = 'Full Body';
      schedule = Array.from({ length: days }, (_, i) => ['Day ' + (i + 1), 'Full Body ' + String.fromCharCode(65 + i)]);
    } else if (days === 4) {
      splitName = 'Upper / Lower';
      schedule = [['Day 1', 'Upper A'], ['Day 2', 'Lower A'], ['Day 3', 'Upper B'], ['Day 4', 'Lower B']];
    } else {
      splitName = 'Push / Pull / Legs';
      const names = ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B'];
      schedule = names.slice(0, days).map((n, i) => ['Day ' + (i + 1), n]);
    }
    $('#gcOutput').innerHTML =
      `<span class="ok">Recommended Split:</span> ${splitName} (${days}d/wk · ${goalNote})` +
      `<div class="split-list">${schedule.map(([d, s]) => `<div class="split-row"><span>${d}</span><strong>${s}</strong></div>`).join('')}</div>`;
  }
  $('#gcDays').addEventListener('change', renderGymCoach);
  $('#gcGoal').addEventListener('change', renderGymCoach);
  renderGymCoach();

  // 3. Darling Privacy Firewall & Intent Parser Simulator
  const BLOCKED_APPS = ['whatsapp', 'mail', 'messages', 'contacts', 'keychain', '1password', 'bitwarden', '.ssh', '.aws', '.gnupg'];
  function parseDarling(text) {
    const lower = text.toLowerCase();
    const hit = BLOCKED_APPS.find((k) => lower.includes(k));
    if (hit) {
      return `<span class="err">FIREWALL BLOCKED</span> · Matched restricted target: <code>${hit}</code><br>Action aborted &amp; logged to loopback audit log.`;
    }
    if (/\b(squat|bench|press|deadlift|curl|workout|sets|reps|cardio)\b/.test(lower)) {
      return `<span class="ok">INTENT: fitness_log</span> · Word-boundary match (no false <code>#dev</code> tag from "press").<br>Saved locally to MongoDB workout feed.`;
    }
    if (/\b(remind|schedule|call|review|deploy|buy|tomorrow|pm|am)\b/.test(lower)) {
      return `<span class="ok">INTENT: task_reminder</span> · Synced to Kanban + Apple EventKit via <code>127.0.0.1:5051</code>.`;
    }
    return `<span class="warn">INTENT: voice_note</span> · Stored locally in journal (zero external upload without API key).`;
  }
  function renderDarling() {
    $('#drOutput').innerHTML = parseDarling($('#drInput').value || '');
  }
  $('#drInput').addEventListener('input', renderDarling);
  $$('#darling [data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('#drInput').value = btn.dataset.prompt;
      renderDarling();
    });
  });
  renderDarling();

  // 4. Live Embedded IPO Risk & Tax-Safe Share-Extraction Solver
  function tickSize(p) {
    if (p < 250) return 0.01;
    if (p < 1000) return 0.05;
    if (p < 5000) return 0.10;
    return 0.50;
  }
  function roundDownTick(p) {
    const t = tickSize(p);
    return Math.floor((p + 1e-9) / t) * t;
  }
  function netAfterFeesAndTax(sellQty, sellPrice, issuePrice) {
    if (sellQty <= 0) return 0;
    const turnover = sellQty * sellPrice;
    const stt = Math.round(turnover * 0.001);
    const exch = turnover * 0.0000297;
    const sebi = turnover * 0.000001;
    const dp = 23.6; // typical DP sell fee incl GST
    const gst = (exch + sebi) * 0.18;
    const fees = stt + exch + sebi + dp + gst;
    const gain = sellQty * (sellPrice - issuePrice) - fees;
    const tax = gain > 0 ? gain * 0.208 : 0; // 20% STCG + 4% cess
    return turnover - fees - tax;
  }
  function fmt(n) {
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }
  function fmtPrice(n) {
    return '₹' + (n < 30 ? n.toFixed(2) : n.toFixed(2).replace(/\.00$/, ''));
  }
  function renderIpo() {
    const qty = Math.max(1, Math.floor(Number($('#ipQty').value) || 1));
    const issue = Math.max(1, Number($('#ipIssue').value) || 1);
    const live = Math.max(1, Number($('#ipLive').value) || 1);
    const invested = qty * issue;
    let sellCount = -1;
    for (let k = 1; k <= qty; k++) {
      if (netAfterFeesAndTax(k, live, issue) >= invested) {
        sellCount = k;
        break;
      }
    }
    const freeShares = sellCount === -1 ? 0 : qty - sellCount;
    const sl4 = roundDownTick(live * 0.96);
    const sl6 = roundDownTick(live * 0.94);
    $('#ipStats').innerHTML = `
      <div class="ipo-stat"><div class="k">Sell to Recover</div><div class="v teal">${sellCount === -1 ? 'All ' + qty + ' (Red)' : sellCount + ' / ' + qty}</div></div>
      <div class="ipo-stat"><div class="k">Free Shares Left</div><div class="v">${freeShares}</div></div>
      <div class="ipo-stat"><div class="k">4% / 6% Trail SL</div><div class="v">${fmtPrice(sl4)} / ${fmtPrice(sl6)}</div></div>
      <div class="ipo-stat"><div class="k">Invested</div><div class="v">${fmt(invested)}</div></div>
      <div class="ipo-stat"><div class="k">Gross Value</div><div class="v">${fmt(qty * live)}</div></div>
      <div class="ipo-stat"><div class="k">Unrealized P/L</div><div class="v ${live >= issue ? 'teal' : ''}">${live >= issue ? '+' : ''}${fmt((live - issue) * qty)}</div></div>
    `;
  }
  ['#ipQty', '#ipIssue', '#ipLive'].forEach((id) => $(id).addEventListener('input', renderIpo));
  renderIpo();

  // Deep Case Studies
  const CASES = {
    healthcare: {
      title: 'Clinical AI Documentation Platform',
      subtitle: 'The Valor Solution · Production Day Job · Sanitized Summary (no PHI or proprietary code)',
      html: `
        <h4>Problem &amp; Constraints</h4>
        <p>Clinicians needed structured hospice &amp; home-health documentation generated with LLM assistance without dropping mandatory fields, treating denied symptoms as positive findings, or losing primary diagnosis tags on edit.</p>
        <h4>Architecture Flow</h4>
        <pre>React + Redux + MUI  ──►  Express + TypeORM  ──►  MongoDB
                                │
                                ▼
  [7-layer context: global prompt, template, subcategory rules,
   state standards, patient/user context, selective history]
                                │
                                ▼
    Collect  ──►  Validate Mandatory Fields  ──►  Generate Note
                        │ (if missing)
                        └─► Request missing clinical details</pre>
        <h4>Key Engineering Decisions</h4>
        <ul>
          <li><strong>Separated collection from generation:</strong> Blocked note composition when mandatory clinical inputs were incomplete and supported adding details + regenerating.</li>
          <li><strong>Boolean → 3-state <code>diagnosisRole</code>:</strong> Replaced <code>isPrimaryDiagnosis</code> with <code>"primary" | "secondary" | null</code> to keep symptoms, interventions, untreated comorbidities, and explicit denials cleanly separated and ordered.</li>
          <li><strong>Code beyond prompts:</strong> Implemented frontend/backend logic changes for Acute Issue Follow-up workflows, revised a 17-story test documentation plan, and investigated chat-state vs. saved MongoDB document mismatches.</li>
        </ul>
        <h4>Verified Evaluation Results</h4>
        <p>Recorded functional evaluation sets (not independent production accuracy metrics): <strong>30/30</strong> primary diagnosis · <strong>12/12</strong> comorbidity · <strong>4/4</strong> blank cases.</p>
      `
    },
    gymcoach: {
      title: 'GymCoach AI',
      subtitle: 'Personal Full-Stack Monorepo · Public Repo · Frontend & Backend built (AI Engine planned)',
      html: `
        <h4>Status Honesty</h4>
        <p>Phase 1 frontend and backend core are built (enhancements &amp; live Atlas browser verification still pending on PR #4). The Phase 2 personalized AI coaching microservice is intentionally stubbed behind HTTP <code>501 ai_pending</code> contracts rather than faked with mocks.</p>
        <h4>Monorepo Architecture</h4>
        <pre>gymcoach-ai/
├── client/      React 19 · Vite 8 · MUI v9 · react-hook-form · Axios
├── server/      Express 5 · Mongoose 9 · JWT + bcrypt · express-validator
│                Route → Validator → Auth → Controller → Service → Model
├── ai-service/  FastAPI stub boundary (planned Phase 2 coaching engine)
└── docs/        ADR-001, API Overview, Sprint logs</pre>
        <h4>What Was Verified</h4>
        <ul>
          <li>6 Mongoose models, 28+ REST endpoints, 40+ seeded exercises, 7 integrated dashboard modals.</li>
          <li><strong>41/41</strong> backend validator unit tests passing via <code>node --test</code>, clean ESLint (0 errors), clean Vite build.</li>
          <li>Recovered cleanly from an accidental tooling-file leak in PR #1 by creating a fresh cherry-picked branch (PR #2) instead of rewriting shared history.</li>
        </ul>
      `
    },
    darling: {
      title: 'Darling / ThoughtForge',
      subtitle: 'Local-First macOS AI Voice Assistant · Private Repo · AI-Directed & QA-Tested Build',
      html: `
        <h4>Ownership Disclosure</h4>
        <p>I drove product vision, pivots, privacy firewall requirements, architectural trade-offs, and repeated manual macOS testing. AI coding agents implemented the Node/Swift source code under my direction.</p>
        <h4>Architecture &amp; Privacy Boundary</h4>
        <pre>Voice (AVAudioEngine + RMS VAD) / whisper.cpp (offline CPU fallback)
        │
        ▼
Loopback Node API (127.0.0.1:5050) + Dual-Layer Privacy Firewall
  [Blocks WhatsApp, Mail, Messages, Contacts, Keychain, ~/.ssh, ~/.aws]
        │
        ▼
Native Swift NSWindow + WKWebView + EventKit + AXUIElement (127.0.0.1:5051)</pre>
        <h4>Hard Bugs Caught &amp; Solved</h4>
        <ul>
          <li><strong>8.0% → 0.0% idle CPU &amp; mic flicker:</strong> Replaced always-listen restart loops and C wrapper with persistent <code>AVAudioEngine</code> + RMS VAD gate, session-generation guards, and <code>LSUIElement=true</code>.</li>
          <li><strong>Zero Chrome helpers:</strong> Migrated dashboard from Chrome app wrapper to native dark-mode <code>NSWindow</code>.</li>
          <li><strong>Parser bug:</strong> Fixed substring false-positive where <code>'pr'</code> inside <code>'press'</code> tagged gym logs as <code>#dev</code>.</li>
        </ul>
        <h4>Pending Verification</h4>
        <p><strong>18/18</strong> automated unit/security/E2E tests pass. Live Gemini API key testing and final macOS TCC permission re-check under the updated bundle ID remain pending.</p>
      `
    },
    ipo: {
      title: 'Indian Mainboard IPO Risk & Exit Calculator',
      subtitle: 'Zero-Dependency Offline Utility · Live on Portfolio · Private Repo',
      html: `
        <h4>Problem</h4>
        <p>Retail brokers don't deduct 20.8% STCG tax on sell day, and default SL-Limit offsets (-10 paise) risk skipped fills. Simple spreadsheet math miscalculates how many shares to sell to truly recover principal after fees and tax.</p>
        <h4>Solution</h4>
        <ul>
          <li><strong>Iterative integer solver:</strong> Checks exact fee stack (STT, exchange, SEBI, DP fee, GST) + 20.8% STCG u/s 111A to find the minimum shares required to recover invested capital.</li>
          <li><strong>Dual 4% &amp; 6% trailing stop-loss tables</strong> with NSE tick-size rounding and red-open loss cap.</li>
          <li><strong>100-point evaluator + 5-day exit planner</strong> with weekend skipping and lock-in cliff reminders.</li>
        </ul>
        <h4>Verification</h4>
        <p><strong>9/9</strong> Node.js math invariant tests passing (minimality, zero tax on loss, tick-size rounding, 1-share lot). Fee math verified within ~₹0.02 against a real contract note.</p>
      `
    }
  };

  function openCase(key) {
    const c = CASES[key];
    if (!c) return;
    $('#caseBody').innerHTML = `<h3 id="caseModalTitle">${c.title}</h3><p style="margin:0 0 10px;font-family:var(--font-mono);font-size:.78rem;color:var(--ink-subtle)">${c.subtitle}</p>${c.html}`;
    $('#caseModal').classList.add('open');
  }
  function closeModals() {
    $('#caseModal').classList.remove('open');
    $('#cmdModal').classList.remove('open');
  }
  $$('[data-case]').forEach((b) => b.addEventListener('click', () => openCase(b.dataset.case)));
  $('#caseClose').addEventListener('click', closeModals);
  [$('#caseModal'), $('#cmdModal')].forEach((m) =>
    m.addEventListener('click', (e) => { if (e.target === m) closeModals(); })
  );

  // Command Palette (Cmd+K / Ctrl+K)
  const COMMANDS = [
    { label: 'Go to Clinical AI Platform', k: 'work', run: () => location.hash = '#healthcare' },
    { label: 'Go to GymCoach AI', k: 'work', run: () => location.hash = '#gymcoach' },
    { label: 'Go to Darling / ThoughtForge', k: 'work', run: () => location.hash = '#darling' },
    { label: 'Go to Live IPO Calculator', k: 'demo', run: () => location.hash = '#ipo-demo' },
    { label: 'Open Case Study: Clinical AI', k: 'case', run: () => openCase('healthcare') },
    { label: 'Open Case Study: GymCoach AI', k: 'case', run: () => openCase('gymcoach') },
    { label: 'Open Case Study: Darling', k: 'case', run: () => openCase('darling') },
    { label: 'Open Full 3-Tab IPO Calculator', k: 'link', run: () => window.open('ipo-demo.html', '_blank') },
    { label: 'Toggle Light / Dark Theme', k: 'ui', run: () => $('#themeBtn').click() },
    { label: 'Copy Email Address', k: 'contact', run: copyEmail },
    { label: 'Download Resume PDF', k: 'pdf', run: () => { const a = document.createElement('a'); a.href = 'resume/Konduru_Chaitanya_Resume.pdf'; a.download = ''; a.click(); } },
    { label: 'Open GitHub Profile', k: 'link', run: () => window.open('https://github.com/Chaitu4222k', '_blank') },
    { label: 'Open LinkedIn Profile', k: 'link', run: () => window.open('https://www.linkedin.com/in/chaitanya-konduru-aa2926238/', '_blank') }
  ];
  function renderCmds(q = '') {
    const query = q.toLowerCase();
    const list = $('#cmdList');
    const items = COMMANDS.filter((c) => c.label.toLowerCase().includes(query) || c.k.includes(query));
    list.innerHTML = '';
    items.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item';
      btn.innerHTML = `<span>${c.label}</span><span class="k">${c.k}</span>`;
      btn.addEventListener('click', () => { closeModals(); c.run(); });
      list.appendChild(btn);
    });
  }
  function openCmd() {
    $('#cmdSearch').value = '';
    renderCmds();
    $('#cmdModal').classList.add('open');
    setTimeout(() => $('#cmdSearch').focus(), 20);
  }
  $('#cmdBtn').addEventListener('click', openCmd);
  $('#cmdSearch').addEventListener('input', (e) => renderCmds(e.target.value));
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if ($('#cmdModal').classList.contains('open')) closeModals(); else openCmd();
    } else if (e.key === 'Escape') {
      closeModals();
    }
  });
})();
