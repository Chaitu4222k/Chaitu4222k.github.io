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

  // 1. Multi-Layer Prompt Pipeline Inspector (conceptual & sanitized)
  const PIPE_STAGES = {
    intake: {
      title: '1 · Conversational Intake & Template Selection',
      summary: 'Collects visit details through guided Q&A tailored to the selected note category, subcategory, and document template — asking follow-up questions until required sections are covered.',
      layer: 'Global rules prompt + category template schema',
      persists: 'Message-by-message AI chat log + state variables in MongoDB',
      risk: 'Prevents premature generation and lets sessions resume cleanly across reloads.'
    },
    history: {
      title: '2 · Scoped Historical Review',
      summary: 'Retrieves relevant prior saved notes and uploaded documents for longitudinal context — including evolving care plans where problems, goals, and interventions carry across visits.',
      layer: 'Historical review prompt + DB retrieval query',
      persists: 'Structured historical summary snapshot linked to the session',
      risk: 'Avoids blindly stuffing unrelated documents or stale visit facts into the prompt.'
    },
    extract: {
      title: '3 · Structured Data Extraction',
      summary: 'Extracts required facts from conversational input and historical context, mapping each piece of data into the exact section expected by the target document structure.',
      layer: 'Data extraction prompt + section-mapping rules',
      persists: 'Normalized section-keyed extraction state in MongoDB',
      risk: 'Stops details entered earlier in chat from disappearing inside the final output.'
    },
    flags: {
      title: '4 · Hybrid Deterministic Flags & Validation',
      summary: 'While prompt rules cover nuance and tone, critical workflow transitions cannot rely on instructions alone. Application code sets explicit state flags so the LLM receives clear signals to follow.',
      layer: 'Backend/frontend validation + boolean/state markers + prompt contract',
      persists: 'Validated workflow flags alongside conversation state',
      risk: 'Reduces instruction drift, skipped mandatory rules, and edit/regeneration bugs.'
    },
    generate: {
      title: '5 · Final Generation, Save & Outbound Sync API',
      summary: 'Assembles the finalized note or updated care plan under global rules and templates, saves it as the source of truth, and exposes an outbound API for a separate downstream sync service to forward into the client system.',
      layer: 'Final note generation prompt + Express/TypeORM save & handoff APIs',
      persists: 'Final saved document (separate from raw chat history)',
      risk: 'Keeps chat state vs. persisted record clean and isolates external client integration.'
    }
  };
  function renderPipe(stageKey) {
    const s = PIPE_STAGES[stageKey];
    if (!s) return;
    $('#pipeOutput').innerHTML =
      `<div style="font-weight:700;margin-bottom:4px;">${s.title}</div>` +
      `<div style="font-family:var(--font-body);font-size:0.82rem;color:var(--ink-muted);margin-bottom:6px;">${s.summary}</div>` +
      `<div class="pipe-grid">` +
        `<div class="pipe-cell"><strong>Prompt / Code Layer</strong>${s.layer}</div>` +
        `<div class="pipe-cell"><strong>Persisted State</strong>${s.persists}</div>` +
      `</div>` +
      `<div style="margin-top:7px;font-size:0.76rem;color:var(--ink-subtle);"><span class="ok">Solves:</span> ${s.risk}</div>`;
  }
  $$('#pipeSteps .pipe-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#pipeSteps .pipe-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderPipe(btn.dataset.stage);
    });
  });
  renderPipe('intake');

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
    const dp = 23.6;
    const gst = (exch + sebi) * 0.18;
    const fees = stt + exch + sebi + dp + gst;
    const gain = sellQty * (sellPrice - issuePrice) - fees;
    const tax = gain > 0 ? gain * 0.208 : 0;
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
      title: 'AI-Assisted Documentation Platform',
      subtitle: 'The Valor Solution · Production Day Job · Sanitized Architecture Overview',
      html: `
        <h4>Scope &amp; Timeline</h4>
        <p>From Oct 2024 – Nov 2025 I built and maintained multiple UI pages, backend APIs, auth/admin/settings modules, and acted as Frontend Team Lead across 3 developers. From Nov 2025 – Present I took end-to-end ownership of the AI-assisted hospice documentation platform across frontend, backend, DB, prompts, and templates.</p>
        <h4>High-Level System Flow</h4>
        <pre>React + Redux + MUI  ──►  Express + TypeORM  ──►  MongoDB
                                │                  (chat messages, state vars,
                                ▼                   templates, saved docs)
  [Global Rules + Category Templates + Data Extraction
   + Historical Review (prior notes &amp; uploads) + Final Generation]
                                │
                                ▼
  Finalized Note / Care Plan ──► Outbound Save API ──► Downstream Sync Service</pre>
        <h4>Core Engineering Challenges Solved</h4>
        <ul>
          <li><strong>Multi-prompt separation:</strong> Split responsibilities across global baseline rules, document templates, data extraction, historical review, and final generation instead of letting one monolithic prompt drift.</li>
          <li><strong>Hybrid prompt + code control:</strong> Learned where prompt tuning works best versus where deterministic code flags and validation gates must feed explicit signals to the LLM for consistent outcomes.</li>
          <li><strong>Living documents &amp; recovery:</strong> Managed evolving care plans (problems, goals, interventions updated across visits) and stored AI conversations message-by-message with workflow state variables in MongoDB for reliable history recovery.</li>
          <li><strong>Downstream handoff APIs:</strong> Built APIs to forward saved notes and care plans after save so a separate integration service (built by another developer) could sync them into the client's external system.</li>
        </ul>
      `
    },
    gymcoach: {
      title: 'GymCoach AI',
      subtitle: 'Personal Full-Stack Monorepo · Public Repo · Frontend & Backend built (AI Engine planned)',
      html: `
        <h4>Status Honesty</h4>
        <p>Phase 1 frontend and backend core are built (enhancements &amp; live Atlas browser verification still pending). The Phase 2 personalized AI coaching microservice is intentionally stubbed behind HTTP <code>501 ai_pending</code> contracts rather than faked with mocks.</p>
        <h4>Monorepo Architecture</h4>
        <pre>gymcoach-ai/
├── client/      React 19 · Vite 8 · MUI v9 · react-hook-form · Axios
├── server/      Express 5 · Mongoose 9 · JWT + bcrypt · express-validator
│                Route → Validator → Auth → Controller → Service → Model
├── ai-service/  FastAPI stub boundary (planned Phase 2 coaching engine)
└── docs/        ADR-001, API Overview, Sprint logs</pre>
        <h4>Highlights</h4>
        <ul>
          <li>6 Mongoose models, 28+ REST endpoints, 40+ seeded exercises, 7 integrated dashboard modals, and backend validator test suite.</li>
          <li>Clean ESLint (0 errors) and Vite production build; recovered cleanly from an accidental tooling-file leak via cherry-picked PR hygiene instead of rewriting shared history.</li>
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
        <h4>Key Issues Caught &amp; Resolved</h4>
        <ul>
          <li><strong>Resource drain &amp; mic flicker:</strong> Replaced always-listen restart loops and C wrapper with persistent <code>AVAudioEngine</code> + RMS VAD gate, session-generation guards, and <code>LSUIElement=true</code> — reducing idle CPU from 8.0% to 0.0% and removing Chrome helper windows.</li>
          <li><strong>Intent parsing bug:</strong> Caught and fixed substring false-positive tagging (e.g., <code>'pr'</code> matching inside <code>'press'</code>).</li>
        </ul>
        <h4>Pending Verification</h4>
        <p>Live Gemini API key testing and final macOS TCC permission re-check under the updated bundle ID remain pending.</p>
      `
    },
    ipo: {
      title: 'Indian Mainboard IPO Risk & Exit Calculator',
      subtitle: 'Zero-Dependency Offline Utility · Live on Portfolio · Private Repo',
      html: `
        <h4>Problem</h4>
        <p>Retail brokers don't deduct 20.8% STCG tax on sell day, and naive stop-loss offsets risk skipped fills. Simple spreadsheet math miscalculates how many shares to sell to truly recover principal after fees and tax.</p>
        <h4>Solution</h4>
        <ul>
          <li><strong>Iterative integer solver:</strong> Checks exact fee stack (STT, exchange, SEBI, DP fee, GST) + 20.8% STCG u/s 111A to find the minimum shares required to recover invested capital.</li>
          <li><strong>Dual 4% &amp; 6% trailing stop-loss tables</strong> with NSE tick-size rounding and red-open loss cap.</li>
          <li><strong>100-point evaluator + 5-day exit planner</strong> with weekend skipping and lock-in cliff reminders.</li>
        </ul>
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
    { label: 'Go to AI Documentation Platform', k: 'work', run: () => location.hash = '#healthcare' },
    { label: 'Go to GymCoach AI', k: 'work', run: () => location.hash = '#gymcoach' },
    { label: 'Go to Darling / ThoughtForge', k: 'work', run: () => location.hash = '#darling' },
    { label: 'Go to Live IPO Calculator', k: 'demo', run: () => location.hash = '#ipo-demo' },
    { label: 'Go to Engineering Notes', k: 'notes', run: () => location.hash = '#notes' },
    { label: 'Open Case Study: AI Documentation', k: 'case', run: () => openCase('healthcare') },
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
