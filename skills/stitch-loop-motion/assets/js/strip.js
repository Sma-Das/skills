// A centred strip of cards. The centre card is full size, its neighbours sit
// at 95% and dim, and a change slides the track and swaps the scales in one
// 720ms glide. The card that arrives can then assemble its parts in place
// ([data-lm-at] windows in loop-motion.css).
//
//   <div class="lm-strip" data-lm-strip>
//     <div class="lm-strip-track">
//       <article class="lm-strip-card">…</article>  (three or more)
//     </div>
//     <button data-lm-strip-prev>…</button> <button data-lm-strip-next>…</button>
//   </div>
//
//   import { mountStrip } from "./strip.js";
//   const strip = mountStrip(root, { autoplay: 6000 });
//   strip.next(); strip.prev(); strip.go(2); strip.index;
//
// The source advances when a card's task reel finishes rather than on a fixed
// timer: pass autoplay: 0 and call strip.next() from sequence({ onEnd }).
// Swipes over 36px, clicks on a neighbour, and the arrow keys also move it.
// Reduced motion keeps every control and drops the travel.

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const seconds = v => (v.trim().endsWith("ms") ? parseFloat(v) : parseFloat(v) * 1000) || 0;

export function mountStrip(root, { start = 0, autoplay = 0, assemble = true, onChange } = {}) {
  const cards = [...root.querySelectorAll(".lm-strip-card")];
  const n = cards.length;
  let index = ((start % n) + n) % n, offsets = new Map(), timer = 0, settle = 0, visible = true, held = false;
  root.setAttribute("role", "region");
  root.setAttribute("aria-roledescription", "carousel");
  cards.forEach((card, i) => {
    card.setAttribute("role", "group");
    card.setAttribute("aria-roledescription", "slide");
    if (!card.hasAttribute("aria-label")) card.setAttribute("aria-label", `${i + 1} of ${n}`);
  });
  const live = Object.assign(document.createElement("p"), { className: "lm-visually-hidden" });
  live.setAttribute("aria-live", "polite");
  live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
  root.append(live);

  const wrap = d => { const half = Math.floor(n / 2); let o = ((d % n) + n) % n; if (o > half || (n % 2 === 0 && o === half && d < 0)) o -= n; return o; };
  const roleFor = o => (o === 0 ? "center" : Math.abs(o) === 1 ? "side" : Math.abs(o) === 2 ? "far" : "hidden");

  function layout(animate) {
    cards.forEach((card, i) => {
      const o = wrap(i - index), before = offsets.get(card);
      const jump = !animate || (before !== undefined && Math.abs(o - before) > 1);
      if (jump) card.dataset.jump = ""; else delete card.dataset.jump;
      card.style.setProperty("--lm-offset", o);
      card.dataset.role = roleFor(o);
      const shown = o === 0;
      card.setAttribute("aria-hidden", shown ? "false" : "true");
      card.querySelectorAll("a, button, input, select, textarea, [tabindex]").forEach(f => {
        if (shown) { if (f.dataset.lmTab != null) { f.setAttribute("tabindex", f.dataset.lmTab); delete f.dataset.lmTab; } }
        else if (f.dataset.lmTab == null) { f.dataset.lmTab = f.getAttribute("tabindex") ?? "0"; f.setAttribute("tabindex", "-1"); }
      });
      offsets.set(card, o);
    });
    // Drop the no-transition flag after the jump has been painted.
    requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach(c => delete c.dataset.jump)));
  }

  function go(i, { announce = true } = {}) {
    const next = ((i % n) + n) % n;
    if (next === index) return;
    index = next;
    const animate = !still();
    root.dataset.morphPhase = "morphing";
    layout(animate);
    for (const c of cards) delete c.dataset.assembling;
    if (assemble && animate) {
      const card = cards[index];
      void card.offsetWidth; // restart the windows if this card assembled recently
      card.dataset.assembling = "";
      const total = seconds(getComputedStyle(root).getPropertyValue("--lm-assemble") || "1.75s");
      setTimeout(() => { if (cards[index] === card) delete card.dataset.assembling; }, total + 50);
    }
    clearTimeout(settle);
    settle = setTimeout(() => { root.dataset.morphPhase = "idle"; }, animate ? 760 : 0);
    if (announce) live.textContent = cards[index].getAttribute("aria-label") ?? "";
    onChange?.(index, cards[index]);
    schedule();
  }

  // Input.
  root.addEventListener("click", e => {
    const card = e.target.closest(".lm-strip-card");
    if (card && card.dataset.role === "side") { e.preventDefault(); go(cards.indexOf(card)); return; }
    if (e.target.closest("[data-lm-strip-prev]")) go(index - 1);
    if (e.target.closest("[data-lm-strip-next]")) go(index + 1);
  });
  root.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
  });
  let touch = null;
  root.addEventListener("touchstart", e => { const t = e.touches[0]; touch = t ? [t.clientX, t.clientY] : null; }, { passive: true });
  root.addEventListener("touchend", e => {
    const t = e.changedTouches[0];
    if (!touch || !t || root.dataset.morphPhase === "morphing") return;
    const dx = t.clientX - touch[0], dy = t.clientY - touch[1];
    touch = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  });

  // Autoplay pauses while hovered, focused, or off screen.
  function schedule() {
    clearTimeout(timer);
    if (!autoplay || still() || !visible || held) return;
    timer = setTimeout(() => go(index + 1, { announce: false }), autoplay);
  }
  const hold = v => () => { held = v; schedule(); };
  root.addEventListener("pointerenter", hold(true));
  root.addEventListener("pointerleave", hold(false));
  root.addEventListener("focusin", hold(true));
  root.addEventListener("focusout", hold(false));
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); });
  io.observe(root);

  root.dataset.morphPhase = "idle";
  layout(false);
  schedule();
  return {
    go, next: () => go(index + 1), prev: () => go(index - 1),
    get index() { return index; }, get card() { return cards[index]; },
    destroy() { clearTimeout(timer); clearTimeout(settle); io.disconnect(); live.remove(); },
  };
}
