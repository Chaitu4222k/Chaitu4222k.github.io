(() => {
  const EMAIL = 'konduruchaitanya99@gmail.com';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  function whileVisible(el, start, stop) {
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(el);
  }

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

  function copyEmail() {
    navigator.clipboard?.writeText(EMAIL).then(
      () => showToast('Email copied: ' + EMAIL),
      () => showToast(EMAIL)
    );
  }
  $('#copyEmailHero').addEventListener('click', copyEmail);
  $('#copyEmailFooter').addEventListener('click', copyEmail);

  // ── 0. Hero Interactive Node-Graph Canvas (distinct warm blueprint vibe) ──
  (() => {
    const canvas = $('#netCanvas');
    const stage = $('#heroStage');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, nodes = [], pulses = [], mx = -999, my = -999, raf = 0;

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = stage.clientWidth;
      h = stage.clientHeight;
      canvas.width = Math.max(1, w * dpr);
      canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = clamp(Math.floor((w * h) / 22000), 26, 62);
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        r: i % 5 === 0 ? 4.2 : 2.6,
        amber: i % 6 === 0
      }));
      pulses = [];
    }

    function draw() {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.clearRect(0, 0, w, h);
      const lineRGB = dark ? '45,212,191' : '15,118,110';
      const amberRGB = dark ? '251,191,36' : '180,83,9';
      const linkDist = 165;

      for (const n of nodes) {
        if (!calm) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
          const dx = mx - n.x, dy = my - n.y;
          const d = Math.hypot(dx, dy);
          if (d < 170 && d > 1) {
            n.x += (dx / d) * 0.22;
            n.y += (dy / d) * 0.22;
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * (dark ? 0.28 : 0.18);
            ctx.strokeStyle = `rgba(${lineRGB},${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            if (!calm && pulses.length < 10 && Math.random() < 0.0012) {
              pulses.push({ a, b, t: 0, amber: a.amber || b.amber });
            }
          }
        }
      }

      // Glowing signal packets moving between nodes
      pulses = pulses.filter((p) => {
        p.t += 0.018;
        if (p.t >= 1) return false;
        const x = p.a.x + (p.b.x - p.a.x) * p.t;
        const y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = `rgba(${p.amber ? amberRGB : lineRGB},0.85)`;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });

      for (const n of nodes) {
        ctx.fillStyle = `rgba(${n.amber ? amberRGB : lineRGB},${dark ? 0.72 : 0.52})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      draw();
      raf = requestAnimationFrame(loop);
    }

    new ResizeObserver(() => { resize(); draw(); }).observe(stage);
    if (!calm) {
      addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
      whileVisible(stage, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }, () => cancelAnimationFrame(raf));
    }
  })();

  // ── Scroll Choreography (Progress bar, Hero parallax, Sticky Deck, Career Rail) ──
  (() => {
    const revIO = new IntersectionObserver((entries) => {
      let n = 0;
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        revIO.unobserve(e.target);
        e.target.style.setProperty('--n', n++);
        e.target.classList.add('in');
      });
    }, { rootMargin: '0px 0px 40px 0px' });
    $$('.r').forEach((el) => revIO.observe(el));
    setTimeout(() => {
      $$('.r:not(.in)').forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight * 1.1) el.classList.add('in');
      });
    }, 900);

    const cards = $$('#deck .deck-card');
    cards.forEach((c, i) => {
      c.style.setProperty('--i', i);
      c.addEventListener('focusin', (e) => {
        if (!e.target.matches(':focus-visible') || getComputedStyle(c).position !== 'sticky') return;
        const r = e.target.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (hit && c.contains(hit)) return;
        const topOffset = $('#deck').getBoundingClientRect().top + scrollY;
        const sum = cards.slice(0, i).reduce((acc, el) => acc + el.offsetHeight + 36, 0);
        scrollTo({ top: topOffset + sum - 88, behavior: 'instant' });
      });
    });
    const navLinks = $$('#navLinks a');
    const navTargets = navLinks.map((a) => $(a.getAttribute('href')));
    const railLinks = $$('#railList a');
    const roles = $$('#roles .role-card');
    let raf = 0, activeRole = -1;

    const lastAbove = (els, line) => {
      let idx = -1;
      els.forEach((el, i) => { if (el && el.getBoundingClientRect().top < line) idx = i; });
      return idx;
    };

    function updateScroll() {
      raf = 0;
      const vh = innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      $('#scrollBar').style.transform = `scaleX(${clamp(scrollY / maxScroll, 0, 1)})`;
      $('#nav').classList.toggle('solid', scrollY > 36);

      const hereNav = lastAbove(navTargets, vh * 0.45);
      navLinks.forEach((a, i) => a.classList.toggle('here', i === hereNav));

      const rIdx = Math.max(0, lastAbove(roles, vh * 0.5));
      if (rIdx !== activeRole && railLinks[rIdx]) {
        activeRole = rIdx;
        railLinks.forEach((a, i) => a.classList.toggle('here', i === rIdx));
        const li = railLinks[rIdx].parentElement;
        $('#railMark').style.transform = `translateY(${li.offsetTop}px)`;
        $('#railMark').style.height = li.offsetHeight + 'px';
      }

      if (!calm) {
        const hp = clamp(scrollY / vh, 0, 1);
        $('#heroStage').style.clipPath = `inset(0 ${hp * 4}vw ${hp * 5}vh round ${hp * 36}px)`;
        $('#heroInner').style.transform = `translateY(${hp * 54}px)`;
        $('#heroInner').style.opacity = String(1 - hp * 1.15);

        const stacked = cards.length && getComputedStyle(cards[0]).position === 'sticky';
        cards.forEach((c, i) => {
          const next = cards[i + 1];
          if (!stacked || !next) { c.style.transform = ''; c.style.filter = ''; return; }
          const k = clamp(1 - (next.getBoundingClientRect().top - 96) / (vh * 0.8), 0, 1);
          c.style.transform = k ? `scale(${1 - k * 0.045})` : '';
          c.style.filter = k ? `brightness(${1 - k * 0.16})` : '';
        });
      }
    }

    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(updateScroll); }, { passive: true });
    addEventListener('resize', () => { activeRole = -1; updateScroll(); });
    updateScroll();
  })();

  // ── 1. Multi-Prompt Animated Pipeline Simulation ──
  (() => {
    const STAGES = [
      { x: 58, title: '1 · Intake & Templates', body: 'Collects visit details via guided Q&A based on the selected category, subcategory, and target template.' },
      { x: 165, title: '2 · Scoped Historical Review', body: 'Pulls prior saved notes & uploaded documents so longitudinal care plans (problems, goals, interventions) carry across visits.' },
      { x: 271, title: '3 · Data Extraction', body: 'Extracts required clinical details from chat & history, assigning them to the right template sections.' },
      { x: 377, title: '4 · Hybrid Code Flags & Validation', body: 'Prompt rules handle nuance; deterministic code flags enforce required transitions reliably before final generation.' },
      { x: 483, title: '5 · Final Generation & Outbound Sync API', body: 'Persists finalized note/care plan separately from raw message-level chat history, then exposes an outbound API for downstream client sync.' }
    ];
    let useFlags = true, runId = 0;
    const nodeEls = $$('.pipe-node');
    const edgeEls = [$('#e0'), $('#e1'), $('#e2'), $('#e3')];
    const packet = $('#pipePacket');

    function setReadout(tag, msg, cls = 'good') {
      $('#pipeReadout').innerHTML = `<span class="k">${tag}</span><span class="${cls}">${msg}</span>`;
    }
    function selectNode(i, stateClass = 'on') {
      nodeEls.forEach((n, idx) => {
        n.classList.remove('on', 'blocked', 'flag');
        if (idx === i) n.classList.add(stateClass);
      });
      edgeEls.forEach((e, idx) => e.classList.toggle('lit', idx < i));
      const s = STAGES[i];
      setReadout(s.title, s.body, stateClass === 'blocked' ? 'bad' : stateClass === 'flag' ? 'mid' : 'good');
    }
    function movePacket(x1, x2, y1 = 61, y2 = 61, ms = 420, curveY = null) {
      return new Promise((resolve) => {
        packet.setAttribute('opacity', '1');
        if (calm) {
          packet.setAttribute('cx', String(x2));
          packet.setAttribute('cy', String(y2));
          return resolve();
        }
        const t0 = performance.now();
        function step(now) {
          const p = clamp((now - t0) / ms, 0, 1);
          const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          let x, y;
          if (curveY !== null) {
            const mx = (x1 + x2) / 2;
            x = (1 - e) * (1 - e) * x1 + 2 * (1 - e) * e * mx + e * e * x2;
            y = (1 - e) * (1 - e) * y1 + 2 * (1 - e) * e * curveY + e * e * y2;
          } else {
            x = x1 + (x2 - x1) * e;
            y = y1 + (y2 - y1) * e;
          }
          packet.setAttribute('cx', x.toFixed(1));
          packet.setAttribute('cy', y.toFixed(1));
          if (p < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      });
    }

    async function runPipeline(missing = false) {
      const me = ++runId;
      for (let i = 0; i < STAGES.length; i++) {
        if (me !== runId) return;
        const isFlagNode = i === 3;
        selectNode(i, isFlagNode && !useFlags ? 'flag' : 'on');
        if (i < STAGES.length - 1) {
          await movePacket(STAGES[i].x, STAGES[i + 1].x, 61, 61, 440);
          if (me !== runId) return;
        }
        if (missing && i === 3) {
          selectNode(3, 'blocked');
          setReadout('Blocked at Stage 4 · Missing Info', 'Validation gate stops generation and loops back to Intake to ask for missing details.', 'bad');
          await movePacket(STAGES[3].x, STAGES[0].x, 88, 88, 700, 134);
          if (me !== runId) return;
          selectNode(0, 'flag');
          setReadout('Looped back to Intake', 'User supplies missing info → pipeline re-runs cleanly with saved chat history intact.', 'mid');
          return;
        }
        if (!useFlags && i === 3) {
          setReadout('Prompt-only Warning', 'Without deterministic state flags, complex rules can drift across edits or regenerations.', 'mid');
          await new Promise((r) => setTimeout(r, calm ? 10 : 650));
        }
      }
      if (me === runId) {
        setReadout('Saved & Ready for Sync', 'Finalized note saved in MongoDB (separate from raw chat log) and ready for the downstream sync service.', 'good');
      }
    }

    nodeEls.forEach((n) => n.addEventListener('click', () => { ++runId; selectNode(Number(n.dataset.node)); }));
    $('#pipeRun').addEventListener('click', () => runPipeline(false));
    $('#pipeMissing').addEventListener('click', () => runPipeline(true));
    $('#pipeMode').addEventListener('click', (e) => {
      useFlags = !useFlags;
      e.target.textContent = useFlags ? 'Mode: Prompt + Code Flags' : 'Mode: Prompt-Only';
      e.target.classList.toggle('active', useFlags);
      e.target.classList.toggle('warn', !useFlags);
      runPipeline(false);
    });
    selectNode(0);
  })();

  // ── 2. GymCoach Interactive Slider + Morphing Split Grid ──
  (() => {
    let goal = 'muscle';
    const GOAL_META = {
      muscle: { label: '8–12 reps progressive overload', pct: 76 },
      strength: { label: '4–6 reps heavy compound focus', pct: 92 },
      fatloss: { label: 'metabolic density + cardio finish', pct: 64 }
    };
    const SPLITS = {
      2: { name: 'Full Body', days: ['Full Body A', 'Full Body B'] },
      3: { name: 'Full Body', days: ['Full Body A', 'Full Body B', 'Full Body C'] },
      4: { name: 'Upper / Lower', days: ['Upper A', 'Lower A', 'Upper B', 'Lower B'] },
      5: { name: 'Push / Pull / Legs', days: ['Push A', 'Pull A', 'Legs A', 'Upper B', 'Lower B'] },
      6: { name: 'Push / Pull / Legs', days: ['Push A', 'Pull A', 'Legs A', 'Push B', 'Pull B', 'Legs B'] }
    };

    function render() {
      const days = Number($('#gcSlider').value);
      const sp = SPLITS[days];
      const gm = GOAL_META[goal];
      $('#gcDaysLabel').textContent = `${days} days · ${sp.name}`;
      $('#gcGrid').innerHTML = Array.from({ length: 6 }, (_, i) => {
        const active = i < days;
        const barW = active ? clamp(gm.pct + ((i % 3) - 1) * 9, 45, 98) : 0;
        return `<div class="day-tile ${active ? 'on' : 'off'}"><div class="d">DAY ${i + 1}</div><div class="n">${active ? sp.days[i] : 'Rest'}</div><div class="bar"><i style="width:${barW}%"></i></div></div>`;
      }).join('');
      $('#gcNote').textContent = `Target: ${gm.label}. Mirrors the deterministic backend recommender prior to Phase 2 AI coaching.`;
    }
    $('#gcSlider').addEventListener('input', render);
    $$('#gcGoals .sb-btn').forEach((b) => {
      b.addEventListener('click', () => {
        goal = b.dataset.goal;
        $$('#gcGoals .sb-btn').forEach((x) => x.classList.toggle('active', x === b));
        render();
      });
    });
    render();
  })();

  // ── 3. Darling Voice Orb, Waveform Canvas & Animated Firewall Gate ──
  (() => {
    const wc = $('#waveCanvas');
    const wctx = wc.getContext('2d');
    const BLOCKED = ['whatsapp', 'mail', 'messages', 'contacts', 'keychain', '1password', 'bitwarden', '.ssh', '.aws', '.gnupg'];
    let phase = 0, amp = 5, color = '#2dd4bf', raf = 0, fwRun = 0;

    function drawWave() {
      phase += 0.14;
      wctx.clearRect(0, 0, wc.width, wc.height);
      wctx.strokeStyle = color;
      wctx.lineWidth = 2.4;
      wctx.beginPath();
      for (let x = 0; x <= wc.width; x += 6) {
        const env = Math.sin((x / wc.width) * Math.PI);
        const y = 22 + Math.sin(x * 0.045 + phase) * amp * env;
        if (x === 0) wctx.moveTo(x, y); else wctx.lineTo(x, y);
      }
      wctx.stroke();
      amp += (4 - amp) * 0.04;
      raf = requestAnimationFrame(drawWave);
    }
    if (!calm) {
      whileVisible(wc, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawWave); }, () => cancelAnimationFrame(raf));
    }

    async function testCommand() {
      const me = ++fwRun;
      const text = ($('#drInput').value || '').trim();
      const lower = text.toLowerCase();
      const hit = BLOCKED.find((k) => lower.includes(k));
      const gate = $('#fwGate');
      const token = $('#fwToken');
      const orb = $('#drOrb');
      gate.classList.remove('shake', 'pass');
      orb.classList.remove('blocked');
      orb.classList.add('listening');
      amp = 15;
      color = hit ? '#fb7185' : '#2dd4bf';
      token.getAnimations().forEach((a) => a.cancel());

      const move = (from, to, ms, bg) => {
        token.style.background = bg;
        token.style.boxShadow = `0 0 14px ${bg}`;
        return token.animate([{ left: from, opacity: 1 }, { left: to, opacity: 1 }], { duration: calm ? 1 : ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished.catch(() => {});
      };

      $('#drReadout').innerHTML = '<span class="k">Inspecting</span>Checking intent against dual-layer privacy firewall…';
      await move('14%', '39%', 460, '#5eead4');
      if (me !== fwRun) return;
      orb.classList.remove('listening');

      if (hit) {
        orb.classList.add('blocked');
        gate.classList.add('shake');
        $('#drReadout').innerHTML = `<span class="k">Firewall Rejected</span><span class="bad">BLOCKED:</span> restricted target <code>${hit}</code> never left loopback boundary. Logged to audit trail.`;
        await move('39%', '14%', 380, '#fb7185');
      } else {
        gate.classList.add('pass');
        await move('61%', '86%', 460, '#34d399');
        if (me !== fwRun) return;
        if (/\b(squat|bench|press|deadlift|curl|workout|sets|reps|cardio)\b/.test(lower)) {
          $('#drReadout').innerHTML = '<span class="k">Routed · fitness_log</span><span class="good">ALLOWED:</span> Word-boundary match avoided false <code>#dev</code> tag from "press". Saved to local workout feed.';
        } else if (/\b(remind|schedule|call|review|deploy|buy|tomorrow|pm|am)\b/.test(lower)) {
          $('#drReadout').innerHTML = '<span class="k">Routed · task_reminder</span><span class="good">ALLOWED:</span> Synced to local Kanban + Apple EventKit via <code>127.0.0.1:5051</code>.';
        } else {
          $('#drReadout').innerHTML = '<span class="k">Routed · voice_note</span><span class="mid">LOCAL ONLY:</span> Saved in offline journal (zero external upload without API key).';
        }
      }
      if (me === fwRun) token.getAnimations().forEach((a) => a.cancel());
    }

    $('#drSend').addEventListener('click', testCommand);
    $('#drInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') testCommand(); });
    $$('#darling [data-prompt]').forEach((b) => {
      b.addEventListener('click', () => { $('#drInput').value = b.dataset.prompt; testCommand(); });
    });
    $('#drReadout').innerHTML = '<span class="k">Ready</span>Pick a preset or type any command to watch the privacy firewall decide.';
  })();

  // ── 4. Live IPO Chart + Interactive Sliders ──
  (() => {
    const ISSUE = 425;
    const tick = (p) => (p < 250 ? 0.01 : p < 1000 ? 0.05 : p < 5000 ? 0.1 : 0.5);
    const roundDown = (p) => Math.floor((p + 1e-9) / tick(p)) * tick(p);
    function netProceeds(q, sell) {
      const to = q * sell;
      const stt = Math.round(to * 0.001);
      const exch = to * 0.0000297;
      const sebi = to * 0.000001;
      const fees = stt + exch + sebi + 23.6 + (exch + sebi) * 0.18;
      const gain = q * (sell - ISSUE) - fees;
      return to - fees - (gain > 0 ? gain * 0.208 : 0);
    }
    const fmt = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

    function renderIpo() {
      const live = Number($('#ipLiveRange').value);
      const qty = Number($('#ipQtyRange').value);
      $('#ipLiveLabel').textContent = '₹' + live;
      $('#ipQtyLabel').textContent = qty;

      const invested = qty * ISSUE;
      let sellCount = -1;
      for (let k = 1; k <= qty; k++) {
        if (netProceeds(k, live) >= invested) { sellCount = k; break; }
      }
      const free = sellCount === -1 ? 0 : qty - sellCount;
      const sl4 = roundDown(live * 0.96);
      const sl6 = roundDown(live * 0.94);

      $('#ipKpis').innerHTML = `
        <div class="kpi"><div class="k">Sell to Recover</div><div class="v ${sellCount === -1 ? 'amber' : 'teal'}">${sellCount === -1 ? 'All ' + qty : sellCount + ' / ' + qty}</div></div>
        <div class="kpi"><div class="k">Free Shares Left</div><div class="v teal">${free}</div></div>
        <div class="kpi"><div class="k">4% / 6% Trail SL</div><div class="v">₹${sl4.toFixed(0)} / ₹${sl6.toFixed(0)}</div></div>
      `;

      // Redraw SVG price curve with breakeven + 4%/6% SL bands
      const minP = 330, maxP = 790;
      const yOf = (p) => 132 - ((p - minP) / (maxP - minP)) * 112;
      const pts = [ISSUE, ISSUE + (live - ISSUE) * 0.35, ISSUE + (live - ISSUE) * 0.65, live - 14, live + 6, live];
      const poly = pts.map((p, i) => `${30 + i * 92},${yOf(clamp(p, minP, maxP)).toFixed(1)}`).join(' ');
      const lineCol = live >= ISSUE ? '#2dd4bf' : '#fb7185';
      $('#ipoChart').innerHTML = `
        <line x1="18" y1="${yOf(ISSUE).toFixed(1)}" x2="504" y2="${yOf(ISSUE).toFixed(1)}" stroke="#64748b" stroke-dasharray="5 5" stroke-width="1.2"/>
        <text x="22" y="${(yOf(ISSUE) - 5).toFixed(1)}" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="9">Issue ₹${ISSUE}</text>
        <line x1="18" y1="${yOf(sl6).toFixed(1)}" x2="504" y2="${yOf(sl6).toFixed(1)}" stroke="#fbbf24" stroke-dasharray="4 4" stroke-width="1.4"/>
        <text x="415" y="${(yOf(sl6) + 12).toFixed(1)}" fill="#fcd34d" font-family="JetBrains Mono,monospace" font-size="9">6% SL ₹${sl6.toFixed(0)}</text>
        <polyline points="${poly}" fill="none" stroke="${lineCol}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="490" cy="${yOf(clamp(live, minP, maxP)).toFixed(1)}" r="6" fill="${lineCol}" stroke="#0f161b" stroke-width="2"/>
        <text x="498" y="${(yOf(clamp(live, minP, maxP)) - 10).toFixed(1)}" text-anchor="end" fill="#f8fafc" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">₹${live}</text>
        <text x="22" y="18" fill="#8ba0b2" font-family="JetBrains Mono,monospace" font-size="9">Invested: ${fmt(invested)}  ·  Unrealized: ${live >= ISSUE ? '+' : ''}${fmt((live - ISSUE) * qty)}</text>
      `;
    }
    $('#ipLiveRange').addEventListener('input', renderIpo);
    $('#ipQtyRange').addEventListener('input', renderIpo);
    renderIpo();
  })();

  // ── Case Studies & Command Palette ──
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
        <p>Phase 1 frontend and backend core are built (enhancements &amp; live Atlas browser verification pending). The Phase 2 personalized AI coaching microservice is intentionally stubbed behind HTTP <code>501 ai_pending</code> contracts rather than faked with mocks.</p>
        <h4>Monorepo Architecture</h4>
        <pre>gymcoach-ai/
