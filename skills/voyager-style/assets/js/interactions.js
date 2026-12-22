/**
 * Voyager page interactions — dependency-free ES module
 *
 * Exports:
 *   - mountQuotes(el)     : 8s rotating testimonial wash card + sliding pointer
 *   - mountTour(el)       : expandable visual-tour drawer with paper-curtain reveal
 *   - mountPlates(root)   : 3-over-4 halftone SVG plate hover/focus activation
 *   - mountChapterNav(el) : sticky chapter bar with scrollspy, dropdown & progress rule
 *   - mountCompare(el)    : accessible <input type="range"> before/after comparison slider
 *   - mountExplorer(el)   : 6-checkpoint pass-rate pixel matrix + 15x15 loupe + timeline
 */

export function mountQuotes(root) {
  const figures = [...root.querySelectorAll("[data-vg-quote-item]")];
  const tabs = [...root.querySelectorAll("[data-vg-quote-tab]")];
  const pointer = root.querySelector("[data-vg-quote-pointer]");
  const countEl = root.querySelector("[data-vg-quotes-count]");
  const prevBtn = root.querySelector("[data-vg-quotes-prev]");
  const nextBtn = root.querySelector("[data-vg-quotes-next]");
  const toggleBtn = root.querySelector("[data-vg-quotes-toggle]");
  if (!figures.length) return { dispose() {} };

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let index = 0;
  let userPaused = reduced;
  let hovered = false;
  let focused = false;
  let visible = true;
  let timer = 0;

  function positionPointer() {
    if (!pointer || !tabs[index]) return;
    const cardRect = pointer.parentElement.getBoundingClientRect();
    const tabRect = tabs[index].getBoundingClientRect();
    if (!cardRect.width) return;
    const pct = ((tabRect.left + tabRect.width / 2 - cardRect.left) / cardRect.width) * 100;
    pointer.style.left = `${Math.max(5, Math.min(95, pct))}%`;
  }

  function show(nextIndex) {
    index = (nextIndex + figures.length) % figures.length;
    figures.forEach((fig, i) => {
      fig.hidden = i !== index;
    });
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
    });
    if (countEl) countEl.textContent = `${index + 1} of ${figures.length}`;
    positionPointer();
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (visible && !userPaused && !hovered && !focused) {
      timer = window.setTimeout(() => show(index + 1), 8000);
    }
  }

  const ac = new AbortController();
  const sig = { signal: ac.signal };

  tabs.forEach((tab, i) => tab.addEventListener("click", () => show(i), sig));
  prevBtn?.addEventListener("click", () => show(index - 1), sig);
  nextBtn?.addEventListener("click", () => show(index + 1), sig);
  toggleBtn?.addEventListener("click", () => {
    userPaused = !userPaused;
    toggleBtn.setAttribute("aria-pressed", String(userPaused));
    toggleBtn.setAttribute("aria-label", userPaused ? "Resume testimonials" : "Pause testimonials");
    toggleBtn.textContent = userPaused ? "▶" : "❚❚";
    schedule();
  }, sig);

  root.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "touch") {
      hovered = true;
      schedule();
    }
  }, sig);
  root.addEventListener("pointerleave", () => {
    hovered = false;
    schedule();
  }, sig);
  root.addEventListener("focusin", () => {
    focused = true;
    schedule();
  }, sig);
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) {
      focused = false;
      schedule();
    }
  }, sig);

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.1 });
  io.observe(root);

  const ro = new ResizeObserver(positionPointer);
  ro.observe(root);

  show(0);
  return {
    dispose() {
      clearTimeout(timer);
      io.disconnect();
      ro.disconnect();
      ac.abort();
    },
  };
}

