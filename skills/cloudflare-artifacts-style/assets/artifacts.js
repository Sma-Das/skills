/*
  artifacts.js: behaviour for the cloudflare-artifacts-style layer.
  Plain script, load with <script src="artifacts.js" defer>. No build, no requests.
  Every feature is opt-in through data attributes inside a .ta root:

  [data-ta-snap]                round block height up to N*32-1 px
  [data-ta-trail]               (on .ta) pointer cell trail
  [data-ta-disclosure]          button + aria-controls: menus, Docs popover
  [data-ta-tabs]                tablist with [role=tab][aria-controls]; arrow keys
  [data-ta-copy] / [data-ta-copy-target]   copy text, with feedback and fallback
  [data-ta-dialog-open="id"]    open <dialog id>; [data-ta-dialog-close] closes
  [data-ta-illo="bars|stack|buoy"]  inline SVG illustrations
  [data-ta-strip] [data-ta-route] [data-ta-tree] [data-ta-cycle]
  [data-ta-promote] [data-ta-console]   feature miniatures; the strip and route
                                add previews to the console in the same .ta root
  .ta-diff                      reveals once on entering view (Web Animations)
  [data-ta-live]                polite live region (created if missing)
*/
(function () {
  "use strict";
  var CELL = 32;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  function slugify(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48); }

  /* ---------- live region (one per .ta root) ---------- */
  function announce(root, msg) {
    var live = root._taLive;
    if (!live) {
      live = root.querySelector("[data-ta-live]");
      if (!live) {
        live = document.createElement("div");
        live.className = "ta-sr";
        live.setAttribute("data-ta-live", "");
        root.appendChild(live);
      }
      live.setAttribute("aria-live", "polite");
      live.setAttribute("role", "status");
      root._taLive = live;
    }
    clearTimeout(live._taT);
    live.textContent = "";
    live._taT = setTimeout(function () { live.textContent = msg; }, 40);
  }

  /* ---------- snap to grid rows ---------- */
  function initSnap(root) {
    var els = $$("[data-ta-snap]", root);
    if (!els.length || !("ResizeObserver" in window)) return;
    var raf = 0;
    function run() {
      raf = 0;
      els.forEach(function (e) { e.style.minHeight = ""; });
      var hs = els.map(function (e) { return e.getBoundingClientRect().height; });
      els.forEach(function (e, i) {
        if (!hs[i]) return; // hidden
        var n = Math.max(1, Math.ceil(hs[i] / CELL - 0.01)); // allow content to cover the 1px line
        e.style.minHeight = n * CELL - 1 + "px";
      });
    }
    var ro = new ResizeObserver(function () { if (!raf) raf = requestAnimationFrame(run); });
    els.forEach(function (e) { ro.observe(e); });
  }

  /* ---------- pointer cell trail ---------- */
  function initTrail(root) {
    if (!root.hasAttribute("data-ta-trail")) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var layer = document.createElement("div");
    layer.className = "ta-trail";
    layer.setAttribute("aria-hidden", "true");
    root.insertBefore(layer, root.firstChild);
    var shell = root.querySelector(".ta-shell");
    var last = "";
    root.addEventListener("pointermove", function (ev) {
      if (reduce.matches || ev.pointerType !== "mouse") return;
      var r = root.getBoundingClientRect();
      var originX = shell ? shell.getBoundingClientRect().left - r.left : 0;
      var x = ev.clientX - r.left, y = ev.clientY - r.top;
      var cx = Math.floor((x - originX) / CELL), cy = Math.floor(y / CELL);
      var key = cx + ":" + cy;
      if (key === last) return;
      last = key;
      if (layer.childElementCount > 48) layer.firstChild.remove();
      var c = document.createElement("i");
      c.style.left = Math.round(originX + cx * CELL + 1) + "px";
      c.style.top = cy * CELL + 1 + "px";
      c.addEventListener("animationend", function () { c.remove(); });
      layer.appendChild(c);
    }, { passive: true });
  }

  /* ---------- disclosure (Menu, Docs) ---------- */
  function initDisclosures(root) {
    var open = [];
    $$("[data-ta-disclosure]", root).forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      if (!panel) return;
      function set(state) {
        btn.setAttribute("aria-expanded", String(state));
        panel.hidden = !state;
        var i = open.indexOf(btn);
        if (state && i < 0) open.push(btn);
        if (!state && i > -1) open.splice(i, 1);
      }
      btn._taSet = set;
      set(false);
      btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
      panel.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !open.length) return;
      var btn = open[open.length - 1];
      btn._taSet(false);
      btn.focus();
    });
    document.addEventListener("pointerdown", function (e) {
      open.slice().forEach(function (btn) {
        var panel = document.getElementById(btn.getAttribute("aria-controls"));
        if (!btn.contains(e.target) && !panel.contains(e.target)) btn._taSet(false);
      });
    });
  }

  /* ---------- tabs ---------- */
  function initTabs(root) {
    $$("[data-ta-tabs]", root).forEach(function (box) {
      var list = box.querySelector('[role="tablist"]');
      if (!list) return;
      var tabs = $$('[role="tab"]', list);
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          var p = document.getElementById(t.getAttribute("aria-controls"));
          if (p) p.hidden = !on;
        });
        if (tab.dataset.value) box.setAttribute("data-ta-tabs-value", tab.dataset.value);
        if (focus) tab.focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { select(t); });
        t.addEventListener("keydown", function (e) {
          var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
          if (n === undefined) return;
          e.preventDefault();
          select(tabs[(n + tabs.length) % tabs.length], true);
        });
      });
      select(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0]);
    });
    // links that also choose a tab, e.g. a nav "Get started" link
    root.addEventListener("click", function (e) {
      var a = e.target.closest("[data-ta-select-tab]");
      var tab = a && document.getElementById(a.getAttribute("data-ta-select-tab"));
      if (tab) tab.click();
    });
  }

  /* ---------- copy ---------- */
  function textFrom(btn) {
    if (btn.hasAttribute("data-ta-copy") && btn.getAttribute("data-ta-copy")) return btn.getAttribute("data-ta-copy");
    var t = document.querySelector(btn.getAttribute("data-ta-copy-target"));
    if (!t) return "";
    return (t.content ? t.content.textContent : t.textContent).trim();
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function manualCopy(root, text, opener) {
    var d = document.getElementById("ta-copy-fallback");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "ta-copy-fallback";
      d.className = "ta-dialog";
      d.setAttribute("aria-labelledby", "ta-copy-fallback-title");
      d.innerHTML =
        '<div class="ta-dialog__head"><h2 id="ta-copy-fallback-title">Copy it by hand</h2>' +
        '<button class="ta-dialog__close" type="button" data-ta-dialog-close aria-label="Close">' +
        '<svg class="ta-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div>' +
        '<div class="ta-dialog__body"><p>Your browser blocked the clipboard. The text is selected: press ⌘C or Ctrl+C.</p>' +
        '<label class="ta-sr" for="ta-copy-fallback-text">Text to copy</label><textarea id="ta-copy-fallback-text" readonly></textarea></div>';
      root.appendChild(d);
      wireDialog(d);
    }
    var area = d.querySelector("textarea");
    area.value = text;
    openDialog(d, opener);
    area.focus();
    area.select();
  }
  function initCopy(root) {
    root.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-ta-copy], [data-ta-copy-target]");
      if (!btn || !root.contains(btn)) return;
      var text = textFrom(btn);
      var what = btn.getAttribute("data-ta-copy-label") || "text";
      if (!text) { announce(root, "Nothing to copy."); return; }
      copyText(text).then(function (ok) {
        clearTimeout(btn._taT);
        btn.setAttribute("data-state", ok ? "copied" : "failed");
        btn._taT = setTimeout(function () { btn.removeAttribute("data-state"); }, ok ? 1800 : 2400);
        if (ok) announce(root, "Copied " + what + " to the clipboard.");
        else { announce(root, "Copy failed. The " + what + " is selected so you can copy it by hand."); manualCopy(root, text, btn); }
      });
    });
  }

  /* ---------- dialogs ---------- */
  function openDialog(d, opener) {
    d._taOpener = opener || document.activeElement;
    if (typeof d.showModal === "function") { if (!d.open) d.showModal(); }
    else d.setAttribute("open", "");
  }
  function closeDialog(d) {
    if (typeof d.close === "function") d.close(); else d.removeAttribute("open");
  }
  function wireDialog(d) {
    if (d._taWired) return;
    d._taWired = true;
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.closest("[data-ta-dialog-close]")) closeDialog(d);
    });
    d.addEventListener("close", function () {
      if (d._taOpener && d._taOpener.focus) d._taOpener.focus();
    });
  }
  function initDialogs(root) {
    $$("dialog.ta-dialog", root).forEach(wireDialog);
    root.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-ta-dialog-open]");
      if (!btn) return;
      var d = document.getElementById(btn.getAttribute("data-ta-dialog-open"));
      if (d) openDialog(d, btn);
    });
  }

  /* ---------- illustrations ---------- */
  var INK = "#1f1f1f";
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var f = function (v) { return Math.round(v * (1 - k)); };
    return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")";
  }
  function iso(S) {
    var ux = Math.cos(Math.PI / 6) * S, uy = Math.sin(Math.PI / 6) * S;
    return function (i, j, k) { return [(i - j) * ux, (i + j) * uy - k]; };
  }
  function fmt(arr) { return arr.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
  function prism(P, i, j, a, b, z, h, color, sw) {
    var pts = fmt;
    var t = z + h;
    var top = [P(i, j, t), P(i + a, j, t), P(i + a, j + b, t), P(i, j + b, t)];
    var left = [P(i, j + b, t), P(i + a, j + b, t), P(i + a, j + b, z), P(i, j + b, z)];
    var right = [P(i + a, j, t), P(i + a, j + b, t), P(i + a, j + b, z), P(i + a, j, z)];
    var st = ' stroke="' + INK + '" stroke-width="' + sw + '" stroke-linejoin="round"';
    return {
      svg: '<polygon points="' + pts(left) + '" fill="' + shade(color, 0.14) + '"' + st + "/>" +
        '<polygon points="' + pts(right) + '" fill="' + shade(color, 0.3) + '"' + st + "/>" +
        '<polygon points="' + pts(top) + '" fill="' + color + '"' + st + "/>",
      pts: top.concat(left, right)
    };
  }
  function wrap(parts, pad, extraClass) {
    var xs = [], ys = [];
    parts.forEach(function (p) { p.pts.forEach(function (q) { xs.push(q[0]); ys.push(q[1]); }); });
    var x0 = Math.min.apply(0, xs) - pad, y0 = Math.min.apply(0, ys) - pad;
    var w = Math.max.apply(0, xs) - x0 + pad, h = Math.max.apply(0, ys) - y0 + pad;
    return '<svg viewBox="' + [x0, y0, w, h].map(function (v) { return v.toFixed(1); }).join(" ") +
      '" aria-hidden="true" focusable="false"' + (extraClass ? ' class="' + extraClass + '"' : "") + ">" +
      parts.map(function (p) { return p.svg; }).join("") + "</svg>";
  }
  var ILLOS = {
    bars: function () { // isometric tide bars
      var P = iso(14), parts = [], N = 7;
      var ramp = ["#e9f9ff", "#aee6f7", "#5cc5ec", "#2f8cff", "#1f5fd6"];
      for (var s = 0; s <= 2 * (N - 1); s++) {
        for (var i = 0; i <= s; i++) {
          var j = s - i;
          if (i >= N || j >= N) continue;
          var wave = 0.5 + 0.5 * Math.sin(i * 0.85 - j * 0.55 + 0.6);
          var h = 6 + Math.round(wave * 58);
          parts.push(prism(P, i, j, 0.82, 0.82, 0, h, ramp[Math.min(4, Math.floor(wave * 5))], 0.7));
        }
      }
      return wrap(parts, 4);
    },
    stack: function () { // floating stack of preview slabs over a soft shadow
      var P = iso(16);
      var sh = [P(0, 0, 0), P(5, 0, 0), P(5, 5, 0), P(0, 5, 0)];
      var parts = [{ svg: '<polygon points="' + fmt(sh) + '" fill="rgb(0 0 0 / 0.08)"/>', pts: sh }];
      ["#ffffff", "#ffd66b", "#f46021"].forEach(function (c, n) {
        var z = 26 + n * 30;
        var pr = prism(P, 0.3, 0.3, 4.4, 4.4, z, 9, c, 1);
        var cap = n === 2 ? prism(P, 1.6, 1.6, 1.8, 1.8, z + 9, 14, "#ffffff", 1) : null;
        parts.push({ svg: "<g>" + pr.svg + (cap ? cap.svg : "") + "</g>", pts: pr.pts.concat(cap ? cap.pts : []) });
      });
      return wrap(parts, 6, "ta-float");
    },
    buoy: function () {
      return '<svg viewBox="0 0 200 160" aria-hidden="true" focusable="false" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
        '<g class="ta-bob">' +
        '<path d="M100 14v16"/><circle cx="100" cy="12" r="6" fill="#ffd66b"/>' +
        '<path d="M86 30h28l4 14H82z" fill="#fff"/>' +
        '<path d="M82 44h36l8 46H74z" fill="#f46021"/>' +
        '<path d="M78 62h44l2.6 13H75.4z" fill="#fff"/>' +
        '<rect x="62" y="90" width="76" height="12" rx="6" fill="' + INK + '"/>' +
        "</g>" +
        '<path d="M-2 104c10-7 20-7 30 0s20 7 30 0 20-7 30 0 20 7 30 0 20-7 30 0 20 7 30 0 20-7 26 0V162H-2z" fill="#7fd3ef"/>' +
        '<path d="M18 128c8-5 16-5 24 0s16 5 24 0M120 136c8-5 16-5 24 0s16 5 24 0M70 148c8-5 16-5 24 0"/>' +
        "</svg>";
    }
  };
  function initIllos(root) {
    $$("[data-ta-illo]", root).forEach(function (el) {
      var f = ILLOS[el.getAttribute("data-ta-illo")];
      if (f) el.innerHTML = f();
    });
  }

  /* ---------- 1. preview strip ---------- */
  function initStrip(root) {
    $$("[data-ta-strip]", root).forEach(function (strip) {
      var btn = strip.querySelector("[data-ta-new]");
      var names = (strip.getAttribute("data-ta-names") || "feat-search,fix-footer,try-dark-nav,perf-images").split(",");
      var n = 0;
      if (!btn) return;
      btn.addEventListener("click", function () {
        var proto = strip.querySelector(".ta-pcard");
        if (!proto) return;
        var card = proto.cloneNode(true);
        var cycle = Math.floor(n / names.length);
        var name = names[n++ % names.length] + (cycle ? "-" + (cycle + 1) : "");
        card.querySelector(".ta-pcard__name").textContent = name;
        var time = card.querySelector(".ta-pcard__time");
        if (time) time.textContent = "just now";
        card.classList.remove("is-new");
        if (!reduce.matches) card.classList.add("is-new");
        btn.insertAdjacentElement("afterend", card);
        var cards = $$(".ta-pcard", strip);
        if (cards.length > 6) cards[cards.length - 1].remove();
        announce(root, "Preview " + name + " created.");
        if (root._taConsole) root._taConsole.preview(name);
      });
    });
  }

  /* ---------- 2. route a branch ---------- */
  function initRoute(root) {
    $$("[data-ta-route]", root).forEach(function (form) {
      var input = form.querySelector("input");
      var out = form.querySelector("[data-ta-route-out]");
      var domain = form.getAttribute("data-ta-route") || "preview.example";
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var raw = input.value.trim();
        var slug = slugify(raw);
        out.textContent = "";
        if (!slug) {
          out.setAttribute("data-state", "error");
          out.appendChild(document.createElement("span")).textContent = "Enter a branch name, like feat/login.";
          input.setAttribute("aria-invalid", "true");
          input.focus();
          announce(root, "Enter a branch name.");
          return;
        }
        input.removeAttribute("aria-invalid");
        var url = "https://" + slug + "." + domain;
        out.setAttribute("data-state", "ok");
        var tag = out.appendChild(document.createElement("span"));
        tag.className = "ta-live";
        tag.textContent = "Live";
        var u = out.appendChild(document.createElement("span"));
        u.className = "ta-route__url";
        u.textContent = url;
        out.appendChild(document.createElement("span")).textContent = raw + " now routes here.";
        announce(root, "Routed " + raw + " to " + url + ".");
        if (root._taConsole) root._taConsole.preview(/^[A-Za-z0-9._/-]{1,48}$/.test(raw) ? raw : slug, "live");
      });
    });
  }

  /* ---------- 3. tree + branch cycler ---------- */
  function initTree(root) {
    $$("[data-ta-tree]", root).forEach(function (tree) {
      tree.addEventListener("click", function (e) {
        var row = e.target.closest(".ta-tree__row");
        if (!row) return;
        if (row.hasAttribute("aria-expanded")) {
          var open = row.getAttribute("aria-expanded") !== "true";
          row.setAttribute("aria-expanded", String(open));
          var g = document.getElementById(row.getAttribute("aria-controls"));
          if (g) g.hidden = !open;
        } else {
          $$('.ta-tree__row[aria-current="true"]', tree).forEach(function (r) { r.removeAttribute("aria-current"); });
          row.setAttribute("aria-current", "true");
        }
      });
    });
    $$("[data-ta-cycle]", root).forEach(function (btn) {
      var opts = btn.getAttribute("data-ta-cycle").split("|"), i = 0;
      var label = btn.querySelector("[data-ta-cycle-label]") || btn;
      btn.addEventListener("click", function () {
        i = (i + 1) % opts.length;
        label.textContent = opts[i];
        announce(root, "Branch " + opts[i] + ".");
      });
    });
  }

  /* ---------- 5. promote ---------- */
  function initPromote(root) {
    $$("[data-ta-promote]", root).forEach(function (box) {
      var btn = box.querySelector("[data-ta-promote-btn]");
      var count = box.querySelector("[data-ta-promote-count]");
      var wire = box.querySelector(".ta-promote__wire");
      var node = box.querySelector(".ta-promote__node");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var v = (parseInt(count.textContent, 10) || 0) + 1;
        count.textContent = v;
        if (wire) { wire.classList.remove("is-pulse"); void wire.offsetWidth; wire.classList.add("is-pulse"); }
        if (node) {
          setTimeout(function () { node.classList.add("is-hit"); }, reduce.matches ? 0 : 600);
          setTimeout(function () { node.classList.remove("is-hit"); }, 1800);
        }
        announce(root, "Promoted to production. " + v + " promotions.");
      });
    });
  }

  /* ---------- 4. diff reveal ---------- */
  var SETTLE = "cubic-bezier(.22,1,.36,1)", OVERSHOOT = "cubic-bezier(.34,1.36,.64,1)";
  function initDiff(root) {
    if (reduce.matches || !("IntersectionObserver" in window) || typeof Element.prototype.animate !== "function") return;
    $$(".ta-diff", root).forEach(function (diff) {
      var anims = [], restore = [];
      var clear = "rgba(0, 0, 0, 0)";
      $$(".ta-diff__line--add, .ta-diff__line--del", diff).forEach(function (line, i) {
        var bg = getComputedStyle(line).backgroundColor;
        anims.push(line.animate([{ backgroundColor: clear }, { backgroundColor: bg }],
          { duration: 460, delay: 250 + 90 * i, easing: SETTLE, fill: "backwards" }));
        $$("mark", line).forEach(function (m) {
          var mbg = getComputedStyle(m).backgroundColor;
          // transforms need a box; -1px margins keep the 24px line box steady
          m.style.display = "inline-block";
          m.style.margin = "-1px 0";
          restore.push(m);
          anims.push(m.animate([{ transform: "scale(.6)", backgroundColor: clear }, { transform: "none", backgroundColor: mbg }],
            { duration: 300, delay: 420 + 90 * i, easing: OVERSHOOT, fill: "backwards" }));
        });
      });
      var host = diff.closest("article") || diff.parentNode;
      $$(".ta-pips i", host).forEach(function (pip, i) {
        var off = getComputedStyle(pip).getPropertyValue("--ta-pip-off").trim();
        if (!off) return;
        anims.push(pip.animate([{ backgroundColor: off }, { backgroundColor: getComputedStyle(pip).backgroundColor }],
          { duration: 200, delay: 700 + 70 * i, easing: SETTLE, fill: "backwards" }));
      });
      if (!anims.length) return;
      anims.forEach(function (an) { an.pause(); });
      var left = anims.length;
      function done() {
        if (--left) return;
        anims.forEach(function (an) { an.cancel(); });
        restore.forEach(function (m) { m.style.display = ""; m.style.margin = ""; });
      }
      anims.forEach(function (an) { an.finished.then(done, function () {}); });
      var io = new IntersectionObserver(function (entries) {
        if (!entries.some(function (en) { return en.isIntersecting; })) return;
        io.disconnect();
        anims.forEach(function (an) { if (reduce.matches) an.finish(); else an.play(); });
      }, { threshold: 0.35 });
      io.observe(diff);
    });
  }

  /* ---------- live demo console ---------- */
  var MAX_LINES = 120, MAX_HIST = 50, MAX_ADDED = 8, BUILD_MS = 2400;
  function clock(d) { return d.toTimeString().slice(0, 8); }
  function initConsole(root) {
    $$("[data-ta-console]", root).forEach(function (con) {
      var out = con.querySelector("[data-ta-console-out]");
      var list = con.querySelector(".ta-console__list");
      var form = con.querySelector("form");
      var input = form && form.querySelector("input");
      var domain = con.getAttribute("data-ta-console") || "preview.example";
      var crumb = con.querySelector(".ta-console__crumb b");
      var project = (crumb && crumb.textContent.trim()) || "my-site";
      var hist = [], hi = 0, added = [];
      var state = Object.create(null), info = Object.create(null);
      var current = "";
      // Scroll memory. The panel can be hidden (another tab) while branches are
      // routed in, and hidden boxes cannot scroll, so remember the intent and
      // apply it when the output is shown again. stick: follow new lines (the
      // reader was at the bottom, or just acted); pendingPick: the selection
      // changed while hidden.
      var stick = true, pendingPick = false, outTop = 0, listTop = 0, listLeft = 0;
      function shown() { return out.clientHeight > 0; }
      var wasHidden = !shown();
      out.addEventListener("scroll", function () {
        if (!shown()) return;
        outTop = out.scrollTop;
        stick = out.scrollHeight - out.scrollTop - out.clientHeight < 4;
      }, { passive: true });
      if (list) list.addEventListener("scroll", function () {
        if (!list.clientWidth) return;
        listTop = list.scrollTop; listLeft = list.scrollLeft;
      }, { passive: true });
      function follow() { if (stick && shown()) out.scrollTop = out.scrollHeight; }
      if ("ResizeObserver" in window) new ResizeObserver(function () {
        if (!shown()) { wasHidden = true; return; }
        if (wasHidden) {
          wasHidden = false;
          if (stick) out.scrollTop = out.scrollHeight; else out.scrollTop = outTop;
          if (list) { list.scrollTop = listTop; list.scrollLeft = listLeft; }
          if (pendingPick) { pendingPick = false; revealPick(); }
        } else follow();
      }).observe(out);
      function url(b) { return "https://" + slugify(b) + "." + domain; }
      function print(text, cls) {
        var line = document.createElement("div");
        if (cls) line.className = cls;
        line.textContent = text;
        out.appendChild(line);
        while (out.childElementCount > MAX_LINES) out.removeChild(out.firstChild);
        follow();
      }
      function setStatus(b, st) {
        var el = state[b];
        el.dataset.status = st;
        var sr = el.querySelector("[data-ta-branch-status]");
        if (!sr) {
          sr = el.appendChild(document.createElement("span"));
          sr.className = "ta-sr";
          sr.setAttribute("data-ta-branch-status", "");
        }
        sr.textContent = st;
      }
      function wire(b) {
        b.addEventListener("click", function () { run("status " + b.dataset.branch); });
        state[b.dataset.branch] = b;
        setStatus(b.dataset.branch, b.dataset.status || "live");
      }
      function pick(b) {
        Object.keys(state).forEach(function (k) { state[k].setAttribute("aria-pressed", String(k === b)); });
        current = b;
        if (shown()) revealPick(); else pendingPick = true;
      }
      // Keep the selection visible without moving the page away from a feature.
      function revealPick() {
        if (!list || !current || !has(state, current)) return;
        var item = state[current].getBoundingClientRect(), frame = list.getBoundingClientRect();
        list.scrollLeft += Math.min(0, item.left - frame.left) + Math.max(0, item.right - frame.right);
        list.scrollTop += Math.min(0, item.top - frame.top) + Math.max(0, item.bottom - frame.bottom);
      }
      function need(b) {
        b = b || current;
        if (!b || !has(state, b)) { print("No preview for \u201c" + (b || "") + "\u201d. Try: list, or tide preview " + (b || "feat/login"), "err"); return null; }
        return b;
      }
      function building(b) { return state[b].dataset.status === "building"; }
      function statusLine(b) {
        var s = state[b].dataset;
        if (s.status === "building") return [b + " \u00b7 building \u00b7 no URL until the build finishes", ""];
        var t = s.ms && s.ms !== "\u2014" ? " \u00b7 built in " + s.ms + "s" : "";
        return [b + " \u00b7 " + s.status + t + " \u00b7 " + url(b), "ok"];
      }
      function finishBuild(b) {
        if (!has(state, b) || !building(b)) return;
        var i = info[b];
        i.done = new Date();
        state[b].dataset.ms = String(Math.max(1, Math.round((i.done - i.start) / 1000)));
        setStatus(b, "live");
        print(b + " is live at " + url(b), "ok");
      }
      function addBranch(b, st) {
        var proto = list && list.querySelector(".ta-branch");
        if (!proto) return false;
        var el = proto.cloneNode(true);
        el.dataset.branch = b;
        el.dataset.ms = "";
        var name = el.querySelector(".ta-branch__name");
        (name || el).textContent = b;
        var sr = el.querySelector("[data-ta-branch-status]");
        if (sr) sr.remove();
        el.dataset.status = st;
        list.appendChild(el);
        wire(el);
        added.push(b);
        while (added.length > MAX_ADDED) {
          var j = 0;
          while (j < added.length && (added[j] === b || added[j] === current || state[added[j]].dataset.status === "production")) j++;
          if (j >= added.length) break;
          var gone = added.splice(j, 1)[0];
          state[gone].remove();
          delete state[gone];
          delete info[gone];
        }
        var now = new Date();
        if (st === "building") {
          info[b] = { start: now };
          setTimeout(function () { if (state[b] === el) finishBuild(b); }, BUILD_MS);
        } else {
          // handed over already built (e.g. routed): log a build that just finished
          info[b] = { start: new Date(now.getTime() - BUILD_MS), done: now };
          el.dataset.ms = String(Math.round(BUILD_MS / 1000));
        }
        return true;
      }
      // start or select a preview; st is the status a new preview starts with
      function preview(raw, st) {
        var b = String(raw || "").trim();
        if (!b) { print("Usage: tide preview <branch>, like tide preview feat/login", "err"); return null; }
        if (!/^[A-Za-z0-9._/-]{1,48}$/.test(b) || !slugify(b)) { print("Branch names use letters, numbers and . _ / - (48 at most).", "err"); return null; }
        if (has(state, b)) {
          pick(b);
          if (st === "live" && building(b)) {
            if (!info[b]) info[b] = { start: new Date(Date.now() - BUILD_MS) };
            finishBuild(b);
            return b;
          }
          var line = statusLine(b);
          print(line[0], line[1]);
          return b;
        }
        if (!addBranch(b, st || "building")) { print("No branch list to add " + b + " to.", "err"); return null; }
        pick(b);
        if (building(b)) print("Building " + b + ". It goes live at " + url(b) + " when the build finishes.");
        else print(b + " is live at " + url(b), "ok");
        return b;
      }
      var CMDS = {
        help: function () { print("init             set up this project\npreview <branch> start a preview for a branch\nlist             every branch and its status\nstatus [branch]  build status and URL\nopen [branch]    show the preview URL\nlogs [branch]    last build lines\npromote [branch] send a live preview to production\nclear            empty this console\nCommands work with or without the tide prefix."); },
        init: function () { print("Wrote tide.config.ts for " + project + "\nPreviews will use *." + domain + "\nNext: tide preview feat/login", "ok"); },
        preview: function (b) { preview(b); },
        list: function () {
          Object.keys(state).forEach(function (k) {
            var st = state[k].dataset.status;
            print(k.padEnd(16) + " " + st.padEnd(11) + " " + (st === "building" ? "\u2014" : url(k)));
          });
        },
        status: function (b) { if (!(b = need(b))) return; pick(b); var l = statusLine(b); print(l[0], l[1]); },
        open: function (b) {
          if (!(b = need(b))) return; pick(b);
          if (building(b)) { print(b + " is still building, so it has no URL yet.", "err"); return; }
          print("Preview: " + url(b) + "\n(demo console: nothing is fetched)");
        },
        logs: function (b) {
          if (!(b = need(b))) return; pick(b);
          var i = info[b];
          var t = i ? function (ms, at) { return clock(new Date((at || i.start).getTime() + ms)) + " "; } : function () { return ""; };
          var lines = [t(0) + "clone " + b, t(1000) + "install (cached)"];
          if (building(b)) lines.push((i ? clock(new Date()) + " " : "") + "build running, no route yet");
          else if (i) lines.push(t(0, i.done) + "build ok", t(0, i.done) + "route " + url(b));
          else lines = ["12:04:11 clone " + b, "12:04:15 install (cached)", "12:04:39 build ok", "12:04:41 route " + url(b)];
          print(lines.join("\n"));
        },
        promote: function (b) {
          if (!(b = need(b))) return; pick(b);
          var el = state[b];
          if (el.dataset.status === "building") { print(b + " is still building. Promote it once it is live.", "err"); return; }
          if (el.dataset.status === "production") { print(b + " is already in production."); return; }
          Object.keys(state).forEach(function (k) { if (state[k].dataset.status === "production") setStatus(k, "live"); });
          setStatus(b, "production");
          print("Promoted " + b + " to production.", "ok");
        },
        clear: function () { out.textContent = ""; }
      };
      function run(line) {
        line = String(line).trim();
        if (!line) return;
        stick = true; // the reader asked for this output
        print("$ " + line, "in");
        var parts = line.split(/\s+/);
        if (parts[0] === "tide") parts.shift();
        if (!parts.length) { CMDS.help(); return; }
        if (has(CMDS, parts[0])) CMDS[parts[0]](parts[1]);
        else print("Unknown command: " + parts[0] + ". Try: help", "err");
      }
      $$("[data-branch]", con).forEach(wire);
      var first = $$("[data-branch]", con).filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || $$("[data-branch]", con)[0];
      if (first) {
        pick(first.dataset.branch);
        var start = statusLine(current);
        print(start[0], start[1]);
        run("logs " + current); // a starter build log fills the window
      }
      $$("[data-ta-run]", con).forEach(function (b) {
        b.addEventListener("click", function () { run(b.getAttribute("data-ta-run").replace("{branch}", current)); });
      });
      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (input.value.trim()) { hist.push(input.value); if (hist.length > MAX_HIST) hist.shift(); hi = hist.length; }
        run(input.value);
        input.value = "";
      });
      if (input) input.addEventListener("keydown", function (e) {
        if (e.key === "ArrowUp" && hi > 0) { input.value = hist[--hi]; e.preventDefault(); }
        else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
      });
      // other demos in this .ta root hand branches to the first console
      if (!root._taConsole) root._taConsole = {
        preview: function (b, st) { stick = true; print("$ tide preview " + b, "in"); return preview(b, st); }
      };
    });
  }

  /* ---------- init ---------- */
  function init() {
    $$(".ta").forEach(function (root) {
      if (root._taInit) return;
      root._taInit = true;
      root.classList.add("ta-js");
      [initIllos, initSnap, initTrail, initDisclosures, initTabs, initCopy, initDialogs,
        initStrip, initRoute, initTree, initDiff, initPromote, initConsole].forEach(function (f) {
        try { f(root); } catch (err) { if (window.console) console.error("[artifacts.js] " + f.name, err); }
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.TaArtifacts = { init: init, illustrations: ILLOS };
})();