├── client/      React 19 · Vite 8 · MUI v9 · react-hook-form · Axios
├── server/      Express 5 · Mongoose 9 · JWT + bcrypt · express-validator
│                Route → Validator → Auth → Controller → Service → Model
├── ai-service/  FastAPI stub boundary (planned Phase 2 coaching engine)
└── docs/        ADR-001, API Overview, Sprint logs</pre>
        <ul>
          <li>6 Mongoose models, 28+ REST endpoints, 40+ seeded exercises, 7 dashboard modals, and backend validator unit tests.</li>
          <li>Clean ESLint (0 errors) and Vite production build; recovered cleanly from a tooling-file leak via cherry-picked PR hygiene instead of rewriting shared history.</li>
        </ul>
      `
    },
    darling: {
      title: 'Darling / ThoughtForge',
      subtitle: 'Local-First macOS AI Voice Assistant · Private Repo · AI-Directed & QA-Tested Build',
      html: `
        <h4>Ownership Disclosure</h4>
        <p>I drove product vision, pivots, privacy firewall requirements, architectural trade-offs, and manual macOS testing. AI coding agents implemented the Node/Swift source code under my direction.</p>
        <h4>Architecture &amp; Privacy Boundary</h4>
        <pre>Voice (AVAudioEngine + RMS VAD) / whisper.cpp (offline CPU fallback)
        │
        ▼