export function mountTour(root, slides = []) {
  const openBtn = root.querySelector("[data-vg-tour-open]");
  const closeBtn = root.querySelector("[data-vg-tour-close]");
  const drawer = root.querySelector("[data-vg-tour-drawer]");
  const canvas = root.querySelector("[data-vg-tour-canvas]");
  const numEl = root.querySelector("[data-vg-tour-num]");
  const titleEl = root.querySelector("[data-vg-tour-title]");
  const descEl = root.querySelector("[data-vg-tour-desc]");
  const jumpEl = root.querySelector("[data-vg-tour-jump]");
  const prevBtn = root.querySelector("[data-vg-tour-prev]");
  const nextBtn = root.querySelector("[data-vg-tour-next]");
  if (!openBtn || !drawer) return { dispose() {} };

  let open = false;
  let slideIdx = 0;
  let raf = 0;
  let t = 0;

  function drawSlide() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    if (!ctx || !rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(rect.width * dpr);
    const ph = Math.round(rect.height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const styles = getComputedStyle(root.closest(".vg-page") || document.documentElement);
    const paper = styles.getPropertyValue("--vg-paper").trim();
    const graphics = styles.getPropertyValue("--vg-graphics").trim();
    const cyan = styles.getPropertyValue("--vg-cyan").trim();
    const lime = styles.getPropertyValue("--vg-lime").trim();

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Subtle ruled grid
    ctx.strokeStyle = graphics;
    ctx.globalAlpha = 0.1;
    ctx.lineWidth = 1;
    for (let x = 0; x < rect.width; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, rect.height); ctx.stroke();
    }
    for (let y = 0; y < rect.height; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(rect.width, y); ctx.stroke();
    }

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const s = Math.min(rect.width, rect.height) * 0.34;
    ctx.globalAlpha = 0.85;

    if (slideIdx % 3 === 0) {
      // Stacked wafer strata expanding
      for (let i = 0; i < 4; i++) {
        const yOff = (i - 1.5) * (24 + Math.sin(t * 1.4) * 8);
        ctx.save();
        ctx.translate(cx, cy + yOff);
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.45);
        ctx.lineTo(s, 0);
        ctx.lineTo(0, s * 0.45);
        ctx.lineTo(-s, 0);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? cyan : lime;
        ctx.globalAlpha = 0.48;
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = graphics;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
    } else if (slideIdx % 3 === 1) {
      // Concentric phase-locked orbital traces
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 6 + t * 0.25 * (i % 2 ? 1 : -1));
        ctx.strokeStyle = i === 0 ? lime : graphics;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 1.1, s * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Sweeping spectral waves
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = k === 1 ? lime : graphics;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let x = 24; x < rect.width - 24; x += 3) {
          const u = (x - 24) / (rect.width - 48);
          const env = Math.sin(u * Math.PI);
          const y = cy + (k - 1) * 38 + Math.sin(u * 18 - t * 2.2 + k) * 28 * env;
          x === 24 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function tick() {
    raf = 0;
    if (!open) return;
    t += 0.016;
    drawSlide();
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      raf = requestAnimationFrame(tick);
    }
  }

  function renderMeta() {
    const s = slides[slideIdx];
    if (!s) return;
    if (numEl) numEl.textContent = `${String(slideIdx + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    if (titleEl) titleEl.textContent = s.title;
    if (descEl) descEl.textContent = s.desc;
    if (jumpEl) jumpEl.setAttribute("href", `#${s.id}`);
    drawSlide();
  }

  function setOpen(next) {
    open = next;
    openBtn.setAttribute("aria-expanded", String(open));
    openBtn.hidden = open;
    if (closeBtn) closeBtn.hidden = !open;
    if (open) {
      drawer.hidden = false;
      drawer.dataset.curtain = "closed";
      renderMeta();
      requestAnimationFrame(() => {
        drawer.dataset.curtain = "open";
        tick();
      });
    } else {
      drawer.dataset.curtain = "closed";
      if (raf) cancelAnimationFrame(raf);
      window.setTimeout(() => {
        if (!open) drawer.hidden = true;
      }, 280);
    }
  }

  const ac = new AbortController();
  const sig = { signal: ac.signal };
  openBtn.addEventListener("click", () => setOpen(true), sig);
  closeBtn?.addEventListener("click", () => setOpen(false), sig);
  prevBtn?.addEventListener("click", () => {
    slideIdx = (slideIdx - 1 + slides.length) % slides.length;
    renderMeta();
  }, sig);
  nextBtn?.addEventListener("click", () => {
    slideIdx = (slideIdx + 1) % slides.length;
    renderMeta();
  }, sig);

  return {
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      ac.abort();
    },
  };
}

export function mountPlates(root) {
  const cards = [...root.querySelectorAll(".vg-card")];
  const ac = new AbortController();
  const sig = { signal: ac.signal };
  for (const card of cards) {
    card.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "touch") card.dataset.plateActive = "true";
    }, sig);
    card.addEventListener("pointerleave", () => {
      card.dataset.plateActive = "false";
    }, sig);
    card.addEventListener("focusin", () => {
      card.dataset.plateActive = "true";
    }, sig);
    card.addEventListener("focusout", () => {
      card.dataset.plateActive = "false";
    }, sig);
  }
  return { dispose: () => ac.abort() };
}

