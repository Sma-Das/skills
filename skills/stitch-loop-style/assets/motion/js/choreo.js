// Choreography helpers for loop-motion.css. No dependencies.
//
//   import { inView, stagger, scrollVars, sequence, dock, marquee } from "./choreo.js";
//   inView(document);                                 // every [data-in-view] element
//   stagger(grid, ":scope > *");                      // --lm-index 0, 1, 2…
//   scrollVars(footer);                               // --lm-scroll-progress, -enter, -exit, -focus
//   sequence(rail, { interval: 2400 });              // walks data-state through the items
//   dock(header);                                     // data-scrolled / data-hidden
//   marquee(track);                                   // seamless loop
//   expandRow(row);                                   // data-expanded / data-sibling-expanded
//
// Reduced motion: inView marks everything as in view, sequences show their
// last state and stop, scroll variables are not written.

export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * Keep data-in-view in step with visibility for every element that carries
 * data-in-view (put data-in-view="true" in the markup so the page reads
 * without JS). Elements start hidden only once this runs.
 *
 * The source counts an element as in view when at least 12–25% of it, and at
 * least min(36px, 35% of its height), is inside the viewport minus the bottom
 * 8%. Leaving flips it back, so entrances replay; pass once: true to keep
 * them shown.
 */
export function inView(root = document, { threshold = 0.18, rootMargin = "0px 0px -8% 0px", once = false, initial = [] } = {}) {
  const nodes = [...root.querySelectorAll("[data-in-view]")];
  if (root instanceof Element && root.hasAttribute("data-in-view")) nodes.unshift(root);
  // Marks in a chart stagger by their own position, not the card's.
  for (const chart of root.querySelectorAll("[data-lm-bars], [data-lm-cols]")) stagger(chart, ":scope > *", "--lm-i");
  if (still() || typeof IntersectionObserver === "undefined") {
    for (const n of nodes) n.dataset.inView = "true";
    return () => {};
  }
  // Whatever is already on screen keeps playing the entrance it started with
  // the page; only what is below the fold is held back.
  const keep = new Set(initial);
  for (const n of nodes) {
    const r = n.getBoundingClientRect();
    const onScreen = r.bottom > 0 && r.top < innerHeight * 0.92;
    if (!keep.has(n) && !onScreen) n.dataset.inView = "false";
  }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const tall = e.boundingClientRect.height > 0;
      const needed = tall ? Math.min(36, e.boundingClientRect.height * 0.35) : 0;
      const shown = e.isIntersecting && (!tall || e.intersectionRect.height >= needed) && e.intersectionRatio >= Math.min(threshold, 0.99);
      if (shown) {
        e.target.dataset.inView = "true";
        if (once) io.unobserve(e.target);
      } else if (!once && !e.isIntersecting) {
        e.target.dataset.inView = "false";
      }
    }
  }, { threshold: [0, threshold, 0.35, 0.5, 0.75, 1], rootMargin });
  for (const n of nodes) io.observe(n);
  return () => io.disconnect();
}

/** Write --lm-index on each match, for staggered delays. */
export function stagger(container, selector = ":scope > *", name = "--lm-index") {
  [...container.querySelectorAll(selector)].forEach((node, i) => node.style.setProperty(name, i));
}

/**
 * Scroll-linked custom properties on `el`, updated once per frame:
 *   --lm-scroll-progress  0 as its top meets the viewport bottom, 1 as its bottom leaves the top
 *   --lm-scroll-enter     0..1 over its arrival (one viewport or its own height, whichever is less)
 *   --lm-scroll-exit      0..1 as it scrolls out of the top
 *   --lm-scroll-focus     1 when centred in the viewport, falling to 0 at ±68% of a viewport
 */
export function scrollVars(el) {
  if (still()) return () => {};
  let frame = 0;
  const update = () => {
    frame = 0;
    const vh = Math.max(1, innerHeight), r = el.getBoundingClientRect();
    const center = (vh / 2 - (r.top + r.height / 2)) / (vh * 0.68);
    const set = (k, v) => el.style.setProperty(k, v.toFixed(4));
    set("--lm-scroll-progress", clamp((vh - r.top) / Math.max(1, vh + r.height)));
    set("--lm-scroll-enter", clamp((vh - r.top) / Math.max(1, Math.min(vh, r.height))));
    set("--lm-scroll-exit", clamp(-r.top / Math.max(1, r.height)));
    set("--lm-scroll-focus", clamp(1 - Math.abs(clamp(center, -1, 1))));
  };
  const schedule = () => { frame ||= requestAnimationFrame(update); };
  update();
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule, { passive: true });
  return () => { removeEventListener("scroll", schedule); removeEventListener("resize", schedule); cancelAnimationFrame(frame); };
}

/**
 * Step through states on a timer. Writes --lm-seq and data-seq on `el`, and
 * data-state="done|active|todo" on each item, so a reel, a cross-fading label,
 * a badge, and a rail can all hang off one clock. Items count from 0 within
 * their own parent.
 *
 * options
 *   items       elements to mark (default: el's [data-lm-item] descendants)
 *   count       number of states (default: the longest list)
 *   interval    ms per state (source: 950 for task reels, 2400 for rails)
 *   loop        start over after the last state (default true); the reel
 *               resets without travel, as in the source
 *   hold        extra ms on the last state before looping (source: 500)
 *   onStep(i)   called on every step
 *   onEnd()     called after the last state instead of looping, if given
 *   pauseOnHover
 */
