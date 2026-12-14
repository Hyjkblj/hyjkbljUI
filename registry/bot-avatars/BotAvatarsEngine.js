"use strict";

/* BotAvatarsEngine — framework-agnostic core.
 * Eighteen Canvas 2D avatars that look around, work, or fall asleep.
 * No framework imports; nothing touches the document at import time.
 */

/* ── the eighteen ───────────────────────────────────────────────────
   Shape × material × mood is the whole space: six silhouettes, three
   material recipes, three working states. The mood is what the eyes
   do; the shape is what they are drawn in. */
var SHAPES = [
  { id: "capsule", name: "胶囊" },
  { id: "circle", name: "圆球" },
  { id: "square", name: "圆方" },
  { id: "hex", name: "六角" },
  { id: "drop", name: "水滴" },
  { id: "tablet", name: "药片" }
];

var MATERIALS = [
  { id: "glass", name: "玻璃" },
  { id: "clay", name: "陶土" },
  { id: "metal", name: "金属" }
];

var MOODS = [
  { id: "idle", name: "张望" },
  { id: "work", name: "工作" },
  { id: "sleep", name: "睡眠" }
];

var SIZES = [140, 200, 260];

/* ── palettes ───────────────────────────────────────────────────────
   One ink per material, plus the light that sits on it. The stage is
   pure white, so every value here is chosen to survive that. */
var PALETTE = {
  glass: { body: "#EDEFF3", inner: "#DDE2EA", rim: "#C7CED9", ink: "#2A2F3A", glow: "#7C8CA6" },
  clay: { body: "#E4D3C4", inner: "#D6C1AF", rim: "#BDA48F", ink: "#3A2C22", glow: "#A47B5E" },
  metal: { body: "#D7DBE0", inner: "#C3C8CF", rim: "#9AA1AA", ink: "#23272E", glow: "#6E7A88" }
};

var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
var lerp = function (a, b, t) { return a + (b - a) * t; };
var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

/* ── silhouette ─────────────────────────────────────────────────────
   Every shape is built from the same unit square so the canvas can place
   any of them without a lookup table of bounds. */
