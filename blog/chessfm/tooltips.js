/* Viewport-clamped hover + mobile tap tooltip popover for .term[data-tip] */
(function () {
  "use strict";
  if (typeof document === "undefined") return;

  const pop = document.createElement("div");
  pop.className = "term-popover";
  pop.setAttribute("role", "tooltip");
  pop.style.cssText =
    "position:fixed;z-index:9999;max-width:290px;padding:9px 12px;border-radius:8px;" +
    "background:#171717;color:#FAF9F6;font-family:-apple-system,BlinkMacSystemFont,sans-serif;" +
    "font-size:0.78rem;line-height:1.45;box-shadow:0 8px 24px rgba(0,0,0,0.22);" +
    "pointer-events:none;opacity:0;transition:opacity 0.14s ease;left:-9999px;top:-9999px;";
  document.body.appendChild(pop);

  let activeEl = null;

  function show(target) {
    const tip = target.getAttribute("data-tip");
    if (!tip) return;
    activeEl = target;
    pop.textContent = tip;
    pop.style.opacity = "0";
    pop.style.left = "0px";
    pop.style.top = "0px";

    const rect = target.getBoundingClientRect();
    const pRect = pop.getBoundingClientRect();
    const pad = 12;
    let left = rect.left + rect.width / 2 - pRect.width / 2;
    left = Math.max(pad, Math.min(window.innerWidth - pRect.width - pad, left));
    let top = rect.top - pRect.height - 10;
    if (top < pad) top = rect.bottom + 10;

    pop.style.left = `${left.toFixed(0)}px`;
    pop.style.top = `${top.toFixed(0)}px`;
    pop.style.opacity = "1";
  }

  function hide() {
    activeEl = null;
    pop.style.opacity = "0";
  }

  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest?.(".term[data-tip]");
    if (t) show(t);
  });
  document.addEventListener("mouseout", (e) => {
    const t = e.target.closest?.(".term[data-tip]");
    if (t && t === activeEl) hide();
  });
  document.addEventListener("focusin", (e) => {
    const t = e.target.closest?.(".term[data-tip]");
    if (t) show(t);
  });
  document.addEventListener("focusout", (e) => {
    if (e.target === activeEl) hide();
  });
  document.addEventListener("click", (e) => {
    const t = e.target.closest?.(".term[data-tip]");
    if (t) {
      if (activeEl === t && pop.style.opacity === "1") hide();
      else show(t);
    } else if (activeEl) {
      hide();
    }
  });
  window.addEventListener("scroll", () => { if (activeEl) hide(); }, { passive: true });
})();