export function mountChapterNav(navEl) {
  const trigger = navEl.querySelector("[data-vg-chapter-trigger]");
  const labelEl = navEl.querySelector("[data-vg-chapter-label]");
  const sheet = navEl.querySelector("[data-vg-chapter-sheet]");
  const progress = navEl.querySelector("[data-vg-chapter-progress]");
  const links = [...navEl.querySelectorAll(".vg-chapter-list a")];
  const sections = links
    .map((a) => ({ a, el: document.querySelector(a.getAttribute("href")) }))
    .filter((item) => item.el);
  if (!sections.length) return { dispose() {} };

  const ac = new AbortController();
  const sig = { signal: ac.signal };

  function setSheet(open) {
    trigger?.setAttribute("aria-expanded", String(open));
    if (sheet) sheet.hidden = !open;
  }

  trigger?.addEventListener("click", () => {
    const isOpen = trigger.getAttribute("aria-expanded") === "true";
    setSheet(!isOpen);
  }, sig);

  links.forEach((a) => a.addEventListener("click", () => setSheet(false), sig));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setSheet(false);
  }, sig);

  function updateScroll() {
    const firstTop = sections[0].el.getBoundingClientRect().top + window.scrollY;
    const lastBottom =
      sections[sections.length - 1].el.getBoundingClientRect().bottom + window.scrollY;
    const span = Math.max(1, lastBottom - firstTop - window.innerHeight * 0.5);
    const pct = Math.max(0, Math.min(1, (window.scrollY - firstTop + 140) / span));
    if (progress) progress.style.setProperty("--vg-progress", pct.toFixed(4));

    let active = sections[0];
    for (const item of sections) {
      if (item.el.getBoundingClientRect().top <= 160) active = item;
    }
    if (labelEl) labelEl.textContent = active.a.dataset.label || active.a.textContent.trim();
    sections.forEach(({ a }) => a.setAttribute("aria-current", String(a === active.a)));
  }

  window.addEventListener("scroll", updateScroll, { passive: true, signal: ac.signal });
  window.addEventListener("resize", updateScroll, { passive: true, signal: ac.signal });
  updateScroll();

  return { dispose: () => ac.abort() };
}

export function mountCompare(el) {
  const input = el.querySelector(".vg-compare-range");
  if (!input) return { dispose() {} };

  const sync = () => {
    const v = Number(input.value);
    el.style.setProperty("--vg-split", `${v}%`);
    const leftLabel = el.dataset.leftLabel || "Before";
    const rightLabel = el.dataset.rightLabel || "After";
    input.setAttribute(
      "aria-valuetext",
      `${Math.round(v)}% ${leftLabel}, ${Math.round(100 - v)}% ${rightLabel}`,
    );
  };

  const ac = new AbortController();
  input.addEventListener("input", sync, { signal: ac.signal });
  sync();
  return { dispose: () => ac.abort() };
}

