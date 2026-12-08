/**
 * AnimateBox.dev — Cursor Trail (HTML/JS)
 * https://animatebox.dev
 *
 * Soft lerped pointer trail. No dependencies.
 * Default color #ffffff for dark backgrounds; use #000000 on light UIs.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

const DEFAULTS = {
  count: 12,
  size: 10,
  color: "#ffffff",
  lag: 0.28,
  fade: 0.85,
};

/**
 * @param {HTMLElement | string} target Root element or selector
 * @param {Partial<typeof DEFAULTS>} options
 * @returns {{ destroy: () => void; setOptions: (next: object) => void }}
 */
function createCursorTrail(target, options = {}) {
  const root =
    typeof target === "string" ? document.querySelector(target) : target;

  if (!root) {
    throw new Error("createCursorTrail: root element not found");
  }

  const opts = { ...DEFAULTS, ...options };
  const layer = document.createElement("div");
  layer.className = "ab-cursor-trail";
  layer.dataset.animatebox = "cursor-trail";
  layer.dataset.abBrand = "AnimateBox.dev";
  layer.style.setProperty("--ab-trail-color", opts.color);
  layer.setAttribute("aria-hidden", "true");

  const dots = [];
  const points = [];

  for (let i = 0; i < opts.count; i += 1) {
    const dot = document.createElement("span");
    dot.className = "ab-cursor-trail__dot";
    const scale = 1 - i / opts.count;
    const size = Math.max(2, opts.size * scale);
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.marginLeft = `${-size / 2}px`;
    dot.style.marginTop = `${-size / 2}px`;
    layer.appendChild(dot);
    dots.push(dot);
    points.push({ x: -100, y: -100 });
  }

  root.appendChild(layer);

  let pointer = { x: -100, y: -100 };
  let visible = false;
  let raf = 0;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onMove(event) {
    const point = "touches" in event ? event.touches[0] : event;
    if (!point) return;
    pointer = { x: point.clientX, y: point.clientY };
    if (!visible) {
      visible = true;
      for (const p of points) {
        p.x = pointer.x;
        p.y = pointer.y;
      }
    }
  }

  function onLeave() {
    visible = false;
  }

  function tick() {
    if (!reducedMotion && visible) {
      let x = pointer.x;
      let y = pointer.y;
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        p.x += (x - p.x) * opts.lag;
        p.y += (y - p.y) * opts.lag;
        const opacity = visible ? (1 - i / points.length) * opts.fade : 0;
        dots[i].style.opacity = String(opacity);
        dots[i].style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
        x = p.x;
        y = p.y;
      }
    } else if (!visible) {
      for (const dot of dots) dot.style.opacity = "0";
    }
    raf = window.requestAnimationFrame(tick);
  }

  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onMotion = (event) => {
    reducedMotion = event.matches;
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("touchmove", onMove, { passive: true });
  window.addEventListener("pointerleave", onLeave);
  media.addEventListener?.("change", onMotion);
  raf = window.requestAnimationFrame(tick);

  return {
    setOptions(next = {}) {
      Object.assign(opts, next);
      if (next.color) layer.style.setProperty("--ab-trail-color", opts.color);
    },
    destroy() {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      media.removeEventListener?.("change", onMotion);
      layer.remove();
    },
  };
}

/* Classic script — works under file:// (ES modules do not). */
globalThis.createCursorTrail = createCursorTrail;