function shapePath(ctx, shape, x, y, w, h) {
  var r = Math.min(w, h) / 2;
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  } else if (shape === "square") {
    var k = r * 0.34;
    ctx.moveTo(x - r + k, y - r);
    ctx.arcTo(x + r, y - r, x + r, y + r, k);
    ctx.arcTo(x + r, y + r, x - r, y + r, k);
    ctx.arcTo(x - r, y + r, x - r, y - r, k);
    ctx.arcTo(x - r, y - r, x + r, y - r, k);
    ctx.closePath();
  } else if (shape === "hex") {
    for (var i = 0; i < 6; i++) {
      var a = (Math.PI / 3) * i - Math.PI / 2;
      var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  } else if (shape === "drop") {
    ctx.moveTo(x, y - r);
    ctx.bezierCurveTo(x + r * 0.52, y - r * 0.42, x + r, y + r * 0.08, x + r * 0.72, y + r * 0.62);
    ctx.bezierCurveTo(x + r * 0.4, y + r * 0.98, x - r * 0.4, y + r * 0.98, x - r * 0.72, y + r * 0.62);
    ctx.bezierCurveTo(x - r, y + r * 0.08, x - r * 0.52, y - r * 0.42, x, y - r);
    ctx.closePath();
  } else if (shape === "tablet") {
    var rr = h / 2;
    ctx.moveTo(x - w / 2 + rr, y - h / 2);
    ctx.lineTo(x + w / 2 - rr, y - h / 2);
    ctx.arc(x + w / 2 - rr, y, rr, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x - w / 2 + rr, y + h / 2);
    ctx.arc(x - w / 2 + rr, y, rr, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
  } else {
    var cr = h / 2;
    ctx.moveTo(x - w / 2 + cr, y - h / 2);
    ctx.lineTo(x + w / 2 - cr, y - h / 2);
    ctx.arc(x + w / 2 - cr, y, cr, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x - w / 2 + cr, y + h / 2);
    ctx.arc(x - w / 2 + cr, y, cr, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
  }
}

/* the silhouette's own box: capsule and tablet are wide, the rest square */
function shapeBox(shape, size) {
  if (shape === "capsule") return { w: size * 1.32, h: size * 0.74 };
  if (shape === "tablet") return { w: size * 1.24, h: size * 0.62 };
  if (shape === "drop") return { w: size * 0.88, h: size };
  return { w: size, h: size };
}

/* ── the face ───────────────────────────────────────────────────────
   Two eyes, no mouth: the mood is carried entirely by where the eyes
   point, how open they are, and whether they drift shut. Work adds a
   small sweeping dot beneath them; sleep tilts the whole head. */
function drawFace(ctx, x, y, w, h, P, look, mood, t) {
  var eyeR = Math.max(3, h * 0.075);
  var gap = w * 0.17;
  var eyeY = y - h * 0.04;

  /* where the gaze points: the pointer inside the stage, normalised to
     [-1, 1]; clamped so an eye never leaves the silhouette */
  var gx = clamp(look.x, -1, 1);
  var gy = clamp(look.y, -1, 1);

  var open = 1;
  if (mood === "sleep") open = 0.12;
  else if (mood === "work") open = 0.92;

  /* a slow blink on top of the mood: 160ms down and back up */
  var blink = 0;
  var cycle = t % 4.6;
  if (cycle < 0.16) blink = Math.sin((cycle / 0.16) * Math.PI);

  var lid = Math.max(0.08, open - blink * 0.9);

  var dx = gx * eyeR * 0.42;
  var dy = gy * eyeR * 0.42;
  if (mood === "sleep") { dx = 0; dy = 0; }

  [x - gap, x + gap].forEach(function (ex, i) {
    var wobble = mood === "work" ? Math.sin(t * 5.2 + i * 1.7) * eyeR * 0.12 : 0;
    var cx = ex + dx + wobble;
    var cy = eyeY + dy;
    /* the eye is written as a size, not a scale, so the corner radius
       stays round when the lid squashes it */
    var ew = eyeR * 2;
    var eh = Math.max(1.6, eyeR * 2 * lid);
    var rr = Math.min(ew / 2, eh / 2);
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - ew / 2, cy - eh / 2, ew, eh, rr);
    else ctx.rect(cx - ew / 2, cy - eh / 2, ew, eh);
    ctx.fillStyle = P.ink;
    ctx.fill();
  });

  if (mood === "work") {
    /* a small bar under the eyes that sweeps left to right and back */
    var sweep = Math.sin(t * 2.1);
    var bw = w * 0.2;
    var by = y + h * 0.2;
    ctx.beginPath();
    ctx.roundRect
      ? ctx.roundRect(x - bw / 2 + sweep * bw * 0.28, by, bw, Math.max(2, h * 0.028), h * 0.014)
      : ctx.rect(x - bw / 2 + sweep * bw * 0.28, by, bw, Math.max(2, h * 0.028));
    ctx.fillStyle = P.ink;
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/* ── the body ───────────────────────────────────────────────────────
   Three materials, three ways of putting light on the same silhouette:
   glass gets a soft top sheen and a rim, clay gets a matte gradient,
   metal gets a hard specular band. */
function drawBody(ctx, shape, x, y, w, h, P, glow) {
  shapePath(ctx, shape, x, y, w, h);

  var g = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  g.addColorStop(0, P.body);
  g.addColorStop(1, P.inner);
  ctx.fillStyle = g;
  ctx.fill();

  /* the rim: a hairline that keeps the white stage from swallowing the
     edge */
  ctx.lineWidth = Math.max(1, h * 0.008);
  ctx.strokeStyle = P.rim;
  ctx.stroke();

  if (glow > 0.01) {
    ctx.save();
    ctx.globalAlpha = glow * 0.5;
    ctx.beginPath();
    ctx.ellipse(x, y - h * 0.18, w * 0.3, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.filter = "blur(" + Math.max(4, h * 0.08) + "px)";
    ctx.fill();
    ctx.restore();
    ctx.filter = "none";
  }
}

/* ── the stage ──────────────────────────────────────────────────────
   Eighteen avatars in a grid that reflows with the canvas width. Each
   cell keeps its own gaze easing so the wall never moves in lockstep. */
var GAP_RATIO = 0.34;

function layoutGrid(count, width, height) {
  var cols = 6;
  if (width < 420) cols = 3;
  else if (width < 720) cols = 4;
  var rows = Math.ceil(count / cols);
  var cellW = width / cols;
  var cellH = height / Math.max(1, rows);
  var size = Math.min(cellW, cellH) * (1 - GAP_RATIO);
  return { cols: cols, rows: rows, cellW: cellW, cellH: cellH, size: size };
}

export function createBotAvatars(root, initial) {
  var opts = { height: null, reducedMotion: null, onReady: null };
  if (initial) for (var k0 in initial) if (initial[k0] !== undefined) opts[k0] = initial[k0];

  /* ── state ───────────────────────────────────────────────── */
  var state = {
    shape: "capsule",
    material: "glass",
    mood: "idle",
    size: 200,       /* one of SIZES, the per-avatar box */
    look: { x: 0, y: 0 },
    targetLook: { x: 0, y: 0 },
    time: 0,
  };
  var reduced = resolveReduced();
  var raf = 0;
  var last = 0;
  var disposed = false;
  var visSeen = true;

  function resolveReduced() {
    if (typeof opts.reducedMotion === "boolean") return opts.reducedMotion;
    return !!(typeof window !== "undefined" && window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ── DOM ────────────────────────────────────────────────── */
  root.classList.add("bav");
  var stage = document.createElement("div");
  stage.className = "bav-stage";
  var canvas = document.createElement("canvas");
  canvas.className = "bav-canvas";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "十八个智能体头像：张望、工作或睡眠");
  stage.appendChild(canvas);

  var divider = document.createElement("div");
  divider.className = "bav-divider";

  var controls = document.createElement("div");
  controls.className = "bav-controls";

  /* segmented control — short option sets get one */
  function segment(label, list, key) {
    var wrap = document.createElement("div");
    wrap.className = "bav-field";
    var lab = document.createElement("span");
    lab.className = "bav-label";
    lab.textContent = label;
    wrap.appendChild(lab);

    var group = document.createElement("div");
    group.className = "bav-seg";
    group.setAttribute("role", "radiogroup");
    group.setAttribute("aria-label", label);

    var btns = [];
    list.forEach(function (item, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "bav-seg-btn";
      b.textContent = item.name;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(state[key] === item.id));
      b.dataset.key = key;
      b.dataset.id = item.id;
      b.addEventListener("click", function () { set(key, item.id); });
      b.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1
          : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var next = (i + d + list.length) % list.length;
        btns[next].focus();
        set(key, list[next].id);
      });
      btns.push(b);
      group.appendChild(b);
    });
    wrap.appendChild(group);
    return { wrap: wrap, btns: btns, list: list };
  }

  var segShape = segment("造型", SHAPES, "shape");
  var segMaterial = segment("材质", MATERIALS, "material");
  var segMood = segment("状态", MOODS, "mood");

  /* size — long-ish option set, so it gets a white list popover */
  var sizeField = document.createElement("div");
  sizeField.className = "bav-field";
  var sizeLab = document.createElement("span");
  sizeLab.className = "bav-label";
  sizeLab.textContent = "尺寸（" + state.size + "）";
  sizeField.appendChild(sizeLab);

  var sizeBtn = document.createElement("button");
  sizeBtn.type = "button";
  sizeBtn.className = "bav-pop-btn";
  sizeBtn.setAttribute("aria-haspopup", "listbox");
  sizeBtn.setAttribute("aria-expanded", "false");
  sizeBtn.textContent = state.size + " px";
  sizeField.appendChild(sizeBtn);

  var pop = document.createElement("div");
  pop.className = "bav-pop";
  pop.setAttribute("role", "listbox");
  pop.setAttribute("aria-label", "头像尺寸");
  pop.hidden = true;
  var popItems = [];
  SIZES.forEach(function (s, i) {
    var it = document.createElement("button");
    it.type = "button";
    it.className = "bav-pop-item";
    it.setAttribute("role", "option");
    it.setAttribute("aria-selected", String(state.size === s));
    it.textContent = s + " px";
    it.addEventListener("click", function () { setSize(s); closePop(); sizeBtn.focus(); });
    popItems.push(it);
    pop.appendChild(it);
  });
  sizeField.appendChild(pop);

  function openPop() {
    pop.hidden = false;
    sizeBtn.setAttribute("aria-expanded", "true");
    var idx = SIZES.indexOf(state.size);
    if (idx >= 0) popItems[idx].focus();
  }
  function closePop() {
    pop.hidden = true;
    sizeBtn.setAttribute("aria-expanded", "false");
  }
  sizeBtn.addEventListener("click", function () {
    if (pop.hidden) openPop(); else closePop();
  });
  sizeBtn.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPop();
    }
  });
  pop.addEventListener("keydown", function (e) {
    var idx = popItems.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); closePop(); sizeBtn.focus(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); popItems[(idx + 1) % popItems.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); popItems[(idx - 1 + popItems.length) % popItems.length].focus(); }
    else if (e.key === "Home") { e.preventDefault(); popItems[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); popItems[popItems.length - 1].focus(); }
  });

  /* the slider — the value is always written next to the track */
  var slideField = document.createElement("div");
  slideField.className = "bav-field";
  var slideLab = document.createElement("label");
  slideLab.className = "bav-label";
  slideLab.htmlFor = "bav-zoom";
  slideLab.textContent = "缩放 " + state.size + "%";
  var slider = document.createElement("input");
  slider.type = "range";
  slider.id = "bav-zoom";
  slider.className = "bav-range";
  slider.min = "140";
  slider.max = "260";
  slider.step = "60";
  slider.value = String(state.size);
  slider.addEventListener("input", function () {
    var v = Number(slider.value);
    slideLab.textContent = "缩放 " + v + "%";
    state.size = v;
    sizeLab.textContent = "尺寸（" + v + "）";
    sizeBtn.textContent = v + " px";
    draw();
  });
  slideField.appendChild(slideLab);
  slideField.appendChild(slider);

  controls.appendChild(segShape.wrap);
  controls.appendChild(segMaterial.wrap);
  controls.appendChild(segMood.wrap);
  controls.appendChild(sizeField);
  controls.appendChild(slideField);

  root.appendChild(stage);
  root.appendChild(divider);
  root.appendChild(controls);

  /* ── setters ─────────────────────────────────────────────── */
  function set(key, id) {
    state[key] = id;
    var seg = key === "shape" ? segShape : key === "material" ? segMaterial : segMood;
    seg.btns.forEach(function (b) {
      b.setAttribute("aria-checked", String(b.dataset.id === id));
    });
    draw();
  }
  function setSize(v) {
    state.size = v;
    slider.value = String(v);
    slideLab.textContent = "缩放 " + v + "%";
    sizeLab.textContent = "尺寸（" + v + "）";
    sizeBtn.textContent = v + " px";
    popItems.forEach(function (it) { it.setAttribute("aria-selected", String(it.textContent === v + " px")); });
    draw();
  }

  /* ── render ──────────────────────────────────────────────── */
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = stage.clientWidth || 720;
    var h = opts.height || stage.clientHeight || 420;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    return { w: w, h: h, dpr: dpr };
  }

  function draw() {
    var box = resize();
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(box.dpr, 0, 0, box.dpr, 0, 0);
    ctx.clearRect(0, 0, box.w, box.h);

    var P = PALETTE[state.material] || PALETTE.glass;
    var grid = layoutGrid(18, box.w, box.h);

    for (var i = 0; i < 18; i++) {
      var col = i % grid.cols;
      var row = Math.floor(i / grid.cols);
      var cx = grid.cellW * (col + 0.5);
      var cy = grid.cellH * (row + 0.5);
      var sb = shapeBox(state.shape, grid.size);
      var scale = state.size / 200;
      var w = sb.w * scale;
      var h = sb.h * scale;
      /* sleep tilts the head a little, work sits upright */
      var tilt = state.mood === "sleep" ? -0.12 : 0;
      ctx.save();
      ctx.translate(cx, cy);
      if (tilt) ctx.rotate(tilt);
      drawBody(ctx, state.shape, 0, 0, w, h, P, state.material === "glass" ? 1 : 0);
      drawFace(ctx, 0, 0, w, h, P, effLook(i), state.mood, state.time);
      ctx.restore();
    }
  }

  /* each avatar drifts a little off the shared gaze so the wall breathes */
  function effLook(i) {
    var sway = reduced ? 0 : Math.sin(state.time * 0.7 + i * 0.9) * 0.06;
    return { x: state.look.x + sway, y: state.look.y + sway * 0.6 };
  }

  /* ── loop ────────────────────────────────────────────────── */
  function frame(now) {
    raf = 0;
    if (disposed) return;
    var dt = clamp((now - last) / 1000, 0, 0.04);
    last = now;
    state.time += dt;

    var f = 1 - Math.exp(-8 * dt);
    state.look.x += (state.targetLook.x - state.look.x) * f;
    state.look.y += (state.targetLook.y - state.look.y) * f;

    draw();

    var moving = !reduced && (state.mood !== "idle" ||
      Math.abs(state.look.x - state.targetLook.x) > 0.004 ||
      Math.abs(state.look.y - state.targetLook.y) > 0.004);
    if (moving && visSeen && !document.hidden) kick();
  }

  function kick() {
    if (disposed || raf) return;
    if (!last) last = performance.now() - 16.7;
    raf = requestAnimationFrame(frame);
  }

  /* ── input ───────────────────────────────────────────────── */
  function onMove(e) {
    var r = stage.getBoundingClientRect();
    state.targetLook.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    state.targetLook.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    if (!reduced) kick(); else draw();
  }
  function onLeave() {
    state.targetLook.x = 0;
    state.targetLook.y = 0;
    if (!reduced) kick(); else draw();
  }
  function onDocClick(e) {
    if (!pop.hidden && !sizeField.contains(e.target)) closePop();
  }

  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerleave", onLeave);
  document.addEventListener("pointerdown", onDocClick);

  var io = null;
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(function (entries) {
      visSeen = entries[0].isIntersecting;
      if (visSeen) { draw(); if (!reduced) kick(); }
    });
    io.observe(canvas);
  }

  var ro = null;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(function () { draw(); });
    ro.observe(stage);
  } else {
    window.addEventListener("resize", draw);
  }

  /* ── public ──────────────────────────────────────────────── */
  function update(next) {
    if (!next) return;
    var prevReduced = reduced;
    for (var k in next) if (next[k] !== undefined) opts[k] = next[k];
    reduced = resolveReduced();
    if (prevReduced !== reduced) {
      if (reduced) { cancelAnimationFrame(raf); raf = 0; }
      else kick();
    }
    draw();
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    raf = 0;
    if (io) io.disconnect();
    if (ro) ro.disconnect(); else window.removeEventListener("resize", draw);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("pointerdown", onDocClick);
    canvas.width = 1;
    canvas.height = 1;
    root.classList.remove("bav");
    while (root.firstChild) root.removeChild(root.firstChild);
  }

  draw();
  if (!reduced) kick();
  return { update: update, destroy: destroy, canvas: canvas };
}