export function mountExplorer(el, config) {
  const { checkpoints, gridSize = 21, sampleCases } = config;
  const cpEls = [...el.querySelectorAll("[data-vg-cp]")];
  const loupeCanvas = el.querySelector("[data-vg-loupe]");
  const fileEl = el.querySelector("[data-vg-case-file]");
  const titleEl = el.querySelector("[data-vg-case-title]");
  const statusEl = el.querySelector("[data-vg-case-status]");
  const tlBtns = [...el.querySelectorAll("[data-vg-tl]")];
  const unpinBtn = el.querySelector("[data-vg-unpin]");
  if (!cpEls.length) return { dispose() {} };

  // Deterministic pass threshold per cell (0..1) so tests pass monotonically across checkpoints
  const thresholds = new Float32Array(gridSize * gridSize);
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      // Cluster structure mimicking test-suite modules
      const cluster =
        Math.sin(y * 0.55) * 0.28 +
        Math.cos(x * 0.42 + y * 0.3) * 0.22 +
        Math.sin((x * 13 + y * 29) * 0.71) * 0.18 +
        (1 - y / gridSize) * 0.32;
      thresholds[y * gridSize + x] = Math.max(0.02, Math.min(0.995, (cluster + 0.5) * 0.68));
    }
  }
  // Ensure pinned spotlight cell fails until final checkpoint (matching Voyager's dramatic late fix)
  const defaultPin = { x: 17, y: 5 };
  thresholds[defaultPin.y * gridSize + defaultPin.x] = 0.992;

  let selectedCp = checkpoints.length - 2; // 98% checkpoint highlighted initially
  let cursor = { ...defaultPin };
  let pinned = true;

  function cellPasses(x, y, cpIdx) {
    const rate = checkpoints[cpIdx].rate / 100;
    if (rate >= 1) return true;
    return thresholds[y * gridSize + x] <= rate;
  }

  function getColors() {
    const styles = getComputedStyle(el.closest(".vg-page") || document.documentElement);
    const graphics = styles.getPropertyValue("--vg-graphics").trim() || "#07675f";
    const paper = styles.getPropertyValue("--vg-paper").trim() || "#fdfdfd";
    const isDark = paper === "#000000" || paper === "#000";
    return {
      pass: graphics,
      miss: isDark ? "#132926" : "#d8ece9",
      grid: isDark ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.55)",
      hi: isDark ? "#ffffff" : "#000000",
    };
  }

  function drawAll() {
    const { pass, miss, grid, hi } = getColors();

    cpEls.forEach((cpEl, idx) => {
      cpEl.dataset.selected = String(idx === selectedCp);
      const canvas = cpEl.querySelector("canvas");
      const pin = cpEl.querySelector(".vg-cp-pin");
      if (canvas) {
        const size = gridSize * 6;
        if (canvas.width !== size) {
          canvas.width = size;
          canvas.height = size;
        }
        const ctx = canvas.getContext("2d");
        for (let y = 0; y < gridSize; y++) {
          for (let x = 0; x < gridSize; x++) {
            ctx.fillStyle = cellPasses(x, y, idx) ? pass : miss;
            ctx.fillRect(x * 6, y * 6, 5, 5);
          }
        }
      }
      if (pin) {
        pin.style.left = `${((cursor.x + 0.5) / gridSize) * 100}%`;
        pin.style.top = `${((cursor.y + 0.5) / gridSize) * 100}%`;
      }
    });

    // Draw 15x15 local magnified loupe centered around cursor
    if (loupeCanvas) {
      const span = 15;
      const half = Math.floor(span / 2);
      const cellPx = 8;
      loupeCanvas.width = span * cellPx;
      loupeCanvas.height = span * cellPx;
      const ctx = loupeCanvas.getContext("2d");
      ctx.fillStyle = grid;
      ctx.fillRect(0, 0, loupeCanvas.width, loupeCanvas.height);

      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const gx = Math.max(0, Math.min(gridSize - 1, cursor.x + dx));
          const gy = Math.max(0, Math.min(gridSize - 1, cursor.y + dy));
          const px = (dx + half) * cellPx;
          const py = (dy + half) * cellPx;
          ctx.fillStyle = cellPasses(gx, gy, selectedCp) ? pass : miss;
          ctx.fillRect(px, py, cellPx - 1, cellPx - 1);
          if (dx === 0 && dy === 0) {
            ctx.strokeStyle = hi;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px + 0.75, py + 0.75, cellPx - 2.5, cellPx - 2.5);
          }
        }
      }
    }

    // Update readout + timeline dots
    const meta = sampleCases[(cursor.x * 7 + cursor.y * 13) % sampleCases.length];
    const passedHere = cellPasses(cursor.x, cursor.y, selectedCp);
    if (fileEl) fileEl.textContent = meta.file;
    if (titleEl) titleEl.textContent = meta.title;
    if (statusEl) {
      const cp = checkpoints[selectedCp];
      statusEl.textContent = passedHere
        ? `Passed by ${cp.time} (${cp.rate}% overall)`
        : `One of the ${100 - cp.rate}% still failing at ${cp.time}`;
    }

    tlBtns.forEach((btn, idx) => {
      const ok = cellPasses(cursor.x, cursor.y, idx);
      btn.dataset.passed = String(ok);
      btn.setAttribute("aria-selected", String(idx === selectedCp));
      const dot = btn.querySelector(".vg-tl-dot");
      if (dot) dot.textContent = ok ? "✓" : "–";
    });
    if (unpinBtn) unpinBtn.disabled = !pinned;
  }

  const ac = new AbortController();
  const sig = { signal: ac.signal };

  cpEls.forEach((cpEl, idx) => {
    const box = cpEl.querySelector(".vg-cp-box");
    const pickCoord = (e) => {
      const rect = box.getBoundingClientRect();
      const x = Math.max(0, Math.min(gridSize - 1, Math.floor(((e.clientX - rect.left) / rect.width) * gridSize)));
      const y = Math.max(0, Math.min(gridSize - 1, Math.floor(((e.clientY - rect.top) / rect.height) * gridSize)));
      return { x, y };
    };
    box?.addEventListener("pointermove", (e) => {
      if (pinned || e.pointerType === "touch") return;
      cursor = pickCoord(e);
      drawAll();
    }, sig);
    cpEl.addEventListener("click", (e) => {
      selectedCp = idx;
      if (box && box.contains(e.target)) {
        cursor = pickCoord(e);
        pinned = true;
      }
      drawAll();
    }, sig);
  });

  tlBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      selectedCp = idx;
      drawAll();
    }, sig);
  });

  unpinBtn?.addEventListener("click", () => {
    pinned = false;
    drawAll();
  }, sig);

  const root = el.closest(".vg-page") || document.documentElement;
  const mo = new MutationObserver(drawAll);
  mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
  mq?.addEventListener("change", drawAll, sig);

  drawAll();
  return {
    dispose() {
      mo.disconnect();
      ac.abort();
    },
  };
}