export function sequence(el, { items, count, interval = 950, loop = true, hold = 500, onStep, onEnd, pauseOnHover = true } = {}) {
  const list = items ? [...items] : [...el.querySelectorAll("[data-lm-item]")];
  // Items are numbered within their own parent, so several lists (an icon
  // reel, a label, a badge) can share one clock.
  const place = list.map(node => [...node.parentElement.children].filter(c => list.includes(c)).indexOf(node));
  const n = count ?? Math.max(0, ...place) + 1;
  let index = 0, timer = 0, visible = true, hovered = false, stopped = false;
  el.style.setProperty("--lm-step", `${interval}ms`);
  const paint = () => {
    el.style.setProperty("--lm-seq", index);
    el.dataset.seq = index;
    list.forEach((node, k) => { const i = place[k]; node.dataset.state = i < index ? "done" : i === index ? "active" : "todo"; });
    onStep?.(index);
  };
  const go = i => {
    if (i < index && i === 0) {
      // Wrap: jump back without the reel travelling through every state.
      el.dataset.resetting = "true";
      index = 0; paint();
      requestAnimationFrame(() => requestAnimationFrame(() => delete el.dataset.resetting));
    } else { index = i; paint(); }
  };
  const tick = () => {
    timer = 0;
    if (stopped || !visible || hovered) return;
    if (index < n - 1) go(index + 1);
    else if (onEnd) { onEnd(); return; }
    else if (loop) go(0);
    else return;
    schedule();
  };
  const schedule = () => {
    clearTimeout(timer);
    if (stopped) return;
    timer = setTimeout(tick, index === n - 1 ? interval + hold : interval);
  };
  if (still()) { index = n - 1; paint(); return { go, stop() {}, start() {}, get index() { return index; } }; }
  paint();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) schedule(); else clearTimeout(timer); });
  io.observe(el);
  if (pauseOnHover) {
    el.addEventListener("pointerenter", () => { hovered = true; clearTimeout(timer); });
    el.addEventListener("pointerleave", () => { hovered = false; schedule(); });
  }
  return {
    go(i) { go(i); schedule(); },
    reset() { go(0); schedule(); },
    stop() { stopped = true; clearTimeout(timer); io.disconnect(); },
    start() { stopped = false; schedule(); },
    get index() { return index; },
  };
}

/**
 * Dock a sticky header: data-scrolled once the page leaves the top, and
 * data-hidden while scrolling down past `hideAfter`. Focus inside keeps it shown.
 */
export function dock(header, { offset = 8, hideAfter = 480, hide = true } = {}) {
  let lastY = scrollY, frame = 0;
  const update = () => {
    frame = 0;
    const y = scrollY, down = y > lastY + 2, up = y < lastY - 2;
    header.dataset.scrolled = y > offset ? "true" : "false";
    if (hide && !header.matches(":focus-within")) {
      if (down && y > hideAfter) header.dataset.hidden = "true";
      else if (up || y <= hideAfter) header.dataset.hidden = "false";
    }
    if (down || up) lastY = y;
  };
  const schedule = () => { frame ||= requestAnimationFrame(update); };
  update();
  addEventListener("scroll", schedule, { passive: true });
  header.addEventListener("focusin", () => { header.dataset.hidden = "false"; });
  return () => removeEventListener("scroll", schedule);
}

/** Duplicate a marquee track's children (hidden from assistive tech) so the loop is seamless. */
export function marquee(track) {
  if (track.dataset.lmCloned) return;
  for (const child of [...track.children]) {
    const copy = child.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("a, button, [tabindex]").forEach(n => n.setAttribute("tabindex", "-1"));
    track.append(copy);
  }
  track.dataset.lmCloned = "true";
}

/**
 * Make a [data-lm-expand-row] expand one card at a time, as the source does:
 * pointer entry or focus opens a card, and leaving or blurring it closes it
 * if it is still the open one, so moving between cards hands the space
 * straight over. A tap opens a card by focusing it (give cards tabindex="0");
 * touch pointer events are ignored because they leave on lift. Sets
 * data-expanded and data-sibling-expanded on each card and data-lm-ready on
 * the row, which switches loop-motion.css to the side-by-side layout.
 * Returns destroy().
 */
export function expandRow(row, { onChange } = {}) {
  const cards = [...row.children];
  let open = null;
  const paint = () => {
    for (const c of cards) {
      c.dataset.expanded = c === open ? "true" : "false";
      c.dataset.siblingExpanded = open && c !== open ? "true" : "false";
    }
  };
  const set = next => { if (next === open) return; open = next; paint(); onChange?.(open); };
  const off = [];
  const on = (el, type, fn) => { el.addEventListener(type, fn); off.push(() => el.removeEventListener(type, fn)); };
  for (const c of cards) {
    on(c, "pointerenter", e => { if (e.pointerType !== "touch") set(c); });
    on(c, "pointerleave", e => { if (e.pointerType !== "touch" && open === c) set(null); });
    on(c, "focusin", () => set(c));
    on(c, "focusout", e => { if (open === c && !c.contains(e.relatedTarget)) set(null); });
  }
  row.dataset.lmReady = "";
  paint();
  return () => {
    off.forEach(f => f());
    delete row.dataset.lmReady;
    for (const c of cards) { delete c.dataset.expanded; delete c.dataset.siblingExpanded; }
  };
}