/* ── styles ────────────────────────────────────────────────────────
   Pure white stage, a hairline divider, then the controls. Nothing is
   loaded from outside. */
export var STYLES = [
  ".bav{display:flex;flex-direction:column;width:100%;height:100%;background:#fff;",
  "  font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',Roboto,Helvetica,Arial,sans-serif;",
  "  color:#111;box-sizing:border-box;}",
  ".bav *,.bav *::before,.bav *::after{box-sizing:border-box;}",
  ".bav-stage{position:relative;flex:1 1 auto;min-height:0;display:flex;align-items:center;",
  "  justify-content:center;padding:24px;overflow:hidden;}",
  ".bav-canvas{display:block;max-width:100%;max-height:100%;}",
  ".bav-divider{flex:0 0 auto;height:1px;background:#ececee;margin:0 24px;}",
  ".bav-controls{flex:0 0 auto;display:flex;flex-wrap:wrap;align-items:flex-end;gap:16px 24px;",
  "  padding:20px 20px 24px;min-width:0;}",
  ".bav-field{display:flex;flex-direction:column;gap:8px;min-width:0;max-width:100%;}",
  ".bav-label{font-size:12px;font-weight:500;color:#71717a;letter-spacing:.01em;}",
  ".bav-seg{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:#f4f4f5;",
  "  border:1px solid #e4e4e7;max-width:100%;overflow-x:auto;scrollbar-width:none;}",
  ".bav-seg::-webkit-scrollbar{display:none;}",
  ".bav-seg-btn{appearance:none;border:0;background:transparent;border-radius:7px;",
  "  padding:6px 12px;font:inherit;font-size:13px;font-weight:500;color:#52525b;",
  "  cursor:pointer;transition:background-color .16s ease,color .16s ease;",
  "  -webkit-tap-highlight-color:transparent;}",
  ".bav-seg-btn:hover{background:#fff;color:#18181b;}",
  ".bav-seg-btn[aria-checked='true']{background:#fff;color:#111;box-shadow:0 1px 2px rgba(0,0,0,.08);}",
  ".bav-seg-btn:focus-visible{outline:2px solid #18181b;outline-offset:2px;}",
  ".bav-pop-btn{appearance:none;border:1px solid #e4e4e7;background:#fff;border-radius:10px;",
  "  padding:8px 14px;font:inherit;font-size:13px;font-weight:500;color:#18181b;cursor:pointer;",
  "  min-width:96px;text-align:left;transition:border-color .16s ease;}",
  ".bav-pop-btn:hover{border-color:#a1a1aa;}",
  ".bav-pop-btn:focus-visible{outline:2px solid #18181b;outline-offset:2px;}",
  ".bav-field:has(.bav-pop){position:relative;}",
  ".bav-pop{position:absolute;left:0;bottom:calc(100% + 6px);z-index:20;display:flex;",
  "  flex-direction:column;gap:2px;min-width:120px;padding:4px;border-radius:10px;",
  "  background:#fff;border:1px solid #e4e4e7;box-shadow:0 8px 24px rgba(0,0,0,.12);}",
  ".bav-pop[hidden]{display:none;}",
  ".bav-pop-item{appearance:none;border:0;background:transparent;border-radius:7px;padding:7px 10px;",
  "  font:inherit;font-size:13px;text-align:left;color:#18181b;cursor:pointer;}",
  ".bav-pop-item:hover{background:#f4f4f5;}",
  ".bav-pop-item[aria-selected='true']{background:#f4f4f5;font-weight:600;}",
  ".bav-pop-item:focus-visible{outline:2px solid #18181b;outline-offset:-2px;}",
  ".bav-range{-webkit-appearance:none;appearance:none;width:160px;max-width:100%;height:4px;border-radius:2px;",
  "  background:#e4e4e7;outline:none;}",
  ".bav-range::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;",
  "  background:#18181b;cursor:pointer;}",
  ".bav-range::-moz-range-thumb{width:16px;height:16px;border:0;border-radius:50%;",
  "  background:#18181b;cursor:pointer;}",
  ".bav-range:focus-visible{outline:2px solid #18181b;outline-offset:6px;border-radius:2px;}",
  "@media (prefers-reduced-motion: reduce){.bav-seg-btn,.bav-pop-btn{transition:none;}}"
].join("\n");

export function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("bav-styles")) return;
  var el = document.createElement("style");
  el.id = "bav-styles";
  el.textContent = STYLES;
  (document.head || document.documentElement).appendChild(el);
}
