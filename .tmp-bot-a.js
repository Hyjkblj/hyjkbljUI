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
