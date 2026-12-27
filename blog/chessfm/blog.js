/* ==========================================================================
   ChessFM / LoopChess Interactive Figures (Vanilla JS, Zero Dependencies)
   All numbers verified against chess-fm/README.md and docs/BENCHMARKS.md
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
     FIGURE 1: Interactive Strict-FIDE Search Scaling (0.93M vs 40.8M vs 58.2M)
     ======================================================================== */
  const fig1Data = {
    loop1m: {
      name: "LoopChess-1M (0.93M, 3.7 MB)",
      color: C.emerald,
      points: [
        { nodes: 1, elo: 2025.05, detail: "N=1 zero-search | 2,025.05 SF-17.1 Elo | 0.93M params, standalone inference" },
        { nodes: 32, elo: 2374.05, detail: "MCTS-32 | 2,374.05 Elo (+349.00, z=8.61) | closes 78% of the 44x parameter gap" },
        { nodes: 256, elo: 2726.43, detail: "MCTS-256 | 2,726.43 Elo (+701.38, z=16.64) | 90.0% vs SF-2400, 72.5% vs SF-2600" },
        { nodes: 512, elo: 2860.33, detail: "MCTS-512 (120g pooled) | 2,860.33 Elo | 87.5% vs SF-2600, 42.5% vs SF-2800" },
        { nodes: 1024, elo: 2914.14, detail: "MCTS-1024 (80g pooled) | 2,914.14 Elo | 51.25% vs SF-3000" },
        { nodes: 2048, elo: 3058.86, detail: "MCTS-2048 (20g) | 3,058.86 Elo [2,975.85, 3,187.92] | 80.0% vs SF-2800, 60.0% vs SF-3000" }
      ]
    },
    loop50m: {
      name: "LoopChess-50M (40.8M, -29.9% params)",
      color: C.cobalt,
      points: [
        { nodes: 1, elo: 2472.56, detail: "N=1 zero-search | 2,472.56 Elo (+136.70 vs Dense-58M, p=0.00076) | 61.25% vs SF-2600" },
        { nodes: 32, elo: 2677.35, detail: "MCTS-32 | 2,677.35 Elo (+38.58 vs Dense-58M; 200g direct H2H +38.37, p=0.0386)" },
        { nodes: 256, elo: 2931.48, detail: "MCTS-256 | 2,931.48 Elo (Base 80g sealed: 2,940.33, 37.5% vs SF-3190)" }
      ]
    },
    dense58m: {
      name: "Dense-58M (58.2M baseline)",
      color: C.amber,
      points: [
        { nodes: 1, elo: 2335.86, detail: "N=1 zero-search (apples-to-apples ladder) | 2,335.86 Elo (160g original pool: 2,401.14)" },
        { nodes: 32, elo: 2638.77, detail: "MCTS-32 | 2,638.77 Elo | trailed LoopChess-50M by -38.37 Elo in 200g direct H2H" },
        { nodes: 256, elo: 2892.18, detail: "MCTS-256 (80g sealed) | 2,892.18 Elo [2,831.73, 2,952.57] | 50.0% vs SF-2800, 25.0% vs SF-3190" }
      ]
    }
  };

  function renderFig1(mode) {
    const wrap = document.getElementById("fig1-chart");
    const readout = document.getElementById("fig1-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const W = 740, H = 310;
    const pad = { l: 62, r: 28, t: 24, b: 46 };
    const xTicks = [1, 32, 256, 512, 1024, 2048];
    const minLog = 0, maxLog = Math.log2(2048);
    const minY = mode === "with-v1" ? 200 : 1900;
    const maxY = 3200;

    const xOf = (n) => pad.l + ((Math.log2(n) - minLog) / (maxLog - minLog)) * (W - pad.l - pad.r);
    const yOf = (e) => pad.t + ((maxY - e) / (maxY - minY)) * (H - pad.t - pad.b);

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Strict-FIDE Stockfish 17.1 Elo scaling by MCTS nodes" });

    const ySteps = mode === "with-v1" ? [500, 1000, 1500, 2000, 2500, 3000] : [2000, 2200, 2400, 2600, 2800, 3000, 3200];
    ySteps.forEach((yv) => {
      const y = yOf(yv);
      svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1, "stroke-dasharray": yv === 3000 ? "4 4" : "" }));
      svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, String(yv)));
    });

    if (yOf(3000) > pad.t && yOf(3000) < H - pad.b) {
      svg.appendChild(svgEl("text", { x: W - pad.r - 4, y: yOf(3000) - 6, "text-anchor": "end", fill: C.emerald, "font-size": 10, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "3,000 ELO MARKER"));
    }

    xTicks.forEach((n) => {
      const x = xOf(n);
      svg.appendChild(svgEl("line", { x1: x, y1: H - pad.b, x2: x, y2: H - pad.b + 5, stroke: C.muted, "stroke-width": 1 }));
      svg.appendChild(svgEl("text", { x: x, y: H - pad.b + 18, "text-anchor": "middle", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, n === 1 ? "N=1" : "M" + n));
    });

    svg.appendChild(svgEl("text", { x: (pad.l + W - pad.r) / 2, y: H - 8, "text-anchor": "middle", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, "MCTS Node Budget (log2 scale)"));

    if (mode === "with-v1") {
      const yv1 = yOf(338.7);
      svg.appendChild(svgEl("line", { x1: pad.l, y1: yv1, x2: W - pad.r, y2: yv1, stroke: C.vermilion, "stroke-width": 1.5, "stroke-dasharray": "5 4" }));
      svg.appendChild(svgEl("text", { x: pad.l + 8, y: yv1 - 6, fill: C.vermilion, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "Act 1 (Qwen3-4B text CoT): 338.7 Elo"));
    }

    const keys = mode === "1m-only" ? ["loop1m"] : ["dense58m", "loop50m", "loop1m"];
    keys.forEach((k) => {
      const s = fig1Data[k];
      const d = s.points.map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(p.nodes).toFixed(1)} ${yOf(p.elo).toFixed(1)}`).join(" ");
      svg.appendChild(svgEl("path", { d, fill: "none", stroke: s.color, "stroke-width": k === "loop1m" ? 2.8 : 2.2 }));

      s.points.forEach((p) => {
        const cx = xOf(p.nodes), cy = yOf(p.elo);
        const dot = svgEl("circle", { cx, cy, r: k === "loop1m" ? 5.5 : 4.8, fill: "#fff", stroke: s.color, "stroke-width": 2.4, class: "chart-point" });
        const activate = () => {
          if (readout) readout.innerHTML = `<strong>${s.name}</strong> &middot; ${p.detail}`;
        };
        dot.addEventListener("mouseenter", activate);
        dot.addEventListener("click", activate);
        svg.appendChild(dot);

        if ((k === "loop1m" && (p.nodes === 1 || p.nodes === 2048)) || (k === "loop50m" && p.nodes === 1)) {
          const dy = k === "loop50m" ? -10 : (p.nodes === 2048 ? -10 : 17);
          const anchor = p.nodes === 2048 ? "end" : "start";
          svg.appendChild(svgEl("text", { x: cx + (p.nodes === 2048 ? -2 : 4), y: cy + dy, "text-anchor": anchor, fill: s.color, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, Math.round(p.elo).toLocaleString()));
        }
      });
    });

    wrap.appendChild(svg);
  }

  document.querySelectorAll("[data-fig1]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-fig1]").forEach((b) => b.classList.remove("active", "emerald"));
      btn.classList.add("active", "emerald");
      renderFig1(btn.dataset.fig1);
    });
  });
  renderFig1("all");

  /* ========================================================================
     FIGURE 2: Depth Extrapolation & 1/R Fixed-Point Stability
     ======================================================================== */
  function renderFig2(mode) {
    const wrap = document.getElementById("fig2-chart");
    const readout = document.getElementById("fig2-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const W = 740, H = 300;
    const pad = { l: 62, r: 30, t: 24, b: 46 };
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Depth extrapolation and 1/R fixed point" });

    if (mode === "1m-live") {
      const xVals = [8, 32, 64, 128];
      const xLabels = ["R=8 (1x)", "R=32 (4x)", "R=64 (8x)", "R=128 (16x)"];
      const minY = 1480, maxY = 1860;
      const xOf = (i) => pad.l + (i / (xVals.length - 1)) * (W - pad.l - pad.r);
      const yOf = (e) => pad.t + ((maxY - e) / (maxY - minY)) * (H - pad.t - pad.b);

      [1500, 1600, 1700, 1800].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, String(yv)));
      });

      xLabels.forEach((lbl, i) => {
        const x = xOf(i);
        svg.appendChild(svgEl("text", { x, y: H - pad.b + 18, "text-anchor": "middle", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, lbl));
      });

      const series = [
        {
          name: "1/R Loop-mUP",
          color: C.emerald,
          pts: [
            { i: 0, y: 1773.02, info: "R=8 (1x train depth): 1,773.02 Elo" },
            { i: 1, y: 1785.34, info: "R=32 (4x depth): 1,785.34 Elo (+12.32, flat fixed point)" },
            { i: 2, y: 1789.47, info: "R=64 (8x depth): 1,789.47 Elo (+16.45, flat fixed point)" },
            { i: 3, y: 1748.55, info: "R=128 (16x depth): 1,748.55 Elo (p=0.604 vs R=8, zero collapse)" }
          ]
        },
        {
          name: "ouro_halt (baseline)",
          color: C.amber,
          pts: [
            { i: 0, y: 1773.02, info: "R=8 reference anchor" },
            { i: 1, y: 1624.73, info: "R=32 (4x depth): -148.29 Elo collapse (p=0.00356; 1/R interaction +160.61, p=0.0209)" }
          ]
        },
        {
          name: "arloop (baseline)",
          color: C.vermilion,
          pts: [
            { i: 0, y: 1773.02, info: "R=8 reference anchor" },
            { i: 1, y: 1557.09, info: "R=32 (4x depth): -215.93 Elo collapse (p=2.44e-5; 1/R interaction +228.25, p=0.00195)" }
          ]
        }
      ];

      series.forEach((s) => {
        const d = s.pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${xOf(p.i).toFixed(1)} ${yOf(p.y).toFixed(1)}`).join(" ");
        svg.appendChild(svgEl("path", { d, fill: "none", stroke: s.color, "stroke-width": s.color === C.emerald ? 2.8 : 2.1, "stroke-dasharray": s.color === C.emerald ? "" : "5 4" }));
        s.pts.forEach((p) => {
          const dot = svgEl("circle", { cx: xOf(p.i), cy: yOf(p.y), r: 5.5, fill: "#fff", stroke: s.color, "stroke-width": 2.4, class: "chart-point" });
          const act = () => { if (readout) readout.innerHTML = `<strong>${s.name}</strong> &middot; ${p.info}`; };
          dot.addEventListener("mouseenter", act);
          dot.addEventListener("click", act);
          svg.appendChild(dot);
        });
      });

      svg.appendChild(svgEl("text", { x: xOf(3), y: yOf(1748.55) - 12, "text-anchor": "end", fill: C.emerald, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "1/R Loop-mUP: flat to 16x"));
      svg.appendChild(svgEl("text", { x: xOf(1) + 10, y: yOf(1624.73) + 4, fill: C.amber, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "ouro_halt: -148.3 Elo"));
      svg.appendChild(svgEl("text", { x: xOf(1) + 10, y: yOf(1557.09) + 4, fill: C.vermilion, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "arloop: -215.9 Elo"));
      if (readout) readout.innerHTML = "<strong>960 Paired Games:</strong> Scaling recurrent updates by 1/R keeps playing strength flat all the way to R=128 (16x training depth), while standard baselines collapse at 4x.";
    } else {
      const bars = [
        { label: "40.8M R=4", val: 2419.48, color: C.cobalt, info: "40.8M LoopChess at R=4: 2,419.48 Elo (40.0% vs SF-2600)" },
        { label: "40.8M R=8 (train)", val: 2472.56, color: C.emerald, info: "40.8M LoopChess at training depth R=8: 2,472.56 Elo (+53.08, 61.25% vs SF-2600)" },
        { label: "40.8M R=16", val: 2405.57, color: C.vermilion, info: "40.8M LoopChess at R=16: 2,405.57 Elo (-66.99 drop past training depth)" },
        { label: "0.93M R=4", val: 1997.22, color: C.cobalt, info: "0.93M LoopChess at R=4: 1,997.22 Elo" },
        { label: "0.93M R=8 (train)", val: 2025.05, color: C.emerald, info: "0.93M LoopChess at training depth R=8: 2,025.05 Elo (+27.83)" },
        { label: "0.93M R=16", val: 1969.37, color: C.vermilion, info: "0.93M LoopChess at R=16: 1,969.37 Elo (-55.68 drop; pooled 1,200g curvature -103.71, p=0.0392)" }
      ];
      const minY = 1900, maxY = 2550;
      const barW = 74;
      const gap = (W - pad.l - pad.r - bars.length * barW) / (bars.length - 1);
      const yOf = (v) => pad.t + ((maxY - v) / (maxY - minY)) * (H - pad.t - pad.b);

      [1950, 2100, 2250, 2400, 2550].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, String(yv)));
      });

      bars.forEach((b, i) => {
        const x = pad.l + i * (barW + gap);
        const y = yOf(b.val);
        const h = H - pad.b - y;
        const rect = svgEl("rect", { x, y, width: barW, height: Math.max(2, h), rx: 4, fill: b.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${b.label}</strong> &middot; ${b.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: y - 6, "text-anchor": "middle", fill: C.ink, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, Math.round(b.val).toLocaleString()));
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: H - pad.b + 16, "text-anchor": "middle", fill: C.muted, "font-size": 9.5, "font-family": "ui-monospace, monospace" }, b.label.replace(" (train)", "")));
      });
      if (readout) readout.innerHTML = "<strong>1,200 Paired Games (p=0.0392):</strong> Standard looped models peak at their training depth (R=8) and degrade at R=16. Adding 1/R scaling at 40.8M holds puzzle accuracy flat out to R=64 (71.84% -> 72.06%).";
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
  renderFig2("1m-live");

  /* ========================================================================
     FIGURE 3: Zero-Gradient Live Grafting & Residual Norm Angular Dilution
     ======================================================================== */
  function renderFig3(mode) {
    const wrap = document.getElementById("fig3-chart");
    const readout = document.getElementById("fig3-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const W = 740, H = 290;
    const pad = { l: 195, r: 58, t: 24, b: 36 };
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Zero-gradient live grafting and angular dilution" });

    if (mode === "grafting") {
      const items = [
        { label: "58M -> 0.93M (Procrustes)", delta: 66.82, color: C.emerald, info: "Dense-58M L12 -> Loop-1M r8 (SLERP a=0.4, 0 grads): +66.82 Elo [27.85, 103.73], SPRT +5.06 H1" },
        { label: "58M -> 0.93M (Entropy-Gated)", delta: 48.96, color: C.cobalt, info: "Entropy-gated Procrustes (100g): +48.96 Elo (+134.00 vs random rotation, p=0.00105)" },
        { label: "58M -> 40.8M (Pooled, 200g)", delta: 38.37, color: C.emerald, info: "Dense-58M -> Loop-50M live (200g): +38.37 Elo [+3.43, +74.06], p=0.0455" },
        { label: "Reverse (40.8M -> 58M)", delta: 20.87, color: C.cobalt, info: "Loop-50M r8 -> Dense-58M L12 (200g): +20.87 Elo vs Dense (+393.12 vs random rotation, z=9.34)" },
        { label: "Forward Random Control", delta: -85.04, color: C.vermilion, info: "3-seed random orthogonal Haar control (100g): -85.04 Elo, SPRT -4.81 H0" },
        { label: "Reverse Random Control", delta: -372.25, color: C.vermilion, info: "Reverse random orthogonal control on Dense-58M (100g): -372.25 Elo" }
      ];
      const minX = -400, maxX = 100;
      const xOf = (v) => pad.l + ((v - minX) / (maxX - minX)) * (W - pad.l - pad.r);
      const zeroX = xOf(0);
      const rowH = (H - pad.t - pad.b) / items.length;

      svg.appendChild(svgEl("line", { x1: zeroX, y1: pad.t - 6, x2: zeroX, y2: H - pad.b + 4, stroke: C.ink, "stroke-width": 1.4 }));
      [-300, -200, -100, 0, 50, 100].forEach((xv) => {
        const x = xOf(xv);
        svg.appendChild(svgEl("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x, y: H - 12, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, (xv > 0 ? "+" : "") + xv));
      });

      items.forEach((it, idx) => {
        const cy = pad.t + idx * rowH + rowH / 2;
        const x1 = Math.min(zeroX, xOf(it.delta));
        const bw = Math.abs(xOf(it.delta) - zeroX);
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: cy + 4, "text-anchor": "end", fill: C.ink, "font-size": 11, "font-weight": 600 }, it.label));
        const rect = svgEl("rect", { x: x1, y: cy - 10, width: Math.max(3, bw), height: 20, rx: 3, fill: it.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${it.label}</strong> &middot; ${it.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);

        const lx = it.delta >= 0 ? xOf(it.delta) + 6 : xOf(it.delta) - 6;
        const anc = it.delta >= 0 ? "start" : "end";
        svg.appendChild(svgEl("text", { x: lx, y: cy + 4, "text-anchor": anc, fill: it.color, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, (it.delta > 0 ? "+" : "") + it.delta.toFixed(1)));
      });
      if (readout) readout.innerHTML = "<strong>Zero-Gradient Live Elo:</strong> A single orthogonal rotation transfers board understanding across a 62.7x size gap (+66.8 Elo) and in reverse (+393.1 Elo over random rotation).";
    } else {
      const p2 = { l: 64, r: 30, t: 26, b: 46 };
      const loops = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      const tau = 6.49;
      const theta0 = 0.271;
      const pts = loops.map((k) => ({ k, theta: theta0 * Math.pow(0.5, k / tau) }));
      const xOf = (k) => p2.l + (k / 8) * (W - p2.l - p2.r);
      const yOf = (t) => p2.t + ((0.30 - t) / 0.22) * (H - p2.t - p2.b);

      [0.10, 0.15, 0.20, 0.25, 0.30].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: p2.l, y1: y, x2: W - p2.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: p2.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, yv.toFixed(2) + " rad"));
      });

      svg.appendChild(svgEl("rect", { x: xOf(3.5), y: p2.t, width: xOf(4.5) - xOf(3.5), height: H - p2.t - p2.b, fill: C.emerald, opacity: 0.10 }));
      svg.appendChild(svgEl("text", { x: xOf(4), y: p2.t + 14, "text-anchor": "middle", fill: C.emerald, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "Sweet spot: 4 loops left"));

      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(p.k).toFixed(1)} ${yOf(p.theta).toFixed(1)}`).join(" ");
      svg.appendChild(svgEl("path", { d, fill: "none", stroke: C.cobalt, "stroke-width": 2.8 }));

      pts.forEach((p) => {
        const x = xOf(p.k), y = yOf(p.theta);
        svg.appendChild(svgEl("text", { x, y: H - p2.b + 18, "text-anchor": "middle", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, "+" + p.k));
        const dot = svgEl("circle", { cx: x, cy: y, r: p.k === 4 ? 6.5 : 4.8, fill: p.k === 4 ? C.emerald : "#fff", stroke: p.k === 4 ? C.emerald : C.cobalt, "stroke-width": 2.3, class: "chart-point" });
        const act = () => {
          if (readout) readout.innerHTML = `<strong>+${p.k} loops after graft:</strong> angular perturbation &theta; &approx; ${p.theta.toFixed(3)} rad (half-life 6.49 loops, R&sup2; = 0.910; native norm grows 4.96x vs graft delta 2.20x).`;
        };
        dot.addEventListener("mouseenter", act);
        dot.addEventListener("click", act);
        svg.appendChild(dot);
      });

      svg.appendChild(svgEl("text", { x: (p2.l + W - p2.r) / 2, y: H - 8, "text-anchor": "middle", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, "Remaining Loops After Splicing Hidden State"));
      if (readout) readout.innerHTML = "<strong>Pre-RMSNorm Angular Dilution (R&sup2; = 0.910):</strong> Native residual norm grows 4.96x vs graft delta 2.20x, diluting &theta; from 0.271 to 0.117 rad. Splicing at 4 loops remaining hits the sweet spot.";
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
  renderFig3("grafting");

  /* ========================================================================
     FIGURE 4: Selective Search Monitors vs. Iso-FLOP Grid
     ======================================================================== */
  function renderFig4(mode) {
    const wrap = document.getElementById("fig4-chart");
    const readout = document.getElementById("fig4-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const W = 740, H = 285;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Selective search monitors and Iso-FLOP comparison" });

    if (mode === "recall") {
      const pad = { l: 215, r: 58, t: 24, b: 36 };
      const rows = [
        { label: "Cross-Model vs Random (400g)", delta: 88.74, color: C.emerald, info: "1M cross-model disagreement monitor vs random-rotation control: +88.74 Elo (p<=0.00028)" },
        { label: "Cross-Model vs Uniform-8 (400g)", delta: 63.23, color: C.emerald, info: "1M cross-model monitor vs Uniform MCTS-8: +63.23 Elo [+10.43, +119.11] using 3.58% fewer nodes" },
        { label: "Cross-Model vs Entropy (200g)", delta: 50.74, color: C.cobalt, info: "1M cross-model monitor vs Entropy monitor: +50.74 Elo (p<=0.00402)" },
        { label: "Single-Model vs Random (400g)", delta: 27.85, color: C.amber, info: "Single-model value-swing monitor vs random escalation: +27.85 Elo (shrank from +123 in small pilot)" },
        { label: "Single-Model vs Always-16 (400g)", delta: -20.87, color: C.vermilion, info: "Single-model monitor LOSES to Always-MCTS-16 by -20.87 Elo while spending +19.3% more FLOPs (recall 46.6% too low)" },
        { label: "50M Cross-Model vs Uniform-8", delta: -56.07, color: C.vermilion, info: "At 50M, student approaches teacher (AUROC drops 0.704 -> 0.635), so uniform shallow search wins (-56.07 Elo)" }
      ];
      const minX = -80, maxX = 110;
      const xOf = (v) => pad.l + ((v - minX) / (maxX - minX)) * (W - pad.l - pad.r);
      const zeroX = xOf(0);
      const rowH = (H - pad.t - pad.b) / rows.length;

      svg.appendChild(svgEl("line", { x1: zeroX, y1: pad.t - 6, x2: zeroX, y2: H - pad.b + 4, stroke: C.ink, "stroke-width": 1.4 }));
      [-60, -30, 0, 30, 60, 90].forEach((xv) => {
        const x = xOf(xv);
        svg.appendChild(svgEl("line", { x1: x, y1: pad.t, x2: x, y2: H - pad.b, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x, y: H - 12, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, (xv > 0 ? "+" : "") + xv));
      });

      rows.forEach((r, idx) => {
        const cy = pad.t + idx * rowH + rowH / 2;
        const x1 = Math.min(zeroX, xOf(r.delta));
        const bw = Math.abs(xOf(r.delta) - zeroX);
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: cy + 4, "text-anchor": "end", fill: C.ink, "font-size": 10.8, "font-weight": 600 }, r.label));
        const rect = svgEl("rect", { x: x1, y: cy - 10, width: Math.max(3, bw), height: 20, rx: 3, fill: r.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${r.label}</strong> &middot; ${r.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);
        const lx = r.delta >= 0 ? xOf(r.delta) + 6 : xOf(r.delta) - 6;
        const anc = r.delta >= 0 ? "start" : "end";
        svg.appendChild(svgEl("text", { x: lx, y: cy + 4, "text-anchor": anc, fill: r.color, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, (r.delta > 0 ? "+" : "") + r.delta.toFixed(1)));
      });
      if (readout) readout.innerHTML = "<strong>Selective Compute Monitors:</strong> Single-model uncertainty loses to uniform shallow search (-20.9 Elo); cross-model disagreement wins cleanly at 1M (+63.2 Elo) until the teacher gap closes at 50M.";
    } else {
      const pad = { l: 64, r: 30, t: 24, b: 46 };
      const bars = [
        { label: "R=2, N=16 (Wide)", val: 1989.78, color: C.vermilion, info: "Shallow loops (R=2) + wider tree search (N=16): 1,989.78 Elo (higher FLOPs, weaker play)" },
        { label: "R=8, N=1 (Deep)", val: 2103.03, color: C.cobalt, info: "Deep loops (R=8) + zero search (N=1): 2,103.03 Elo (+113.25 over R=2,N=16 at far fewer FLOPs)" },
        { label: "R=8, N=4 (Sweet Spot)", val: 2261.24, color: C.emerald, info: "Deep loops (R=8) + light search (N=4): 2,261.24 Elo (+271.46 over R=2,N=16, p=1.49e-4, at -20.9% FLOPs)" },
        { label: "R=8, N=64", val: 2429.12, color: C.cobalt, info: "Deep loops (R=8) + MCTS-64: 2,429.12 Elo" }
      ];
      const minY = 1850, maxY = 2500;
      const barW = 110;
      const gap = (W - pad.l - pad.r - bars.length * barW) / (bars.length - 1);
      const yOf = (v) => pad.t + ((maxY - v) / (maxY - minY)) * (H - pad.t - pad.b);

      [1900, 2050, 2200, 2350, 2500].forEach((yv) => {
        const y = yOf(yv);
        svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
        svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, String(yv)));
      });

      bars.forEach((b, i) => {
        const x = pad.l + i * (barW + gap);
        const y = yOf(b.val);
        const rect = svgEl("rect", { x, y, width: barW, height: Math.max(2, H - pad.b - y), rx: 5, fill: b.color, opacity: 0.88, class: "chart-point" });
        const act = () => { if (readout) readout.innerHTML = `<strong>${b.label}</strong> &middot; ${b.info}`; };
        rect.addEventListener("mouseenter", act);
        rect.addEventListener("click", act);
        svg.appendChild(rect);
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: y - 7, "text-anchor": "middle", fill: C.ink, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, Math.round(b.val).toLocaleString()));
        svg.appendChild(svgEl("text", { x: x + barW / 2, y: H - pad.b + 18, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, b.label));
      });
      if (readout) readout.innerHTML = "<strong>1,680-Game Iso-FLOP Grid:</strong> Deeper latent loops beat wide shallow tree search decisively. (R=8, N=4) beats (R=2, N=16) by +271.5 Elo while spending 20.9% fewer FLOPs.";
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
  renderFig4("recall");
})();
