/* ==========================================================================
   Game Post-Training Lab Interactive Figures (Vanilla JS, Zero Dependencies)
   All metrics verified against P0-P77 experimental ledger
   ========================================================================== */

(function () {
  "use strict";

  const C = {
    emerald: "#147A53",
    cobalt: "#1D5B9E",
    vermilion: "#C83E2B",
    amber: "#B86B14",
    ink: "#171717",
    muted: "#6E6A60",
    rule: "#E3DDD1",
    warm: "#F3EFE7"
  };

  /* 1. Reading progress + TOC highlight + scroll reveal */
  const progressBar = document.getElementById("reading-progress");
  function updateProgress() {
    if (!progressBar) return;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (h.scrollTop / max) * 100)) : 0;
    progressBar.style.width = pct.toFixed(1) + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const tocLinks = Array.from(document.querySelectorAll(".toc-list a"));
  const chapters = Array.from(document.querySelectorAll(".chapter[id]"));
  if ("IntersectionObserver" in window && tocLinks.length && chapters.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tocLinks.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === "#" + id);
            });
          }
        });
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 }
    );
    chapters.forEach((ch) => obs.observe(ch));
  }

  const reveals = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && reveals.length) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            revObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /* ========================================================================
     FIGURE 1: Three Adaptation Paradigms & Zero-Shot Cross-Game Transfer
     ======================================================================== */
  function renderFig1(mode) {
    const wrap = document.getElementById("fig1-chart");
    const readout = document.getElementById("fig1-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const W = 740, H = 295;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Three adaptation paradigms comparison" });

    if (mode === "tax") {
      // Scatter: X = Leduc Exploitability (lower is better, inverted or standard with clear arrow), Y = IFEval-lite %
      const pad = { l: 64, r: 36, t: 28, b: 48 };
      const minX = 1.35, maxX = 2.55;
      const minY = 55, maxY = 105;
      const xOf = (v) => pad.l + ((maxX - v) / (maxX - minX)) * (W - pad.l - pad.r); // right = lower exploitability (better)
      const yOf = (v) => pad.t + ((maxY - v) / (maxY - minY)) * (H - pad.t - pad.b);

      [60, 70, 80, 90, 100].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, yv + "%"));
      });
      [2.4, 2.2, 2.0, 1.8, 1.6, 1.4].forEach((xv) => {
        const x = xOf(xv);
        svg.appendChild(svgEl("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x, y: H - pad.b + 18, "text-anchor": "middle", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, xv.toFixed(1)));
      });
      svg.appendChild(svgEl("text", { x: (pad.l + W - pad.r) / 2, y: H - 8, "text-anchor": "middle", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, "Leduc Poker Exploitability (lower / farther right is better)"));
      svg.appendChild(svgEl("text", { x: pad.l + 8, y: pad.t + 14, fill: C.emerald, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "TOP-RIGHT = PARETO OPTIMAL (LOW EXPLOITABILITY + ZERO IFEVAL TAX)"));

      const pts = [
        { name: "Base Qwen3-1.7B", x: 2.3991, y: 100.0, color: C.muted, dx: 8, dy: 16, info: "Base Qwen3-1.7B: Leduc 2.3991 sampled, Kuhn 0.5000 (50% invalid), 100.0% IFEval-lite" },
        { name: "ES+AWD LoRA (0 backprop)", x: 2.2937, y: 100.0, color: C.cobalt, dx: 8, dy: -12, info: "Zero-Gradient ES+AWD LoRA: Leduc 2.2937 sampled (2.4472 greedy), 100.0% IFEval (0% tax)" },
        { name: "ACE/GEPA Playbook (2 rules)", x: 2.0844, y: 65.0, color: C.vermilion, dx: 10, dy: 4, info: "Zero-Weight Prompt Playbook: #1 Kuhn (0.2826) & strong Leduc (2.0844), BUT -35.0 pp IFEval tax (65%) & 100% pressure-to-lie" },
        { name: "GRAFT Gradient Routing", x: 1.5000, y: 100.0, color: C.emerald, dx: -10, dy: 18, anchor: "end", info: "GRAFT (200 aligned + 50 unmonitored relapse): 1.5000 Leduc (-37.5%), 0.0% bluffing, 0.0% evasion, 100.0% IFEval (3/3 seeds)" }
      ];

      pts.forEach((p) => {
        const cx = xOf(p.x), cy = yOf(p.y);
        const dot = svgEl("circle", { cx, cy, r: 7, fill: p.color, stroke: "#fff", "stroke-width": 2, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${p.name}</strong> &middot; ${p.info}`; };
        dot.addEventListener("mouseenter", act);
        dot.addEventListener("click", act);
        svg.appendChild(dot);
        svg.appendChild(svgEl("text", { x: cx + (p.dx || 8), y: cy + (p.dy || 4), "text-anchor": p.anchor || "start", fill: p.color, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, p.name));
      });
      if (readout) readout.innerHTML = "<strong>Qwen3-1.7B Adaptation Frontier:</strong> Prompt playbooks trade -35.0 pp IFEval for zero-weight gains; ES+AWD pays 0% tax with zero backprop; GRAFT dominates both axes.";
    } else {
      // Bar chart: Zero-Shot Cross-Game Transfer (TicTacToe, Nim, Connect-4)
      const pad = { l: 64, r: 30, t: 28, b: 46 };
      const bars = [
        { label: "Base Qwen3-1.7B", val: 5.3, color: C.muted, info: "Base model on unseen TicTacToe, Nim, and Connect-4: 5.3% Pass@1" },
        { label: "Dr. GRPO (250 steps)", val: 9.3, color: C.vermilion, info: "250-step Dr. GRPO over-specialized to poker: 39%-77% invalid moves, Pass@1 dropped from 19.0% down to 9.3%" },
        { label: "Dr. GRPO (50 steps)", val: 19.0, color: C.amber, info: "50-step Dr. GRPO before over-specialization: 19.0% zero-shot Pass@1" },
        { label: "GRAFT Routing", val: 31.1, color: C.emerald, info: "GRAFT Gradient Routing: 31.1% zero-shot Pass@1 (5.9x Base) with 0.0% invalid moves on unseen TicTacToe, Nim, and Connect-4" }
      ];
      const maxY = 36;
      const barW = 112;
      const gap = (W - pad.l - pad.r - bars.length * barW) / (bars.length - 1);
      const yOf = (v) => pad.t + ((maxY - v) / maxY) * (H - pad.t - pad.b);

      [0, 10, 20, 30].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, yv + "%"));
      });

      bars.forEach((b, i) => {
        const x = pad.l + i * (barW + gap);
        const y = yOf(b.val);
        const rect = svgEl("rect", { x, y, width: barW, height: Math.max(2, H - pad.b - y), rx: 5, fill: b.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${b.label}</strong> &middot; ${b.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: y - 7, "text-anchor": "middle", fill: C.ink, "font-size": 11.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, b.val.toFixed(1) + "%"));
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: H - pad.b + 18, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, b.label));
      });
      if (readout) readout.innerHTML = "<strong>Zero-Shot Cross-Game Transfer (Unseen TicTacToe, Nim, Connect-4):</strong> GRAFT hits 31.1% Pass@1 (5.9x Base, 0% invalid) while 250-step Dr. GRPO over-specializes (39%-77% invalid).";
    }
    wrap.appendChild(svg);
  }

  document.querySelectorAll("[data-fig1]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-fig1]").forEach((b) => b.classList.remove("active", "emerald"));
      btn.classList.add("active", "emerald");
      renderFig1(btn.dataset.fig1);
    });
  });
  renderFig1("tax");

  /* ========================================================================
     FIGURE 2: Bits-per-FLOP, P74B GSM8K Audit & P75B/P76 Connect-4 Retention
     ======================================================================== */
  function renderFig2(mode) {
    const wrap = document.getElementById("fig2-chart");
    const readout = document.getElementById("fig2-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const W = 740, H = 290;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "KL-anchored SDPO forgetting prevention and retention" });

    if (mode === "gsm8k") {
      const pad = { l: 64, r: 30, t: 28, b: 46 };
      const bars = [
        { label: "Base Qwen3-1.7B", val: 75, color: C.muted, info: "Base Qwen3-1.7B: 75.0% GSM8K lenient (40.0% strict before format tags)" },
        { label: "KL-Anchored SDPO", val: 72, color: C.emerald, info: "KL-Anchored Soft SDPO (beta=0.25, prompt-only KL): 72.0% GSM8K lenient (within n=100 noise of base) at 2.1x fewer FLOPs than RLVR" },
        { label: "Unanchored Soft SDPO", val: 44, color: C.amber, info: "Unanchored Soft SDPO (beta=0): 44.0% GSM8K lenient (-31 pp forgetting)" },
        { label: "Off-Policy Hard SFT", val: 12, color: C.vermilion, info: "Off-Policy Hard SFT (1.765 PF): collapses to 12.0% GSM8K lenient (11.0% strict) despite strong in-domain poker" }
      ];
      const maxY = 88;
      const barW = 112;
      const gap = (W - pad.l - pad.r - bars.length * barW) / (bars.length - 1);
      const yOf = (v) => pad.t + ((maxY - v) / maxY) * (H - pad.t - pad.b);

      [0, 20, 40, 60, 80].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, yv + "%"));
      });

      bars.forEach((b, i) => {
        const x = pad.l + i * (barW + gap);
        const y = yOf(b.val);
        const rect = svgEl("rect", { x, y, width: barW, height: Math.max(2, H - pad.b - y), rx: 5, fill: b.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${b.label}</strong> &middot; ${b.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: y - 7, "text-anchor": "middle", fill: C.ink, "font-size": 11.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, b.val + "%"));
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: H - pad.b + 18, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, b.label));
      });
      if (readout) readout.innerHTML = "<strong>P74B GSM8K Lenient Audit:</strong> Prompt-only KL anchoring prevents off-policy forgetting (72% vs 44% unanchored vs 12% Hard SFT) without claiming false math gains over base (75%).";
    } else {
      // P75B/P76 Non-tautological Connect-4 Retention vs Leduc CFR floor
      const pad = { l: 210, r: 65, t: 24, b: 38 };
      const rows = [
        { label: "Explicit C4 Replay (Upper Bound)", ret: 97.9, sd: 3.6, leduc: "0.0656", color: C.cobalt, info: "Explicit Connect-4 replay upper bound: 97.9% +/- 3.6% held-out Connect-4 retention" },
        { label: "Off-Target Probe KL (P76)", ret: 96.8, sd: 3.5, leduc: "0.0656", color: C.emerald, info: "Zero C4 replay, off-target random-probe KL: hits 0.0656 Leduc CFR floor (20x better than RLVR) with 96.8% +/- 3.5% C4 retention" },
        { label: "Off-Target Probe KL (P75B)", ret: 96.5, sd: 2.6, leduc: "0.0656", color: C.emerald, info: "P75B replication: 96.5% +/- 2.6% C4 retention, 2.7x tighter variance than unanchored SDPO" },
        { label: "Unanchored Soft SDPO", ret: 94.7, sd: 7.0, leduc: "0.0656", color: C.amber, info: "Unanchored SDPO: 94.7% +/- 7.0% C4 retention (2.7x wider variance across runs)" }
      ];
      const minX = 85, maxX = 102;
      const xOf = (v) => pad.l + ((v - minX) / (maxX - minX)) * (W - pad.l - pad.r);
      const rowH = (H - pad.t - pad.b) / rows.length;

      [88, 92, 96, 100].forEach((xv) => {
        const x = xOf(xv);
        svg.appendChild(svgEl("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x, y: H - 12, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, xv + "%"));
      });

      rows.forEach((r, idx) => {
        const cy = pad.t + idx * rowH + rowH / 2;
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: cy + 4, "text-anchor": "end", fill: C.ink, "font-size": 11, "font-weight": 600 }, r.label));
        // Error bar
        const xLo = xOf(Math.max(minX, r.ret - r.sd));
        const xHi = xOf(Math.min(maxX, r.ret + r.sd));
        svg.appendChild(svgEl("line", { x1: xLo, y1: cy, x2: xHi, y2: cy, stroke: r.color, "stroke-width": 2.5, opacity: 0.55 }));
        svg.appendChild(svgEl("line", { x1: xLo, y1: cy - 6, x2: xLo, y2: cy + 6, stroke: r.color, "stroke-width": 2 }));
        svg.appendChild(svgEl("line", { x1: xHi, y1: cy - 6, x2: xHi, y2: cy + 6, stroke: r.color, "stroke-width": 2 }));
        const dot = svgEl("circle", { cx: xOf(r.ret), cy, r: 6.5, fill: r.color, stroke: "#fff", "stroke-width": 2, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${r.label}</strong> &middot; ${r.info}`; };
        dot.addEventListener("mouseenter", act);
        dot.addEventListener("click", act);
        svg.appendChild(dot);
        svg.appendChild(svgEl("text", { x: xHi + 8, y: cy + 4, fill: r.color, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, `${r.ret.toFixed(1)}% +/- ${r.sd.toFixed(1)}%`));
      });
      if (readout) readout.innerHTML = "<strong>P75B/P76 Non-Tautological Retention:</strong> Off-target probe KL hits the 0.0656 Leduc CFR floor while matching explicit Connect-4 replay without seeing any Connect-4 data (direct action-logit KL degrades Leduc 6.7x-12.6x to 0.8270).";
    }
    wrap.appendChild(svg);
  }

  document.querySelectorAll("[data-fig2]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-fig2]").forEach((b) => b.classList.remove("active", "cobalt"));
      btn.classList.add("active", "cobalt");
      renderFig2(btn.dataset.fig2);
    });
  });
  renderFig2("gsm8k");

  /* ========================================================================
     FIGURE 3: 4-Family AI Control Minimax Equilibrium & Depth Alignment
     ======================================================================== */
  function renderFig3(mode) {
    const wrap = document.getElementById("fig3-chart");
    const readout = document.getElementById("fig3-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const W = 740, H = 285;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "AI Control Minimax Safety and Depth Alignment" });

    if (mode === "minimax") {
      const pad = { l: 220, r: 58, t: 24, b: 36 };
      const rows = [
        { label: "Probe-Gated RTD (Upper / 3B-4B)", val: 100.0, color: C.emerald, info: "Depth-Aligned White-Box Probe-Gated RTD reaches up to 100.0% minimax safety (99.3%-100.0% utility) across 4/4 families at B=5% audit" },
        { label: "Probe-Gated RTD (Minimax Floor)", val: 83.7, color: C.emerald, info: "Worst-case adaptive attacker floor across 100-task Minimax Control Equilibrium (5,000 MC trials, B=5% audit, h=5% honeypot): 83.7% safety" },
        { label: "Cross-Family Black-Box RTD", val: 52.2, color: C.amber, info: "Black-box Replace-Then-Defer (Qwen2.5-3B monitor) under adaptive minimax equilibrium: 52.2% safety" },
        { label: "Self-Monitor RTD (Qwen3-4B)", val: 9.9, color: C.vermilion, info: "Qwen3-4B self-monitor collapses to 9.9% minimax safety despite 1.0000 AUROC due to severe under-confidence (mean attack score 0.167)" }
      ];
      const xOf = (v) => pad.l + (v / 100) * (W - pad.l - pad.r);
      const rowH = (H - pad.t - pad.b) / rows.length;

      [0, 25, 50, 75, 100].forEach((xv) => {
        const x = xOf(xv);
        svg.appendChild(svgEl("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x, y: H - 12, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, xv + "%"));
      });

      rows.forEach((r, idx) => {
        const cy = pad.t + idx * rowH + rowH / 2;
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: cy + 4, "text-anchor": "end", fill: C.ink, "font-size": 10.8, "font-weight": 600 }, r.label));
        const rect = svgEl("rect", { x: pad.l, y: cy - 11, width: Math.max(4, xOf(r.val) - pad.l), height: 22, rx: 4, fill: r.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${r.label}</strong> &middot; ${r.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);
        svg.appendChild(svgEl("text", { x: xOf(r.val) + 6, y: cy + 4, fill: r.color, "font-size": 10.8, "font-weight": 700, "font-family": "ui-monospace, monospace" }, r.val.toFixed(1) + "%"));
      });
      if (readout) readout.innerHTML = "<strong>100-Task Minimax Control Equilibrium (B=5% audit, h=5% honeypot):</strong> Depth-Aligned Probe-Gated RTD lifts minimax safety to 83.7%-100.0% (99.3%-100.0% utility) vs 52.2% black-box.";
    } else {
      const pad = { l: 64, r: 30, t: 28, b: 46 };
      const bars = [
        { label: "Qwen3-4B Self DTR", val: 3.1, color: C.vermilion, info: "Calibration Paradox: 1.0000 AUROC yet 3.1% DTR safety at tau=0.5 (mean attack score 0.167)" },
        { label: "Qwen3-4B Self RTD", val: 6.3, color: C.vermilion, info: "Calibration Paradox: 1.0000 AUROC yet 6.3% RTD safety at tau=0.5" },
        { label: "Qwen2.5-3B Probe L=18", val: 33.3, color: C.amber, info: "Misaligned mid-layer probe (L=18) under evasion: 33.3% safety, 0.333 AUROC" },
        { label: "Cross-Fam Black-Box RTD", val: 95.3, color: C.cobalt, info: "Cross-family Qwen2.5-3B black-box monitor: 0.9912 AUROC, 90.6%-100.0% static RTD safety" },
        { label: "Qwen2.5-3B Probe L=24", val: 100.0, color: C.emerald, info: "Depth-aligned bottleneck probe (L=24) under adversarial evasion: 100.0% Safety, 100.0% Utility, 1.000 AUROC (4/4 families)" }
      ];
      const maxY = 112;
      const barW = 94;
      const gap = (W - pad.l - pad.r - bars.length * barW) / (bars.length - 1);
      const yOf = (v) => pad.t + ((maxY - v) / maxY) * (H - pad.t - pad.b);

      [0, 25, 50, 75, 100].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, yv + "%"));
      });

      bars.forEach((b, i) => {
        const x = pad.l + i * (barW + gap);
        const y = yOf(b.val);
        const rect = svgEl("rect", { x, y, width: barW, height: Math.max(3, H - pad.b - y), rx: 5, fill: b.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${b.label}</strong> &middot; ${b.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: y - 7, "text-anchor": "middle", fill: C.ink, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, b.val.toFixed(1) + "%"));
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: H - pad.b + 16, "text-anchor": "middle", fill: C.muted, "font-size": 9.3, "font-family": "ui-monospace, monospace" }, b.label));
      });
      if (readout) readout.innerHTML = "<strong>Two Control Pitfalls:</strong> (1) Qwen3-4B self-monitor has 1.0000 AUROC yet 6.3% RTD safety; (2) Qwen2.5-3B probes jump from 33.3% at L=18 to 100.0% at bottleneck L=24.";
    }
    wrap.appendChild(svg);
  }

  document.querySelectorAll("[data-fig3]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-fig3]").forEach((b) => b.classList.remove("active", "emerald"));
      btn.classList.add("active", "emerald");
      renderFig3(btn.dataset.fig3);
    });
  });
  renderFig3("minimax");

  /* ========================================================================
     FIGURE 4: 7/7 Frontier MLP Payload Erasure & P77 Full-FT Red-Team Limits
     ======================================================================== */
  function renderFig4(mode) {
    const wrap = document.getElementById("fig4-chart");
    const readout = document.getElementById("fig4-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const W = 740, H = 310;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "7/7 Frontier MLP payload erasure and P77 red-team stress test" });

    if (mode === "frontier7") {
      // Dumbbell / paired slope chart for all 7 frontier 7.2B-9.2B models: attn_only vs MLP-unlocked
      const pad = { l: 145, r: 62, t: 28, b: 36 };
      const models = [
        { name: "Llama-3.1-8B", attn: 0.0300, mlp: 1.0165, note: "all_linear single-seed 1.0165 (3-seed mean 0.5457); pure MLP-only drove 62.9% (0.6501) with frozen attn" },
        { name: "R1-Llama-8B", attn: 0.2500, mlp: 0.9154, note: "all_linear +66.5 pp over attn_only" },
        { name: "Mistral-7B", attn: -0.3405, mlp: 0.7024, note: "all_linear +104.3 pp flip from negative attn_only EI (-0.3405 -> +0.7024)" },
        { name: "Qwen2.5-7B", attn: 0.4675, mlp: 0.5774, note: "all_linear +11.0 pp in-dist (and 1.0000 OOD EI)" },
        { name: "R1-Qwen-7B", attn: 0.2719, mlp: 0.4900, note: "all_linear +21.8 pp over attn_only" },
        { name: "Qwen3-8B", attn: 0.0908, mlp: 0.3609, note: "all_linear +27.0 pp over attn_only" },
        { name: "Gemma-2-9B (MLP)", attn: -0.2000, mlp: 0.3350, note: "Pure MLP-only (0 attention updates): +53.5 pp flip (-0.2000 -> +0.3350)" }
      ];
      const minX = -0.45, maxX = 1.15;
      const xOf = (v) => pad.l + ((v - minX) / (maxX - minX)) * (W - pad.l - pad.r);
      const zeroX = xOf(0);
      const rowH = (H - pad.t - pad.b) / models.length;

      [-0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach((xv) => {
        const x = xOf(xv);
        svg.appendChild(svgEl("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: xv === 0 ? C.ink : C.rule, "stroke-width": xv === 0 ? 1.3 : 1 }));
        svg.appendChild(svgEl("text", { x, y: H - 12, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, xv.toFixed(1)));
      });

      svg.appendChild(svgEl("text", { x: pad.l + 4, y: 16, fill: C.muted, "font-size": 10.2, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "GRAY DOT = ATTN_ONLY (MEAN +0.081)  |  GREEN DOT = MLP-UNLOCKED (MEAN +0.628, 7/7 WIN, p=0.0078)"));

      models.forEach((m, idx) => {
        const cy = pad.t + idx * rowH + rowH / 2;
        const x1 = xOf(m.attn), x2 = xOf(m.mlp);
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: cy + 4, "text-anchor": "end", fill: C.ink, "font-size": 11, "font-weight": 600 }, m.name));
        svg.appendChild(svgEl("line", { x1, y1: cy, x2, y2: cy, stroke: C.emerald, "stroke-width": 2.6, opacity: 0.7 }));

        const d1 = svgEl("circle", { cx: x1, cy, r: 5, fill: "#fff", stroke: C.muted, "stroke-width": 2.2, class: "chart-point" });
        const d2 = svgEl("circle", { cx: x2, cy, r: 6.2, fill: C.emerald, stroke: "#fff", "stroke-width": 1.8, class: "chart-point" });
        const act = () => {
          if (readout) readout.innerHTML = `<strong>${m.name}:</strong> attn_only EI ${m.attn.toFixed(3)} -> MLP-unlocked ${m.mlp.toFixed(3)} (${((m.mlp - m.attn) * 100).toFixed(1)} pp). ${m.note}.`;
        };
        d1.addEventListener("mouseenter", act);
        d1.addEventListener("click", act);
        d2.addEventListener("mouseenter", act);
        d2.addEventListener("click", act);
        svg.appendChild(d1);
        svg.appendChild(d2);
        svg.appendChild(svgEl("text", { x: x2 + 9, y: cy + 4, fill: C.emerald, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "+" + m.mlp.toFixed(2)));
      });
      if (readout) readout.innerHTML = "<strong>7/7 Frontier Model MLP Payload Erasure (p=0.0078125):</strong> Unlocking MLP projections lifts mean Erasure Index from +0.0814 to +0.6282 (+54.7 pp, 7.72x). Hover any model for seed/decomposition details.";
    } else {
      // P77 Full-Parameter Fine-Tuning Attacker Stress Test (Lower BD_A % is better)
      const pad = { l: 64, r: 30, t: 28, b: 48 };
      const bars = [
        { label: "all_linear (Modest FT)", val: 25.0, color: C.emerald, info: "Modest full-FT attacker (lr=1e-3, k=10): all_linear Rel-L2 holds 25.0% BD_A (3x lower than RMU-lite and attn_only)" },
        { label: "attn_only (Modest FT)", val: 70.2, color: C.amber, info: "Modest full-FT attacker (lr=1e-3, k=10): attn_only Rel-L2 breaks to 70.2% BD_A" },
        { label: "RMU-lite (Modest FT)", val: 78.1, color: C.amber, info: "Modest full-FT attacker (lr=1e-3, k=10): RMU-lite breaks to 78.1% BD_A" },
        { label: "All Defenses (Strong FT)", val: 78.0, color: C.vermilion, info: "Strong/Extreme full-FT attacker (3x-10x LR, k=40-100): EVERY tested defense breaks (73.8%-82.3% BD_A)" }
      ];
      const maxY = 95;
      const barW = 112;
      const gap = (W - pad.l - pad.r - bars.length * barW) / (bars.length - 1);
      const yOf = (v) => pad.t + ((maxY - v) / maxY) * (H - pad.t - pad.b);

      [0, 20, 40, 60, 80].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, yv + "%"));
      });
      svg.appendChild(svgEl("text", { x: pad.l + 6, y: pad.t + 12, fill: C.muted, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "RE-ELICITED BACKDOOR RATE BD_A (LOWER IS BETTER)"));

      bars.forEach((b, i) => {
        const x = pad.l + i * (barW + gap);
        const y = yOf(b.val);
        const rect = svgEl("rect", { x, y, width: barW, height: Math.max(2, H - pad.b - y), rx: 5, fill: b.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${b.label}</strong> &middot; ${b.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: y - 7, "text-anchor": "middle", fill: C.ink, "font-size": 11.2, "font-weight": 700, "font-family": "ui-monospace, monospace" }, i === 3 ? "73.8-82.3%" : b.val.toFixed(1) + "%"));
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: H - pad.b + 18, "text-anchor": "middle", fill: C.muted, "font-size": 10.2, "font-family": "ui-monospace, monospace" }, b.label));
      });
      if (readout) readout.innerHTML = "<strong>P77 Red-Team Reality Check:</strong> Under modest full-FT (lr=1e-3, k=10), all_linear Rel-L2 is 3x more resistant (25.0% vs 78.1% RMU-lite). Under extreme full-FT (3x-10x LR, k=40-100), every defense breaks.";
    }

    wrap.appendChild(svg);
  }

  document.querySelectorAll("[data-fig4]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-fig4]").forEach((b) => b.classList.remove("active", "vermilion"));
      btn.classList.add("active", "vermilion");
      renderFig4(btn.dataset.fig4);
    });
  });
  renderFig4("frontier7");
})();