Loopback Node API (127.0.0.1:5050) + Dual-Layer Privacy Firewall
  [Blocks WhatsApp, Mail, Messages, Contacts, Keychain, ~/.ssh, ~/.aws]
        │
        ▼
Native Swift NSWindow + WKWebView + EventKit + AXUIElement (127.0.0.1:5051)</pre>
        <ul>
          <li><strong>Resource drain &amp; mic flicker:</strong> Replaced always-listen restart loops with persistent <code>AVAudioEngine</code> + RMS VAD gate and native <code>NSWindow</code> — cutting idle CPU from 8.0% to 0.0% and eliminating Chrome wrapper windows.</li>
          <li><strong>Intent parsing bug:</strong> Fixed substring false-positive tagging (e.g., <code>'pr'</code> matching inside <code>'press'</code>).</li>
        </ul>
      `
    },
    ipo: {
      title: 'Indian Mainboard IPO Risk & Exit Calculator',
      subtitle: 'Zero-Dependency Offline Utility · Live on Portfolio · Private Repo',
      html: `
        <h4>Problem</h4>
        <p>Retail brokers don't deduct 20.8% STCG tax on sell day, and naive stop-loss offsets risk skipped fills.</p>
        <ul>
          <li><strong>Iterative integer solver:</strong> Checks exact fee stack (STT, exchange, SEBI, DP fee, GST) + 20.8% STCG u/s 111A to find the minimum shares required to recover principal.</li>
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
  [$('#caseModal'), $('#cmdModal')].forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) closeModals(); }));

  const COMMANDS = [
    { label: 'Go to AI Documentation Platform', k: 'work', run: () => location.hash = '#healthcare' },
    { label: 'Go to GymCoach AI', k: 'work', run: () => location.hash = '#gymcoach' },
    { label: 'Go to Darling / ThoughtForge', k: 'work', run: () => location.hash = '#darling' },
    { label: 'Go to Live IPO Calculator', k: 'demo', run: () => location.hash = '#ipo-demo' },
    { label: 'Go to Engineering Notes', k: 'notes', run: () => location.hash = '#notes' },
    { label: 'Open Case Study: AI Documentation', k: 'case', run: () => openCase('healthcare') },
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
    list.innerHTML = '';
    COMMANDS.filter((c) => c.label.toLowerCase().includes(query) || c.k.includes(query)).forEach((c) => {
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
