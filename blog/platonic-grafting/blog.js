/* ==========================================================================
   Platonic Grafting & Angular Dilution Interactive Figures (Vanilla JS)
   Generous SVG box widths and padding so zero text ever clips or overflows.
   ========================================================================== */

(function () {
  "use strict";

  const C = {
    emerald: "#147A53",
    cobalt: "#1D5B9E",
    vermilion: "#C83E2B",
    amber: "#B86B14",
    ink: "#171717",
    ink2: "#3F3D37",
    muted: "#6E6A60",
    rule: "#E3DDD1",
    warm: "#F3EFE7"
  };

  /* 1. Reading progress + TOC highlight */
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

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /* ========================================================================
     FIGURE 1: Orthogonal Procrustes Alignment (W=760, generous box padding)
     ======================================================================== */
  const procModes = {
    forward: {
      donorTitle: "Dense-58M",
      donorSub: "Layer 12 (58.2M)",
      recipTitle: "LoopChess-1M",
      recipSub: "Loop r=8 (0.93M)",
      opLabel: "Q* = U V^T",
      opSub: "SLERP 0.4 | 0 grads",
      deltaText: "+66.82 Elo",
      deltaSub: "SPRT +5.06 H1 | +151.9 vs Haar",
      color: C.emerald,
      readout: "<span><strong>Forward Procrustes (300g):</strong> Rotating Dense-58M L12 into LoopChess-1M r8 adds +66.82 Elo [27.85, 103.73] with zero gradient updates.</span>"
    },
    reverse: {
      donorTitle: "LoopChess-50M",
      donorSub: "Loop r=8 (40.8M)",
      recipTitle: "Dense-58M",
      recipSub: "Layer 12 (58.2M)",
      opLabel: "Q*_rev = U V^T",
      opSub: "Reverse | 0 grads",
      deltaText: "+20.87 Elo",
      deltaSub: "+393.1 vs Haar control (z=9.34)",
      color: C.cobalt,
      readout: "<span><strong>Reverse Procrustes (400g):</strong> Once LoopChess-50M surpassed Dense-58M, grafting worked in reverse (+20.87 Elo over Dense-58M, +393.12 over random Haar).</span>"
    },
    haar: {
      donorTitle: "Donor State",
      donorSub: "Frozen h_donor",
      recipTitle: "Recipient State",
      recipSub: "Misaligned basis",
      opLabel: "Q_rand (Haar)",
      opSub: "Norm kept, axes broken",
      deltaText: "-85.0 / -372.3 Elo",
      deltaSub: "3-seed control | SPRT -4.81 H0",
      color: C.vermilion,
      readout: "<span><strong>Random Haar Control:</strong> Preserving exact L2 norm without semantic alignment collapses live play by -85.0 Elo (forward) and -372.3 Elo (reverse).</span>"
    }
  };

  function renderProcrustes(modeKey) {
    const wrap = document.getElementById("fig-procrustes");
    const readout = document.getElementById("fig-procrustes-readout");
    if (!wrap) return;
    wrap.innerHTML = "";

    const m = procModes[modeKey];
    const W = 760, H = 248;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Orthogonal Procrustes latent space alignment diagram" });

    // Donor box (x=20..220, width 200)
    svg.appendChild(svgEl("rect", { x: 20, y: 34, width: 200, height: 122, rx: 10, fill: C.warm, stroke: C.ink, "stroke-width": 1.3 }));
    svg.appendChild(svgEl("text", { x: 120, y: 62, "text-anchor": "middle", fill: C.ink, "font-size": 13.5, "font-weight": 700, "font-family": "Georgia, serif" }, m.donorTitle));
    svg.appendChild(svgEl("text", { x: 120, y: 80, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, m.donorSub));
    svg.appendChild(svgEl("line", { x1: 88, y1: 136, x2: 152, y2: 136, stroke: C.muted, "stroke-width": 1.2 }));
    svg.appendChild(svgEl("line", { x1: 120, y1: 102, x2: 120, y2: 144, stroke: C.muted, "stroke-width": 1.2 }));
    svg.appendChild(svgEl("line", { x1: 120, y1: 136, x2: 146, y2: 108, stroke: m.color, "stroke-width": 2.4 }));
    svg.appendChild(svgEl("circle", { cx: 146, cy: 108, r: 3.6, fill: m.color }));

    // Arrow 1
    svg.appendChild(svgEl("line", { x1: 220, y1: 95, x2: 266, y2: 95, stroke: m.color, "stroke-width": 2.2 }));
    svg.appendChild(svgEl("polygon", { points: "266,90 276,95 266,100", fill: m.color }));

    // Operator box (x=276..484, width 208)
    svg.appendChild(svgEl("rect", { x: 276, y: 46, width: 208, height: 98, rx: 10, fill: "#FFFFFF", stroke: m.color, "stroke-width": 2 }));
    svg.appendChild(svgEl("text", { x: 380, y: 80, "text-anchor": "middle", fill: m.color, "font-size": 13, "font-weight": 700, "font-family": "ui-monospace, monospace" }, m.opLabel));
    svg.appendChild(svgEl("text", { x: 380, y: 104, "text-anchor": "middle", fill: C.ink2, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, m.opSub));
    svg.appendChild(svgEl("text", { x: 380, y: 126, "text-anchor": "middle", fill: C.muted, "font-size": 9.5, "font-family": "ui-monospace, monospace" }, "err <= 9.6e-14"));

    // Arrow 2
    svg.appendChild(svgEl("line", { x1: 484, y1: 95, x2: 530, y2: 95, stroke: m.color, "stroke-width": 2.2 }));
    svg.appendChild(svgEl("polygon", { points: "530,90 540,95 530,100", fill: m.color }));

    // Recipient box (x=540..740, width 200)
    svg.appendChild(svgEl("rect", { x: 540, y: 34, width: 200, height: 122, rx: 10, fill: C.warm, stroke: C.ink, "stroke-width": 1.3 }));
    svg.appendChild(svgEl("text", { x: 640, y: 62, "text-anchor": "middle", fill: C.ink, "font-size": 13.5, "font-weight": 700, "font-family": "Georgia, serif" }, m.recipTitle));
    svg.appendChild(svgEl("text", { x: 640, y: 80, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, m.recipSub));
    svg.appendChild(svgEl("line", { x1: 608, y1: 136, x2: 672, y2: 136, stroke: C.muted, "stroke-width": 1.2 }));
    svg.appendChild(svgEl("line", { x1: 640, y1: 102, x2: 640, y2: 144, stroke: C.muted, "stroke-width": 1.2 }));
    if (modeKey === "haar") {
      svg.appendChild(svgEl("line", { x1: 640, y1: 136, x2: 612, y2: 112, stroke: C.vermilion, "stroke-width": 2.4, "stroke-dasharray": "4 3" }));
      svg.appendChild(svgEl("circle", { cx: 612, cy: 112, r: 3.6, fill: C.vermilion }));
    } else {
      svg.appendChild(svgEl("line", { x1: 640, y1: 136, x2: 666, y2: 109, stroke: m.color, "stroke-width": 2.4 }));
      svg.appendChild(svgEl("circle", { cx: 666, cy: 109, r: 3.6, fill: m.color }));
    }

    // Bottom outcome banner (x=150..610, width 460)
    svg.appendChild(svgEl("rect", { x: 150, y: 178, width: 460, height: 52, rx: 8, fill: "#FFFFFF", stroke: m.color, "stroke-width": 1.5 }));
    svg.appendChild(svgEl("text", { x: 380, y: 201, "text-anchor": "middle", fill: m.color, "font-size": 14, "font-weight": 700, "font-family": "Georgia, serif" }, "Strict-FIDE Outcome: " + m.deltaText));
    svg.appendChild(svgEl("text", { x: 380, y: 219, "text-anchor": "middle", fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, m.deltaSub));

    wrap.appendChild(svg);
    if (readout) readout.innerHTML = m.readout;
  }

  document.querySelectorAll("[data-proc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-proc]").forEach((b) => b.classList.remove("active", "emerald"));
      btn.classList.add("active", "emerald");
      renderProcrustes(btn.dataset.proc);
    });
  });
  renderProcrustes("forward");

  /* ========================================================================
     FIGURE 2: Natural Self-Gating Visual (Confident vs Uncertain Boards)
     ======================================================================== */
  (function renderSelfGate() {
    const wrap = document.getElementById("fig-selfgate");
    if (!wrap) return;
    const W = 760, H = 175;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Self-gating override rate on confident versus uncertain boards" });

    const rows = [
      { label: "Confident Boards", pct: 4.26, note: "95.7% kept native move", color: C.cobalt, y: 44 },
      { label: "Uncertain Boards", pct: 35.82, note: "8.4x higher override rate", color: C.emerald, y: 108 }
    ];

    const barX = 185, maxW = 370;
    rows.forEach((r) => {
      svg.appendChild(svgEl("text", { x: barX - 14, y: r.y + 18, "text-anchor": "end", fill: C.ink, "font-size": 12.5, "font-weight": 700, "font-family": "Georgia, serif" }, r.label));
      svg.appendChild(svgEl("rect", { x: barX, y: r.y, width: maxW, height: 28, rx: 6, fill: C.warm, stroke: C.rule, "stroke-width": 1 }));
      const w = (r.pct / 45) * maxW;
      svg.appendChild(svgEl("rect", { x: barX, y: r.y, width: w, height: 28, rx: 6, fill: r.color, opacity: 0.9 }));
      svg.appendChild(svgEl("text", { x: barX + w + 10, y: r.y + 18, fill: r.color, "font-size": 12, "font-weight": 700, "font-family": "ui-monospace, monospace" }, r.pct.toFixed(1) + "%"));
      svg.appendChild(svgEl("text", { x: barX + maxW + 14, y: r.y + 18, fill: C.muted, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, r.note));
    });

    wrap.appendChild(svg);
  })();

  /* ========================================================================
     FIGURE 3: Interactive Pre-RMSNorm Angular Dilution Explorer
     ======================================================================== */
  const slider = document.getElementById("dilution-slider");
  const kValEl = document.getElementById("dilution-k-val");

  function renderDilution(selectedK) {
    const wrap = document.getElementById("fig-dilution");
    const readout = document.getElementById("fig-dilution-readout");
    if (!wrap) return;
    wrap.innerHTML = "";
    if (kValEl) kValEl.textContent = String(selectedK);

    const W = 760, H = 280;
    const pad = { l: 68, r: 30, t: 28, b: 48 };
    const loops = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const tau = 6.49;
    const theta0 = 0.271;
    const pts = loops.map((k) => ({
      k,
      theta: theta0 * Math.pow(0.5, k / tau),
      nativeGrowth: 1 + (4.96 - 1) * (k / 8),
      deltaGrowth: 1 + (2.20 - 1) * (k / 8)
    }));

    const xOf = (k) => pad.l + (k / 8) * (W - pad.l - pad.r);
    const yOf = (t) => pad.t + ((0.30 - t) / 0.22) * (H - pad.t - pad.b);

    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Pre-RMSNorm angular dilution across remaining loops" });

    [0.10, 0.15, 0.20, 0.25, 0.30].forEach((yv) => {
      const y = yOf(yv);
      svg.appendChild(svgEl("line", { x1: pad.l, y1: y, x2: W - pad.r, y2: y, stroke: C.rule, "stroke-width": 1 }));
      svg.appendChild(svgEl("text", { x: pad.l - 10, y: y + 4, "text-anchor": "end", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, yv.toFixed(2) + " rad"));
    });

    svg.appendChild(svgEl("rect", { x: xOf(3.5), y: pad.t, width: xOf(4.5) - xOf(3.5), height: H - pad.t - pad.b, fill: C.emerald, opacity: 0.11 }));
    svg.appendChild(svgEl("text", { x: xOf(4), y: pad.t + 14, "text-anchor": "middle", fill: C.emerald, "font-size": 10.5, "font-weight": 700, "font-family": "ui-monospace, monospace" }, "Sweet Spot (k=4)"));

    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(p.k).toFixed(1)} ${yOf(p.theta).toFixed(1)}`).join(" ");
    svg.appendChild(svgEl("path", { d, fill: "none", stroke: C.cobalt, "stroke-width": 2.8 }));

    const activePt = pts[selectedK];
    svg.appendChild(svgEl("line", { x1: xOf(selectedK), y1: pad.t, x2: xOf(selectedK), y2: H - pad.b, stroke: selectedK === 4 ? C.emerald : C.amber, "stroke-width": 1.6, "stroke-dasharray": "4 3" }));

    pts.forEach((p) => {
      const x = xOf(p.k), y = yOf(p.theta);
      svg.appendChild(svgEl("text", { x, y: H - pad.b + 18, "text-anchor": "middle", fill: p.k === selectedK ? C.ink : C.muted, "font-size": 11, "font-weight": p.k === selectedK ? 700 : 400, "font-family": "ui-monospace, monospace" }, "+" + p.k));
      const isSel = p.k === selectedK;
      const dot = svgEl("circle", {
        cx: x,
        cy: y,
        r: isSel ? 7.2 : 4.6,
        fill: isSel ? (p.k === 4 ? C.emerald : C.amber) : "#FFFFFF",
        stroke: isSel ? C.ink : C.cobalt,
        "stroke-width": isSel ? 2.2 : 2.1,
        class: "chart-point"
      });
      dot.addEventListener("click", () => {
        if (slider) slider.value = String(p.k);
        renderDilution(p.k);
      });
      svg.appendChild(dot);
    });

    svg.appendChild(svgEl("text", { x: (pad.l + W - pad.r) / 2, y: H - 8, "text-anchor": "middle", fill: C.muted, "font-size": 11, "font-family": "ui-monospace, monospace" }, "Remaining Loops After Splicing (k)"));
    wrap.appendChild(svg);

    let zoneNote = "Optimal balance of integration compute and signal strength.";
    if (selectedK <= 2) zoneNote = "Too late: coda has too few loops to integrate the foreign state.";
    else if (selectedK >= 6) zoneNote = "Too early: native residual norm washes out the injected angle.";

    if (readout) {
      readout.innerHTML = `<span><strong>k = +${selectedK} loops left:</strong> &theta; &approx; <strong>${activePt.theta.toFixed(3)} rad</strong> &middot; native ~${activePt.nativeGrowth.toFixed(2)}x vs graft ~${activePt.deltaGrowth.toFixed(2)}x &middot; ${zoneNote}</span>`;
    }
  }

  if (slider) {
    slider.addEventListener("input", () => renderDilution(Number(slider.value)));
  }
  renderDilution(4);

  /* ========================================================================
     FIGURE 4: 7-Architecture Star-Topology Platonic Hub Diagram
     ======================================================================== */
  (function renderStarHub() {
    const wrap = document.getElementById("fig-star");
    if (!wrap) return;
    const W = 760, H = 225;
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "7-architecture star topology Platonic hub diagram" });

    const cx = 380, cy = 112;
    const nodes = [
      { label: "Dense-58M", x: 115, y: 42 },
      { label: "Loop-50M", x: 115, y: 112 },
      { label: "Loop-50M-PLN", x: 115, y: 182 },
      { label: "Loop-1M", x: 645, y: 42 },
      { label: "1/R Loop-1M", x: 645, y: 112 },
      { label: "ArLoop / Ouro", x: 645, y: 182 }
    ];

    nodes.forEach((n) => {
      svg.appendChild(svgEl("line", { x1: n.x, y1: n.y, x2: cx, y2: cy, stroke: C.cobalt, "stroke-width": 1.6, "stroke-dasharray": "4 3" }));
      svg.appendChild(svgEl("rect", { x: n.x - 68, y: n.y - 18, width: 136, height: 36, rx: 8, fill: C.warm, stroke: C.ink, "stroke-width": 1.2 }));
      svg.appendChild(svgEl("text", { x: n.x, y: n.y + 4, "text-anchor": "middle", fill: C.ink, "font-size": 11, "font-weight": 700, "font-family": "ui-monospace, monospace" }, n.label));
    });

    svg.appendChild(svgEl("rect", { x: cx - 102, y: cy - 42, width: 204, height: 84, rx: 12, fill: "#FFFFFF", stroke: C.emerald, "stroke-width": 2.2 }));
    svg.appendChild(svgEl("text", { x: cx, y: cy - 12, "text-anchor": "middle", fill: C.emerald, "font-size": 13, "font-weight": 700, "font-family": "Georgia, serif" }, "Canonical Hub"));
    svg.appendChild(svgEl("text", { x: cx, y: cy + 8, "text-anchor": "middle", fill: C.ink2, "font-size": 10.5, "font-family": "ui-monospace, monospace" }, "7 maps (vs 42 pairs)"));
    svg.appendChild(svgEl("text", { x: cx, y: cy + 26, "text-anchor": "middle", fill: C.muted, "font-size": 10, "font-family": "ui-monospace, monospace" }, "91.3% R^2 | 0.888 AUROC"));

    wrap.appendChild(svg);
  })();
})();
