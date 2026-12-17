"use strict";

/* AsciiSharksEngine — character sharks and a schooling sea.
 * Framework-agnostic. Canvas 2D. No remote assets.
 */

var TAU = Math.PI * 2;
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
var smoothstep = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
var lerp = function (a, b, t) { return a + (b - a) * t; };

/* stable texture hash — same (x,y,z) always yields the same value */
function hash(x, y, z) {
  var h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/* per-instance mulberry32 so two seas never share a random stream */
function makeRng(seed) {
  var s = seed | 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── fish species ───────────────────────────────────────────────────
   [cruise, max, min, weight, [groupMin, groupMax], [spacingX, spacingY],
    align, cohesion, jitter, mill, verticalDrag] */
var FISH = [
  { id: "sardine",    cruise: 36, max: 64, min: 18, weight: 3, group: [18, 28], spacing: [1.8, 1.1], align: 1.6, coag: 1.6, jitter: 40, mill: 70, vDrag: 0.5 },
  { id: "anchovy",    cruise: 46, max: 78, min: 22, weight: 3, group: [20, 32], spacing: [1.5, 1.0], align: 3.2, coag: 0.45, jitter: 30, mill: 0, vDrag: 1.4 },
  { id: "silverside", cruise: 40, max: 70, min: 20, weight: 3, group: [12, 20], spacing: [2.0, 1.1], align: 2.4, coag: 1.1, jitter: 35, mill: 0, vDrag: 1.6 },
  { id: "mackerel",   cruise: 32, max: 60, min: 16, weight: 2, group: [5, 9],   spacing: [2.6, 1.3], align: 2.0, coag: 0.9, jitter: 25, mill: 0, vDrag: 2.0 },
  { id: "goby",       cruise: 26, max: 56, min: 10, weight: 1, group: [8, 12],  spacing: [1.4, 1.1], align: 0.35, coag: 1.4, jitter: 110, mill: 0, vDrag: 0.3 }
];

/* ── shark species ──────────────────────────────────────────────────
   Every profile is a piecewise half-width function of the normalised
   arc length s, multiplied by the shark length L. */
var SHARKS = {
  classic: {
    name: "大白鲨",
    pec: [0.15, 0.43, 0.55, 0.26], pel: [0.57, 0.65, 0.69, 0.085], fork: 0.085,
    d1: [0.33, 0.47], d2: [0.71, 0.76], eye: [0.10, 0.14], gill: [0.19, 0.29],
    rgb: [0.92, 0.97, 1.05], halfW: null, head: null
  },
  hammerhead: {
    name: "锤头鲨",
    pec: [0.17, 0.40, 0.50, 0.22], pel: [0.56, 0.63, 0.67, 0.075], fork: 0.11,
    d1: [0.28, 0.44], d2: [0.70, 0.74], eye: null, gill: [0.16, 0.26],
    rgb: [0.96, 0.98, 0.90],
    head: { start: 0.045, to: 0.30, peak: 0.106, rest: 0.92, ham: [0.17, 0.035, 0.09, 0] }
  },
  tiger: {
    name: "虎鲨",
    pec: [0.15, 0.42, 0.53, 0.25], pel: [0.57, 0.65, 0.69, 0.085], fork: 0.095,
    d1: [0.33, 0.46], d2: [0.71, 0.75], eye: [0.08, 0.12], gill: [0.19, 0.28],
    rgb: [1.02, 0.95, 0.84], halfW: "tiger", head: null
  },
  zebra: {
    name: "斑马鲨",
    pec: [0.12, 0.30, 0.36, 0.19], pel: [0.42, 0.48, 0.51, 0.065], fork: 0,
    d1: [0.36, 0.44], d2: [0.49, 0.53], eye: [0.06, 0.09], gill: [0.13, 0.20],
    rgb: [1.08, 0.97, 0.74], halfW: "zebra", head: null
  },
  greathammer: {
    name: "大锤头鲨",
    pec: [0.16, 0.38, 0.49, 0.24], pel: [0.55, 0.62, 0.67, 0.085], fork: 0.13,
    d1: [0.24, 0.45], d2: [0.68, 0.74], eye: null, gill: [0.15, 0.25],
    rgb: [0.86, 0.93, 1.02],
    head: { start: 0.04, to: 0.30, peak: 0.11, rest: 0.95, ham: [0.21, 0.006, 0.085, 0.014] }
  },
  mako: {
    name: "灰鲭鲨",
    pec: [0.18, 0.40, 0.50, 0.21], pel: [0.58, 0.64, 0.68, 0.06], fork: 0.13,
    d1: [0.34, 0.45], d2: [0.76, 0.79], eye: [0.11, 0.15], gill: [0.20, 0.30],
    rgb: [0.78, 0.90, 1.20], halfW: "mako", head: null
  },
  thresher: {
    name: "长尾鲨",
    pec: [0.12, 0.27, 0.36, 0.20], pel: [0.37, 0.41, 0.44, 0.045], fork: 0,
    d1: [0.24, 0.32], d2: [0.45, 0.47], eye: [0.05, 0.10], gill: [0.11, 0.18],
    rgb: [1.00, 0.90, 1.08], halfW: "thresher", head: null
  },
  nurse: {
    name: "护士鲨",
    pec: [0.16, 0.34, 0.40, 0.17], pel: [0.45, 0.52, 0.55, 0.075], fork: 0,
    d1: [0.50, 0.58], d2: [0.63, 0.69], eye: [0.05, 0.075], gill: [0.14, 0.22],
    rgb: [1.10, 0.96, 0.76], halfW: "nurse", head: null
  }
};

/* the plain body: head bulge, a long taper, then the caudal peduncle */
function baseHalfW(s) {
  if (s < 0.13) return 0.09 * Math.pow(Math.sin((s / 0.13) * Math.PI / 2), 0.95);
  if (s < 0.30) return 0.09 + 0.016 * smoothstep(0.13, 0.30, s);
  if (s < 0.84) return 0.019 + 0.087 * Math.pow(1 - (s - 0.30) / 0.54, 1.25);
  var k = (s - 0.84) / 0.16;
  return 0.019 * (1 - k) + 0.012 * Math.sin(k * Math.PI);
}

function tigerHalfW(s) {
  if (s < 0.13) return 0.1 * Math.pow(Math.sin((s / 0.13) * Math.PI / 2), 0.45);
  if (s < 0.30) return 0.1 + 0.014 * smoothstep(0.13, 0.30, s);
  if (s < 0.84) return 0.019 + 0.095 * Math.pow(1 - (s - 0.30) / 0.54, 1.2);
  return baseHalfW(s);
}

function zebraHalfW(s) {
  if (s < 0.1) return 0.075 * Math.pow(Math.sin((s / 0.1) * Math.PI / 2), 0.7);
  if (s < 0.28) return 0.075 + 0.025 * smoothstep(0.1, 0.28, s);
  if (s < 0.55) return 0.022 + 0.078 * Math.pow(1 - (s - 0.28) / 0.27, 1.1);
  var k = (s - 0.55) / 0.45;
  return 0.022 * (1 - k * k) + 0.012 * Math.sin(k * Math.PI);
}

function makoHalfW(s) {
  if (s < 0.17) return 0.088 * Math.pow(Math.sin((s / 0.17) * Math.PI / 2), 1.5);
  if (s < 0.32) return 0.088 + 0.012 * smoothstep(0.17, 0.32, s);
  if (s < 0.86) return 0.014 + 0.086 * Math.pow(1 - (s - 0.32) / 0.54, 1.45);
  var k = (s - 0.86) / 0.14;
  return 0.014 * (1 - k) + 0.01 * Math.sin(k * Math.PI);
}

function thresherHalfW(s) {
  if (s < 0.08) return 0.07 * Math.pow(Math.sin((s / 0.08) * Math.PI / 2), 0.75);
  if (s < 0.2) return 0.07 + 0.02 * smoothstep(0.08, 0.2, s);
  if (s < 0.48) return 0.012 + 0.078 * Math.pow(1 - (s - 0.2) / 0.28, 1.3);
  var k = (s - 0.48) / 0.52;
  return 0.012 * (1 - k) + 0.006 * Math.sin(0.9 * k * Math.PI) + 0.002;
}

function nurseHalfW(s) {
  if (s < 0.08) return 0.085 * Math.pow(Math.sin((s / 0.08) * Math.PI / 2), 0.4);
  if (s < 0.3) return 0.085 + 0.02 * smoothstep(0.08, 0.3, s);
  if (s < 0.72) return 0.022 + 0.083 * Math.pow(1 - (s - 0.3) / 0.42, 1.1);
  var k = (s - 0.72) / 0.28;
  return 0.022 * (1 - k * k) + 0.014 * Math.sin(k * Math.PI);
}

var PROFILES = {
  base: baseHalfW, tiger: tigerHalfW, zebra: zebraHalfW,
  mako: makoHalfW, thresher: thresherHalfW, nurse: nurseHalfW
};

/* half-width at s, including the hammer heads' wing spread */
function halfWAt(kind, s) {
  var spec = SHARKS[kind] || SHARKS.classic;
  var fn = PROFILES[spec.halfW || "base"] || baseHalfW;
  if (spec.head) {
    var h = spec.head;
    if (s < h.to) {
      var t = s / h.to;
      return h.start + (h.peak - h.start) * smoothstep(0, 1, t);
    }
    return h.rest * fn(s);
  }
  return fn(s);
}

/* ── the sea ────────────────────────────────────────────────────────
   Everything below runs on a fixed 1/60 step. The canvas only samples
   the result. */
function createSea(W, H, cw, ch, rng, fishCount, sharkSpecs) {
  var fish = [];
  var sharks = [];
  var bucket = Math.max(ch * 3, cw * 5.5);
  var millDir = rng() < 0.5 ? 1 : -1;

  /* spawn schooling groups until the requested head count is met */
  var total = fishCount;
  var pool = [];
  FISH.forEach(function (f) { for (var i = 0; i < f.weight; i++) pool.push(f); });

  while (fish.length < total) {
    var spec = pool[Math.floor(rng() * pool.length)];
    var gmin = spec.group[0], gmax = spec.group[1];
    var n = gmin + Math.floor(rng() * (gmax - gmin + 1));
    n = Math.min(n, total - fish.length);
    if (n <= 0) break;
    var cx = W * (0.06 + rng() * 0.88);
    var cy = H * (0.08 + rng() * 0.84);
    var dir = rng() < 0.5 ? Math.PI : 0;
    dir += (rng() - 0.5) * 1.0;
    var spreadX = spec.spacing[0] * cw * Math.sqrt(n);
    var spreadY = spec.spacing[1] * ch * Math.sqrt(n) * 0.6;
    for (var i = 0; i < n; i++) {
      fish.push({
        spec: spec,
        x: clamp(cx + (rng() - 0.5) * spreadX * 2, 4, W - 4),
        y: clamp(cy + (rng() - 0.5) * spreadY * 2, 4, H - 4),
        vx: Math.cos(dir) * spec.cruise,
        vy: Math.sin(dir) * spec.cruise,
        angle: dir,
        depth: 0.55 + rng() * 0.45,
        phase: rng() * TAU,
        alarm: 0,
        alive: true,
        turn: 0,
        bucket: 0,
        cell: -1
      });
    }
  }

  sharkSpecs.forEach(function (sp, i) {
    var L = clamp(Math.min(W, H) * 0.44, 170, 430) * sp.size;
    var radius = Math.min(W, H) * (0.28 + rng() * 0.12);
    var ang = (i / sharkSpecs.length) * TAU + (rng() - 0.5) * 0.8;
    var spin = i % 2 === 0 ? 1 : -1;
    var nodes = [];
    var hx = W / 2 + Math.cos(ang) * radius;
    var hy = H / 2 + Math.sin(ang) * radius * 0.72;
    var heading = Math.atan2(Math.cos(ang) * 0.72, -Math.sin(ang)) + (spin > 0 ? 0 : Math.PI);
    nodes.push({ x: hx, y: hy });
    for (var k = 1; k < 20; k++) {
      nodes.push({ x: hx - Math.cos(heading) * (L / 19) * k, y: hy - Math.sin(heading) * (L / 19) * k });
    }
    sharks.push({
      kind: sp.kind, spec: SHARKS[sp.kind] || SHARKS.classic, size: sp.size, L: L, baseL: L,
      spin: spin, nodes: nodes, heading: heading, speed: 30, wander: 0, turn: 0,
      hunger: 0.25 + rng() * 0.5, phase: rng() * TAU, orbit: radius, id: i,
      prey: null, preyScore: Infinity, hunting: false, closing: 0
    });
  });

  var grid = new Map();
  function keyOf(bx, by) { return bx * 100003 + by; }

  function buildHash() {
    grid.clear();
    for (var i = 0; i < fish.length; i++) {
      var f = fish[i];
      if (!f.alive) continue;
      var bx = Math.floor(f.x / bucket), by = Math.floor(f.y / bucket);
      f.bucket = bx * 100003 + by;
      var k = keyOf(bx, by);
      var arr = grid.get(k);
      if (!arr) { arr = []; grid.set(k, arr); }
      arr.push(f);
    }
  }

  function neighbours(f, out) {
    out.length = 0;
    var bx = Math.floor(f.x / bucket), by = Math.floor(f.y / bucket);
    var R = bucket;
    for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
      var arr = grid.get(keyOf(bx + dx, by + dy));
      if (!arr) continue;
      for (var i = 0; i < arr.length; i++) {
        var o = arr[i];
        if (o === f || !o.alive) continue;
        var vx = o.x - f.x, vy = o.y - f.y;
        if (vx * vx + vy * vy > R * R) continue;
        if (Math.cos(o.angle - f.angle) < -0.6) continue;
        out.push(o);
      }
    }
    return out;
  }

  var nbuf = [];

  function stepFish(dt, pointer) {
    buildHash();
    for (var i = 0; i < fish.length; i++) {
      var f = fish[i];
      if (!f.alive) continue;
      var spec = f.spec;
      var ax = 0, ay = 0;

      neighbours(f, nbuf);
      var sx = 0, sy = 0, mx = 0, my = 0, avx = 0, avy = 0, same = 0, maxAlarm = 0;
      var ex = spec.spacing[0] * cw * (1 + 1.8 * f.alarm);
      var ey = spec.spacing[1] * ch * (1 + 1.8 * f.alarm);
      for (var n = 0; n < nbuf.length; n++) {
        var o = nbuf[n];
        var dx = o.x - f.x, dy = o.y - f.y;
        var qx = dx / ex, qy = dy / ey;
        var ql = Math.hypot(qx, qy);
        if (ql < 1 && ql > 1e-4) {
          var w = (1 - ql) / ql;
          sx -= qx * w; sy -= qy * w;
        }
        if (o.spec !== spec) {
          var dd = Math.hypot(dx, dy), rr = cw * 3;
          if (dd < rr && dd > 1e-3) {
            ax += ((dx / dd) * 0.6 * (1 - dd / rr)) / dd;
            ay += ((dy / dd) * 0.6 * (1 - dd / rr)) / dd;
          }
        } else {
          same++;
          avx += o.vx; avy += o.vy;
          mx += dx; my += dy;
          if (o.alarm > maxAlarm) maxAlarm = o.alarm;
        }
      }
      ax += sx * 420; ay += sy * 420;

      if (same > 0) {
        avx /= same; avy /= same;
        if (Math.cos(avx * f.vx + avy * f.vy) < 0) continue;
        ax += (avx - f.vx) * 1.4 * spec.align;
        ay += (avy - f.vy) * 1.4 * spec.align;
        var cl = Math.hypot(mx, my);
        if (cl > 1e-3) {
          var co = spec.coag * (1 - 0.8 * f.alarm);
          ax += (mx / cl) * co * 12;
          ay += (my / cl) * co * 12;
          if (spec.mill > 0) {
            var tx = -my / cl, ty = mx / cl;
            ax += tx * millDir * spec.mill * (1 - f.alarm) * 0.12;
            ay += ty * millDir * spec.mill * (1 - f.alarm) * 0.12;
          }
        }
      }

      /* the fear term: nearest shark spine node 0..12, weight squared */
      var fear = 0;
      for (var s = 0; s < sharks.length; s++) {
        var sh = sharks[s];
        var rr2 = 0.6 * sh.L + 60;
        var best = Infinity, bx2 = 0, by2 = 0;
        for (var m = 0; m <= 12; m += 3) {
          var nd = sh.nodes[m];
          var ddx = nd.x - f.x, ddy = nd.y - f.y;
          var d2 = ddx * ddx + ddy * ddy;
          if (d2 < best) { best = d2; bx2 = ddx; by2 = ddy; }
        }
        var d = Math.sqrt(best);
        if (d < rr2 && d > 1e-3) {
          var w2 = (1 - d / rr2) * (1 - d / rr2);
          ax += 1100 * w2 * (-bx2 / d * 0.7 - Math.sin(sh.heading) * 0.9);
          ay += 1100 * w2 * (-by2 / d * 0.7 + Math.cos(sh.heading) * 0.9);
          var ff = Math.sqrt(w2);
          if (ff > fear) fear = ff;
        }
      }

      if (pointer && pointer.active) {
        var px = f.x - pointer.x, py = f.y - pointer.y;
        var pd = Math.hypot(px, py);
        if (pd < 130 && pd > 1e-3) {
          var pw = 1100 * Math.pow(1 - pd / 130, 2);
          ax += (px / pd) * pw;
          ay += (py / pd) * pw;
          var pf = 0.8 * (1 - pd / 130);
          if (pf > fear) fear = pf;
        }
      }

      f.alarm = Math.max(f.alarm * Math.exp(-0.7 * dt), fear);
      if (maxAlarm * 0.86 > f.alarm) {
        f.alarm += (maxAlarm * 0.86 - f.alarm) * Math.min(1, 6 * dt);
      }

      /* soft walls */
      var margin = 36;
      if (f.x < margin) ax += (margin - f.x) * 7;
      if (f.x > W - margin) ax -= (f.x - (W - margin)) * 7;
      if (f.y < margin) ay += (margin - f.y) * 7;
      if (f.y > H - margin) ay -= (f.y - (H - margin)) * 7;

      /* swirl field — the slow gyre that keeps the school moving */
      var t = arguments[2] || 0;
      var a = f.x / 260 + 0.07 * t, b = f.y / 310 - 0.05 * t, c = (f.x + f.y) / 190 + 0.11 * t;
      var u = (-Math.sin(a) * Math.sin(b) / 310 + 0.5 * Math.cos(c) / 190) * 3400;
      var v = (-Math.cos(a) * Math.cos(b) / 260 - 0.5 * Math.cos(c) / 190) * 3400;
      ax += u * 0.5;
      ay += v * 0.5;
      ax += (rng() - 0.5) * spec.jitter;
      ay += (rng() - 0.5) * spec.jitter;

      ay -= f.vy * spec.vDrag * (1 - 0.7 * f.alarm);

      var spd = Math.hypot(f.vx, f.vy) || 1;
      var target = spec.cruise * (1 + 1.3 * f.alarm);
      ax += (f.vx / spd) * (target - spd) * 1.6;
      ay += (f.vy / spd) * (target - spd) * 1.6;

      f.vx += ax * dt;
      f.vy += ay * dt;

      var ns = Math.hypot(f.vx, f.vy) || 1;
      var lo = spec.min, hi = spec.max * (1 + 1.8 * f.alarm);
      if (ns > hi) { f.vx *= hi / ns; f.vy *= hi / ns; ns = hi; }
      if (ns < lo) { f.vx *= lo / ns; f.vy *= lo / ns; ns = lo; }

      var want = Math.atan2(f.vy, f.vx);
      var diff = ((want - f.angle + Math.PI * 3) % TAU) - Math.PI;
      f.angle += diff * (1 - Math.exp(-8 * dt));
      f.turn += (diff - f.turn) * Math.min(1, 6 * dt);

      f.phase += dt * (7 + ns * 0.12);
      f.x = clamp(f.x + f.vx * dt, -60, W + 60);
      f.y = clamp(f.y + f.vy * dt, -60, H + 60);
    }
  }

  var preyTimer = 0;

  function stepSharks(dt, t, pointer) {
    for (var i = 0; i < sharks.length; i++) {
      var sh = sharks[i];
      sh.hunger = Math.min(1, sh.hunger + 0.03 * dt);

      /* pick a target twice a second */
      preyTimer += dt;
      if (preyTimer > 0.45) {
        preyTimer = 0;
        var bestF = null, bestScore = Infinity;
        var head = sh.nodes[0];
        var reach = 0.9 * sh.L + 160;
        var fx = Math.cos(sh.heading), fy = Math.sin(sh.heading);
        for (var f = 0; f < fish.length; f++) {
          var fi = fish[f];
          if (!fi.alive) continue;
          var dx = fi.x - head.x, dy = fi.y - head.y;
          var d = Math.hypot(dx, dy);
          if (d > reach || d < 1e-3) continue;
          var cos = (dx * fx + dy * fy) / d;
          if (cos < 0.2) continue;
          var score = d * (1 + 0.8 * (1 - cos)) * (1 + 0.07 * (nCount(fi) || 0));
          if (score < bestScore) { bestScore = score; bestF = fi; }
        }
        if (bestF && (!sh.prey || sh.preyScore < bestScore * 1.3)) {
          sh.prey = bestF; sh.preyScore = bestScore;
        }
        if (sh.prey && !sh.prey.alive) { sh.prey = null; sh.preyScore = Infinity; }
      }

      sh.wander += (rng() - 0.5) * dt * 3.2;
      sh.wander = clamp(sh.wander, -1.1, 1.1);

      var wantX = Math.cos(sh.heading) * 0.55, wantY = Math.sin(sh.heading) * 0.55;
      wantX += Math.cos(sh.wander); wantY += Math.sin(sh.wander);

      sh.hunting = false; sh.closing = 0;
      if (sh.hunger > 0.3 && sh.prey && sh.prey.alive) {
        var p = sh.prey;
        var px = p.x + p.vx * 0.35, py = p.y + p.vy * 0.35;
        var hx = sh.nodes[0].x, hy = sh.nodes[0].y;
        var ex = px - hx, ey = py - hy;
        var ed = Math.hypot(ex, ey) || 1;
        var pull = 1.4 + 2.6 * sh.hunger;
        wantX += (ex / ed) * pull;
        wantY += (ey / ed) * pull;
        sh.hunting = true;
        sh.closing = clamp(1 - ed / (0.9 * sh.L), 0, 1);
      } else {
        /* orbit the centre on an ellipse that breathes */
        var cxp = W / 2, cyp = H / 2;
        var ox = sh.nodes[0].x - cxp, oy = sh.nodes[0].y - cyp;
        var orad = sh.orbit * (1 + 0.15 * Math.sin(0.05 * t + sh.id));
        var ol = Math.hypot(ox, oy) || 1;
        var tx = -oy / ol * sh.spin, ty = ox / ol * sh.spin;
        var rx = (ox / ol), ry = (oy / ol);
        var corr = (ol - orad) / Math.max(orad, 1);
        wantX += (tx + rx * corr * 0.9) * 0.55;
        wantY += (ty + ry * corr * 0.9) * 0.55;
      }

      /* keep clear of the other sharks */
      for (var j = 0; j < sharks.length; j++) {
        if (j === i) continue;
        var o2 = sharks[j];
        var range = 0.45 * (sh.L + o2.L);
        for (var k = 0; k < 20; k += 4) {
          var ax2 = sh.nodes[k].x - o2.nodes[k].x, ay2 = sh.nodes[k].y - o2.nodes[k].y;
          var dd = Math.hypot(ax2, ay2);
          if (dd < range && dd > 1e-3) {
            wantX += (ax2 / dd) * 3 * (1 - dd / range);
            wantY += (ay2 / dd) * 3 * (1 - dd / range);
          }
        }
      }

      /* stay out of the title's ellipse in the middle */
      var tcx = W / 2, tcy = H / 2;
      var norm = Math.hypot((sh.nodes[0].x - tcx) / (0.3 * W), (sh.nodes[0].y - tcy) / (0.16 * H));
      if (norm < 1) {
        var wgt = (1 - norm) * (sh.hunting ? 1 : 2.5);
        wantX += ((sh.nodes[0].x - tcx) / (0.3 * W)) * wgt * 8;
        wantY += ((sh.nodes[0].y - tcy) / (0.16 * H)) * wgt * 8;
      }

      /* turn home near the edges */
      var h0 = sh.nodes[0];
      var edge = clamp(1 - Math.min(h0.x, W - h0.x) / (0.05 * sh.L + 40), 0, 1)
        + clamp(1 - Math.min(h0.y, H - h0.y) / (0.05 * sh.L + 40), 0, 1);
      if (edge > 0) {
        wantX += ((tcx - h0.x) / W) * 3.5 * Math.min(edge, 1);
        wantY += ((tcy - h0.y) / H) * 3.5 * Math.min(edge, 1);
      }

      var wantAngle = Math.atan2(wantY, wantX);
      var turnMax = Math.min(sh.hunting ? 1.7 + sh.closing : 0.8, sh.speed / (0.22 * sh.L));
      var da = ((wantAngle - sh.heading + Math.PI * 3) % TAU) - Math.PI;
      da = clamp(da, -turnMax * dt, turnMax * dt);
      sh.heading += da;
      sh.turn += (da / Math.max(dt, 1e-4) - sh.turn) * Math.min(1, 3 * dt);

      var cruise = 30 + 0.04 * sh.L;
      var targetSpeed = sh.hunting ? cruise * (1.45 + 1.5 * sh.closing) : cruise;
      sh.speed += (targetSpeed - sh.speed) * Math.min(1, 1.1 * dt);

      /* spine: head moves, the rest follows at exactly L/19 */
      var seg = sh.L / 19;
      var head = sh.nodes[0];
      head.x += Math.cos(sh.heading) * sh.speed * dt;
      head.y += Math.sin(sh.heading) * sh.speed * dt;
      for (var n2 = 1; n2 < 20; n2++) {
        var prev = sh.nodes[n2 - 1], cur = sh.nodes[n2];
        var vx2 = cur.x - prev.x, vy2 = cur.y - prev.y;
        var vl = Math.hypot(vx2, vy2) || 1;
        var nx = vx2 / vl, ny = vy2 / vl;
        /* cap the bend so the body can never fold back on itself */
        var maxBend = 0.16;
        var baseAng = Math.atan2(prev.y - (sh.nodes[Math.max(0, n2 - 2)].y), prev.x - (sh.nodes[Math.max(0, n2 - 2)].x));
        var ang = Math.atan2(ny, nx);
        var d2 = ((ang - baseAng + Math.PI * 3) % TAU) - Math.PI;
        d2 = clamp(d2, -maxBend, maxBend);
        ang = baseAng + d2;
        cur.x = prev.x + Math.cos(ang) * seg;
        cur.y = prev.y + Math.sin(ang) * seg;
      }

      sh.phase += dt * (2 + sh.speed / 24);

      /* eat: mouth radius at the head */
      var mouth = 0.05 * sh.L + 8;
      for (var f2 = 0; f2 < fish.length; f2++) {
        var fi2 = fish[f2];
        if (!fi2.alive) continue;
        var mdx = fi2.x - head.x, mdy = fi2.y - head.y;
        if (mdx * mdx + mdy * mdy < mouth * mouth && sh.hunger > 0.15) {
          fi2.alive = false;
          fi2.respawn = 3 + rng() * 5;
          sh.hunger -= 0.16;
          events.push({ type: "eat", x: fi2.x, y: fi2.y });
        }
      }
    }
  }

  function nCount(f) {
    var bx = Math.floor(f.x / bucket), by = Math.floor(f.y / bucket);
    var arr = grid.get(keyOf(bx, by));
    return arr ? arr.length : 0;
  }

  /* ── outline sampling ─────────────────────────────────────────────
     The drawn spine carries a travelling wave; each sample is projected
     back onto the nearest spine segment to get (s, signed offset). */
  function buildOutline(sh, cw, ch, aspect) {
    var pts = [];
    var seg = sh.L / 19;
    var wave = clamp(sh.speed / 60, 0.4, 1.4);
    for (var k = 0; k < 20; k++) {
      var s = k / 19;
      var a = sh.nodes[Math.max(0, k - 1)];
      var b = sh.nodes[Math.min(19, k + 1)];
      var tx = b.x - a.x, ty = b.y - a.y;
      var tl = Math.hypot(tx, ty) || 1;
      var nx = -ty / tl, ny = tx / tl;
      var off = sh.L * 0.05 * (0.1 + 0.9 * Math.pow(s, 1.8)) * wave * Math.sin(sh.phase - 5.2 * s);
      pts.push({
        x: sh.nodes[k].x + nx * off,
        y: sh.nodes[k].y + ny * off,
        s: s
      });
    }
    return pts;
  }

  /* ── shark skin ───────────────────────────────────────────────────
     The shark is rasterised into an offscreen cell buffer in its own
     local frame, so its skin cells ride with the body instead of
     sitting on the world grid. */
  var CHARSET = ":;t%SX8#@";
  var FINCHARS = "%;tS:";
  var RIDGECHARS = "@8%";
  var DARKCHARS = "#%@";
  var EDGE1 = ":;";
  var EDGE2 = ".'`";
  var COLORWAY = ["#e0892c", "#e03a32", "#b44ae0", "#33c8cc", "#3cb54a", "#3150e8", "#d9c14a"];

  function shadeColor(shade, depth, rgb, isRidge, isEye, isFin) {
    var v;
    if (isRidge) v = 226;
    else if (isEye) v = 12;
    else if (isFin) v = 40 + 120 * shade;
    else v = 46 + 160 * shade;
    v *= 0.7 + 0.3 * depth;
    var r = clamp(v * rgb[0], 0, 255);
    var g = clamp(v * rgb[1], 0, 255);
    var b = clamp(v * rgb[2] + 4, 0, 255);
    return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
  }

  function sampleShark(sh, x, y, cw, ch, out) {
    /* map world (x,y) into the shark's local (s, v) frame by projecting
       onto the nearest spine segment */
    var best = Infinity, bs = 0, bv = 0;
    for (var k = 0; k < 19; k++) {
      var a = sh.nodes[k], b = sh.nodes[k + 1];
      var ex = b.x - a.x, ey = b.y - a.y;
      var len2 = ex * ex + ey * ey;
      var t = len2 > 0 ? ((x - a.x) * ex + (y - a.y) * ey) / len2 : 0;
      t = clamp(t, 0, 1);
      var px = a.x + ex * t, py = a.y + ey * t;
      var ddx = x - px, ddy = y - py;
      var d = ddx * ddx + ddy * ddy;
      if (d < best) {
        best = d;
        bs = (k + t) / 19;
        var nx = -ey / Math.sqrt(len2 || 1), ny = ex / Math.sqrt(len2 || 1);
        bv = ddx * nx + ddy * ny;
      }
    }
    if (Math.sqrt(best) > sh.L * 0.4) return null;
    var s = bs, v = bv;
    var hw = halfWAt(sh.kind, s) * sh.L;
    var a2 = Math.abs(v) / Math.max(hw, 1e-3);
    var spec = sh.spec;

    /* fins */
    var fin = 0;
    function tri(r0, r1, ty, tx) {
      /* is (s,v) inside the triangle rooted from r0..r1 out to (ty,tx)? */
      var sv = (s - r0) / Math.max(r1 - r0, 1e-5);
      if (sv < 0 || sv > 1) return false;
      var edge = (1 - sv) * 0 + sv * 0;
      var root = ty * sh.L;
      var reach = tx * sh.L;
      var maxV = root + (1 - Math.abs(sv - 0.5) * 2) * reach;
      return Math.abs(v) <= Math.abs(maxV) && Math.abs(v) <= Math.abs(root) + Math.abs(reach);
    }
    if (tri(spec.pec[0], spec.pec[1], spec.pec[2], spec.pec[3])) fin = 1;
    if (tri(spec.pel[0], spec.pel[1], spec.pel[2], spec.pel[3])) fin = 1;

    /* dorsal fins sit on the centre line */
    var d1 = s >= spec.d1[0] && s <= spec.d1[1];
    var d2 = s >= spec.d2[0] && s <= spec.d2[1];
    var ridge = false, secondRidge = false;
    if (d1) {
      var dk = (s - spec.d1[0]) / Math.max(spec.d1[1] - spec.d1[0], 1e-5);
      if (dk > 0.35 && dk < 0.65) ridge = true;
      fin = fin || true;
    }
    if (d2) {
      var dk2 = (s - spec.d2[0]) / Math.max(spec.d2[1] - spec.d2[0], 1e-5);
      if (dk2 > 0.3 && dk2 < 0.7) secondRidge = true;
      fin = fin || true;
    }

    var eye = false;
    if (spec.eye && s >= spec.eye[0] && s <= spec.eye[1] && a2 > 0.35) eye = true;
    if (spec.head && a2 > 0.84) eye = true;

    var inBody = a2 <= 1;
    if (!inBody && !fin && !d1 && !d2) return null;

    /* stripes and spots */
    var dark = false;
    if (sh.kind === "tiger" && s > 0.2 && s < 0.9 && a2 < 0.85) {
      var st = Math.sin(18 * Math.PI * s + 0.35 * Math.sin(25 * v / sh.L + 5 * s));
      var thr = 0.65 - 0.5 * smoothstep(0.2, 0.42, s) + 0.4 * smoothstep(0.8, 0.9, s);
      dark = st > thr;
    }
    if (sh.kind === "zebra" && s > 0.07) {
      var gu = s / 0.06, gv = v / (0.045 * sh.L);
      var cu = Math.floor(gu), cv = Math.floor(gv);
      var ju = 0.25 + 0.5 * hash(cu, cv, sh.id);
      var jv2 = 0.25 + 0.5 * hash(cu, cv + 91, sh.id);
      var du = gu - cu - ju, dv = gv - cv - jv2;
      dark = du * du + dv * dv < 0.08;
    }

    /* shading: light from the upper left */
    var surfX = -0.6, surfY = -0.8;
    var shade = 0.58 - 0.42 * a2 * a2 + 0.26 * a2 * surfY;

    var ch2, col, block;
    if (ridge) { ch2 = RIDGECHARS[Math.floor(hash(Math.round(52 * s), Math.round(v / (0.9 * cw)), sh.id) * 3)]; }
    else if (secondRidge) { ch2 = RIDGECHARS[Math.floor(hash(3, Math.round(v), sh.id) * 3)]; }
    else if (eye) { ch2 = "o"; }
    else if (dark) { ch2 = DARKCHARS[Math.floor(hash(7, Math.round(v), sh.id) * 3)]; }
    else if (fin) { ch2 = FINCHARS[Math.floor(hash(5, Math.round(v), sh.id) * FINCHARS.length)]; }
    else if (a2 > 0.82) { ch2 = EDGE1[Math.floor(hash(9, Math.round(v), sh.id) * 2)]; block = false; }
    else { ch2 = CHARSET[clamp(Math.floor((1 - Math.max(0, Math.min(1, shade))) * (CHARSET.length - 1)), 0, CHARSET.length - 1)]; }
    block = block === undefined ? a2 < 0.6 : block;

    var isRidge = ridge || secondRidge;
    col = shadeColor(clamp(shade, 0, 1), sh.size, spec.rgb, isRidge, eye, !!fin);

    /* 9% of cells take a colour from the colourway, the next 4% go white */
    var pick = hash(Math.round(52 * s), Math.round(v / (0.9 * cw)), Math.floor(2.4 * sh.phase + (sh.id * 997) / 97));
    if (!eye && !isRidge) {
      if (pick < 0.09) col = COLORWAY[Math.floor(pick * 100) % COLORWAY.length];
      else if (pick < 0.13) col = "#ffffff";
    }

    out.ch = ch2;
    out.col = col;
    out.block = block;
    return out;
  }

  function draw(w2, h2, cw, ch, ctx2, off) {
    /* fish: one glyph per cell, the nearest fish wins */
    var claimed = new Set();
    for (var i = 0; i < fish.length; i++) {
      var f = fish[i];
      if (!f.alive) continue;
      var cx = Math.floor(f.x / cw), cy = Math.floor(f.y / ch);
      var key = cx * 4096 + cy;
      if (claimed.has(key)) continue;
      claimed.add(key);
      var shade2 = clamp(0.3 + 0.4 * (f.depth - 0.55) / 0.45 + 0.3 * Math.max(Math.abs(f.turn) / 3.5, f.alarm), 0, 1);
      var bucketIdx = Math.min(4, Math.floor(shade2 * 5));
      var alpha = [0.28, 0.42, 0.58, 0.74, 0.9][bucketIdx];
      ctx2.fillStyle = "rgba(230,238,255," + alpha + ")";
      ctx2.fillText("-", cx * cw + cw * 0.5, cy * ch + ch * 0.5 + 1);
    }
    /* sharks: nearest last so a close shark covers a far one */
    var ordered = sharks.slice().sort(function (a, b) { return a.size - b.size; });
    for (var s = 0; s < ordered.length; s++) {
      var sh = ordered[s];
      var bx0 = 0, by0 = 0;
      for (var k = 0; k < 20; k++) {
        bx0 = Math.min(bx0, sh.nodes[k].x); by0 = Math.min(by0, sh.nodes[k].y);
      }
      var span = sh.L * 1.2;
      var gx0 = Math.floor((sh.nodes[0].x - span) / cw), gx1 = Math.ceil((sh.nodes[0].x + span) / cw);
      var gy0 = Math.floor((sh.nodes[0].y - span) / ch), gy1 = Math.ceil((sh.nodes[0].y + span) / ch);
      var out = {};
      for (var yy = gy0; yy <= gy1; yy++) {
        for (var xx = gx0; xx <= gx1; xx++) {
          var px2 = xx * cw + cw * 0.5, py2 = yy * ch + ch * 0.5;
          if (sampleShark(sh, px2, py2, cw, ch, out)) {
            if (out.block) {
              ctx2.fillStyle = out.col;
              ctx2.fillRect(xx * cw + 1, yy * ch + 1, cw - 1, ch - 1);
            } else {
              ctx2.fillStyle = out.col;
              ctx2.fillText(out.ch, px2, py2 + 1);
            }
          }
        }
      }
    }
  }

  /* ── trail fields ─────────────────────────────────────────────────
     Two ping-ponged float grids: one for decaying energy, one for heat.
     Only cells above threshold are painted, so the sea has motion
     trails without ambient noise. */
  var energyA = null, energyB = null, heat = null, gw = 0, gh = 0;
  var events = [];

  function allocFields(w2, h2, cw, ch) {
    gw = Math.ceil(w2 / cw); gh = Math.ceil(h2 / ch);
    energyA = new Float32Array(gw * gh);
    energyB = new Float32Array(gw * gh);
    heat = new Float32Array(gw * gh);
  }

  function stamp(arr, x, y, cw, ch, radius, amount) {
    var cx = Math.floor(x / cw), cy = Math.floor(y / ch);
    for (var dy = -radius; dy <= radius; dy++) {
      for (var dx = -radius; dx <= radius; dx++) {
        var d = Math.sqrt(dx * dx * 1 + dy * dy * 1.96) / (radius + 1);
        if (d >= 1) continue;
        var xx = cx + dx, yy = cy + dy;
        if (xx < 0 || yy < 0 || xx >= gw || yy >= gh) continue;
        var i = yy * gw + xx;
        arr[i] = Math.min(1.6, arr[i] + amount * (1 - d));
      }
    }
  }

  function updateFields(dt, pointer) {
    if (!energyA) return;
    for (var i = 0; i < fish.length; i++) {
      var f = fish[i];
      if (!f.alive) continue;
      var xx = Math.floor(f.x / cw), yy = Math.floor(f.y / ch);
      if (xx < 0 || yy < 0 || xx >= gw || yy >= gh) continue;
      energyA[yy * gw + xx] += (0.012 + 0.03 * f.alarm) * dt * 60;
    }
    for (var s = 0; s < sharks.length; s++) {
      var sh = sharks[s];
      for (var k = 14; k < 20; k++) {
        var xx2 = Math.floor(sh.nodes[k].x / cw), yy2 = Math.floor(sh.nodes[k].y / ch);
        if (xx2 < 0 || yy2 < 0 || xx2 >= gw || yy2 >= gh) continue;
        energyA[yy2 * gw + xx2] += (0.05 + 0.0012 * sh.speed) * dt * 60;
      }
    }
    while (events.length) {
      var e = events.pop();
      var target = e.type === "eat" ? energyA : energyA;
      stamp(target, e.x, e.y, cw, ch, e.type === "eat" ? 3 : 6, e.type === "eat" ? 0.9 : 1.4);
      if (e.type === "eat") stamp(heat, e.x, e.y, cw, ch, 2, 1);
    }
    /* diffusion, then decay — the next buffer replaces the current one */
    for (var y2 = 0; y2 < gh; y2++) {
      for (var x2 = 0; x2 < gw; x2++) {
        var idx = y2 * gw + x2;
        var self = energyA[idx];
        var up = y2 > 0 ? energyA[idx - gw] : self;
        var dn = y2 < gh - 1 ? energyA[idx + gw] : self;
        var lf = x2 > 0 ? energyA[idx - 1] : self;
        var rt = x2 < gw - 1 ? energyA[idx + 1] : self;
        energyB[idx] = ((4 * self + up + dn + lf + rt) / 8) * Math.exp(-1.5 * dt);
        heat[idx] *= Math.exp(-2.2 * dt);
      }
    }
    var tmp = energyA; energyA = energyB; energyB = tmp;
  }

  function drawFields(ctx2, cw, ch) {
    if (!energyA) return;
    var size = Math.max(2, Math.round(cw * 0.19)) + 1;
    for (var y = 0; y < gh; y++) {
      for (var x = 0; x < gw; x++) {
        var i = y * gw + x;
        var e = energyA[i];
        if (e > 0.45) {
          var level = clamp(Math.floor((e - 0.45) * 5), 0, 5) + 1;
          ctx2.fillStyle = "rgba(110,230,255," + (level / 6).toFixed(3) + ")";
          ctx2.fillRect(x * cw + cw * 0.66 - size / 2, y * ch + ch * 0.64 - size / 2, size, size);
        }
        var h = heat[i];
        if (h > 0.08) {
          ctx2.fillStyle = h > 0.6 ? "rgba(255,120,70," + Math.min(1, h).toFixed(2) + ")"
                                  : "rgba(255,190,90," + Math.min(1, h).toFixed(2) + ")";
          ctx2.fillText(h > 0.6 ? "*" : "·", x * cw + cw * 0.5, y * ch + ch * 0.5 + 1);
        }
      }
    }
  }

  /* dead fish respawn from a random edge once their timer runs out */
  function reap(dt) {
    var dead = 0;
    for (var i = 0; i < fish.length; i++) {
      var f = fish[i];
      if (f.alive) continue;
      dead++;
      f.respawn -= dt;
      if (f.respawn <= 0) {
        var edge = Math.floor(rng() * 4);
        if (edge === 0) { f.x = rng() * W; f.y = -20; }
        else if (edge === 1) { f.x = W + 20; f.y = rng() * H; }
        else if (edge === 2) { f.x = rng() * W; f.y = H + 20; }
        else { f.x = -20; f.y = rng() * H; }
        var toC = Math.atan2(H / 2 - f.y, W / 2 - f.x) + (rng() - 0.5);
        f.vx = Math.cos(toC) * f.spec.cruise * 1.4;
        f.vy = Math.sin(toC) * f.spec.cruise * 1.4;
        f.angle = toC;
        f.alive = true;
        f.alarm = 0;
      }
    }
  }

  var sea = {
    fish: fish,
    sharks: sharks,
    allocFields: allocFields,
    updateFields: updateFields,
    drawFields: drawFields,
    stepFish: stepFish,
    stepSharks: stepSharks,
    reap: reap,
    draw: draw,
    resize: function (w2, h2) { W = w2; H = h2; },
    get W() { return W; },
    get H() { return H; }
  };
  return sea;
}

/* ── instance ───────────────────────────────────────────────────────
   Owns the canvas, the composer, the history popover and the loop. */
export var SPECIES = Object.keys(SHARKS);
export var FISH_SPECIES = FISH.map(function (f) { return f.id; });

export function createAsciiSharks(root, initial) {
  var opts = {
    theme: "light", paused: false, speed: 1, seed: 7, fishCount: null,
    sharks: null, showComposer: true, onSubmit: null, onVoiceInput: null,
    height: null, reducedMotion: null
  };
  if (initial) for (var k in initial) if (initial[k] !== undefined) opts[k] = initial[k];

  var reduced = resolveReduced();
  function resolveReduced() {
    if (typeof opts.reducedMotion === "boolean") return opts.reducedMotion;
    return !!(typeof window !== "undefined" && window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  root.classList.add("ash");
  var wrap = document.createElement("div");
  wrap.className = "ash-wrap";
  var canvas = document.createElement("canvas");
  canvas.className = "ash-canvas";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "字符鲨鱼与鱼群：俯视海洋，鲨鱼游动追逐小鱼");
  canvas.tabIndex = 0;
  wrap.appendChild(canvas);
  root.appendChild(wrap);

  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, cw = 12, ch = 17, dpr = 1;
  var sea = null;
  var rng = makeRng(opts.seed);
  var pointer = { x: 0, y: 0, active: false };
  var time = 0, acc = 0, raf = 0, last = 0, disposed = false, visible = true;

  /* corner cache so a shared grid is not repainted every frame */
  var gridCache = null;

  function buildSea() {
    var count = opts.fishCount != null ? clamp(opts.fishCount | 0, 0, 340)
      : clamp(Math.round((W * H) / 4400), 85, 340);
    var specs = opts.sharks && opts.sharks.length
      ? opts.sharks.slice(0, 8).map(function (s) {
          return { kind: SHARKS[s.kind] ? s.kind : "classic", size: clamp(s.size == null ? 1 : s.size, 0.35, 1.25) };
        })
      : [
          { kind: "hammerhead", size: 1 },
          { kind: "classic", size: 0.84 },
          { kind: "zebra", size: 0.77 },
          { kind: "thresher", size: 0.7 }
        ];
    rng = makeRng(opts.seed);
    sea = createSea(W, H, cw, ch, rng, count, specs);
    sea.allocFields(W, H, cw, ch);
    time = 0; acc = 0;
    /* warm up so the first painted frame is already a school */
    for (var i = 0; i < 240; i++) fixedStep(1 / 60);
    drawSea();
  }

  function fixedStep(dt) {
    if (!sea) return;
    time += dt;
    sea.stepFish(dt, pointer, time);
    sea.stepSharks(dt, time, pointer);
    sea.reap(dt);
    sea.updateFields(dt, pointer);
  }

  function layout() {
    var rect = wrap.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width || 972));
    var h = opts.height || Math.max(480, Math.round(rect.height || 880));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = clamp(Math.round(w / 124), 8, 13);
    ch = Math.round(cw * 1.45);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    canvas.style.setProperty("--ash-h", h + "px");
    wrap.style.height = h + "px";
    W = w; H = h;
    gridCache = null;
  }

  function drawGrid() {
    var g = document.createElement("canvas");
    g.width = canvas.width;
    g.height = canvas.height;
    var gc = g.getContext("2d");
    gc.scale(dpr, dpr);
    gc.fillStyle = "#000";
    gc.fillRect(0, 0, W, H);
    gc.strokeStyle = "rgba(255,255,255,.055)";
    gc.lineWidth = 1 / dpr;
    gc.beginPath();
    for (var x = 0; x <= W; x += cw) {
      var px = Math.round(x * dpr) / dpr + 0.5 / dpr;
      gc.moveTo(px, 0); gc.lineTo(px, H);
    }
    for (var y = 0; y <= H; y += ch) {
      var py = Math.round(y * dpr) / dpr + 0.5 / dpr;
      gc.moveTo(0, py); gc.lineTo(W, py);
    }
    gc.stroke();
    gridCache = g;
  }

  function drawSea() {
    if (!ctx || !sea) return;
    if (!gridCache) drawGrid();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(gridCache, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* fish and shark glyphs share one size: slightly larger than the cell
       so a one-glyph fish still reads as a mark rather than a dot */
    ctx.font = "600 " + Math.round(ch * 0.9) + "px 'Geist Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    sea.drawFields(ctx, cw, ch);
    sea.draw(W, H, cw, ch, ctx, null);
  }

  function frame(now) {
    raf = 0;
    if (disposed || !visible || opts.paused || reduced) return;
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt * clamp(opts.speed, 0.25, 2);
    var steps = 0;
    while (acc >= 1 / 60 && steps < 4) { fixedStep(1 / 60); acc -= 1 / 60; steps++; }
    if (steps === 4) acc = 0;
    drawSea();
    kick();
  }
  /* NOTE: the loop parks after each paused step; every manual redraw
     goes through drawSea() directly so a paused sea still answers input. */
  function kick() {
    if (disposed || !visible || opts.paused || reduced || raf) return;
    if (!last) last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  /* ── composer + history ─────────────────────────────────────────── */
  var composer = null, historyEl = null, textarea = null, sendBtn = null, attachBtn = null, micBtn = null;
  var files = [];
  var history = [];

  function buildComposer() {
    composer = document.createElement("div");
    composer.className = "ash-composer";

    var historyBtn = document.createElement("button");
    historyBtn.type = "button";
    historyBtn.className = "ash-history-btn";
    historyBtn.setAttribute("aria-haspopup", "listbox");
    historyBtn.setAttribute("aria-expanded", "false");
    historyBtn.innerHTML = "<span>History</span>";
    var chev = document.createElement("span");
    chev.className = "ash-chev";
    chev.innerHTML = "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>";
    historyBtn.appendChild(chev);

    historyEl = document.createElement("div");
    historyEl.className = "ash-history";
    historyEl.setAttribute("role", "listbox");
    historyEl.hidden = true;
    historyBtn.addEventListener("click", function () {
      historyEl.hidden = !historyEl.hidden;
      historyBtn.setAttribute("aria-expanded", String(!historyEl.hidden));
      renderHistory();
    });

    var hero = document.createElement("div");
    hero.className = "ash-hero";
    var title = document.createElement("h2");
    title.className = "ash-title";
    title.textContent = "what’s on your mind?";
    hero.appendChild(title);

    var panel = document.createElement("div");
    panel.className = "ash-panel";
    textarea = document.createElement("textarea");
    textarea.className = "ash-input";
    textarea.placeholder = "Ask anything...";
    textarea.maxLength = 2000;
    textarea.rows = 1;
    panel.appendChild(textarea);
    textarea.addEventListener("input", function () {
      textarea.style.height = "auto";
      textarea.style.height = clamp(textarea.scrollHeight, 34, 92) + "px";
      syncSend();
    });
    textarea.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        submit();
      }
      /* the sea must not receive space or R while typing */
      e.stopPropagation();
    });

    var row = document.createElement("div");
    row.className = "ash-row";

    attachBtn = document.createElement("button");
    attachBtn.type = "button";
    attachBtn.className = "ash-icon-btn ash-attach";
    attachBtn.title = "Attach";
    attachBtn.setAttribute("aria-label", "Attach files");
    attachBtn.innerHTML = "<svg width='19' height='19' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12h14'/><path d='M12 5v14'/></svg>";
    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.multiple = true;
    fileInput.style.display = "none";
    attachBtn.addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function () {
      files = files.concat(Array.from(fileInput.files || [])).slice(0, 3);
      fileInput.value = "";
      renderFiles();
      syncSend();
    });

    micBtn = document.createElement("button");
    micBtn.type = "button";
    micBtn.className = "ash-icon-btn ash-mic";
    micBtn.title = opts.onVoiceInput ? "Voice input" : "Voice input is not connected";
    micBtn.setAttribute("aria-label", micBtn.title);
    micBtn.disabled = !opts.onVoiceInput;
    micBtn.innerHTML = "<svg width='19' height='19' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z'/><path d='M19 10v2a7 7 0 0 1-14 0v-2'/><path d='M12 19v3'/></svg>";
    micBtn.addEventListener("click", function () {
      if (typeof opts.onVoiceInput === "function") opts.onVoiceInput();
    });

    var hint = document.createElement("span");
    hint.className = "ash-hint";
    hint.textContent = "↵ send · ⇧↵ newline";

    sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.className = "ash-send";
    sendBtn.setAttribute("aria-label", "Send");
    sendBtn.disabled = true;
    sendBtn.innerHTML = "<svg width='19' height='19' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M7 17 17 7'/><path d='M7 7h10v10'/></svg>";
    sendBtn.addEventListener("click", submit);

    row.appendChild(attachBtn);
    row.appendChild(micBtn);
    row.appendChild(hint);
    row.appendChild(sendBtn);
    panel.appendChild(row);

    var chips = document.createElement("div");
    chips.className = "ash-chips";
    chips.hidden = true;

    var top = document.createElement("div");
    top.className = "ash-top";
    top.appendChild(historyBtn);
    top.appendChild(historyEl);

    composer.appendChild(top);
    composer.appendChild(hero);
    composer.appendChild(chips);
    composer.appendChild(panel);
    composer.appendChild(fileInput);
    root.appendChild(composer);

    var fog = document.createElement("div");
    fog.className = "ash-fog";
    root.appendChild(fog);

    function renderFiles() {
      chips.innerHTML = "";
      chips.hidden = files.length === 0;
      files.forEach(function (f, i) {
        var chip = document.createElement("span");
        chip.className = "ash-chip";
        var nm = document.createElement("span");
        nm.textContent = f.name;
        chip.appendChild(nm);
        var del = document.createElement("button");
        del.type = "button";
        del.className = "ash-chip-del";
        del.setAttribute("aria-label", "Remove " + f.name);
        del.textContent = "×";
        del.addEventListener("click", function () {
          files.splice(i, 1);
          renderFiles();
          syncSend();
        });
        chip.appendChild(del);
        chips.appendChild(chip);
      });
    }

    function renderHistory() {
      historyEl.innerHTML = "";
      if (!history.length) {
        var empty = document.createElement("div");
        empty.className = "ash-history-empty";
        empty.textContent = "No messages yet";
        historyEl.appendChild(empty);
        return;
      }
      history.forEach(function (h, i) {
        var it = document.createElement("button");
        it.type = "button";
        it.className = "ash-history-item";
        it.setAttribute("role", "option");
        it.textContent = h.text;
        it.addEventListener("click", function () {
          textarea.value = h.text;
          textarea.dispatchEvent(new Event("input"));
          historyEl.hidden = true;
          historyBtn.setAttribute("aria-expanded", "false");
          textarea.focus();
        });
        historyEl.appendChild(it);
      });
    }

    function syncSend() {
      sendBtn.disabled = textarea.value.trim() === "" && files.length === 0;
    }

    function submit() {
      var text = textarea.value.trim();
      if (!text && !files.length) return;
      var payload = { text: text, attachments: files.slice() };
      if (typeof opts.onSubmit === "function") opts.onSubmit(payload);
      if (text) {
        history.unshift({ text: text });
        history = history.slice(0, 8);
      }
      /* drawing from keyboard/click while paused must still show feedback */
      sea && sea.updateFields.length && drawSea();
      textarea.value = "";
      textarea.style.height = "auto";
      files = [];
      renderFiles();
      syncSend();
      if (!reduced) kick();
    }

    composer.__submit = submit;
    composer.__syncSend = syncSend;
  }

  function onDocDown(e) {
    if (historyEl && !historyEl.hidden && !composer.contains(e.target)) {
      historyEl.hidden = true;
    }
  }

  function onKey(e) {
    if (!composer || composer.contains(e.target)) return;
    if (e.key === " ") {
      e.preventDefault();
      opts.paused = !opts.paused;
      if (!opts.paused) kick(); else drawSea();
    } else if (e.key === "r" || e.key === "R") {
      buildSea(); drawSea();
    } else if (e.key === "Enter") {
      pointer.active = true;
      if (sea) {
        var cx = pointer.x || W / 2, cy = pointer.y || H / 2;
        for (var i = 0; i < sea.fish.length; i++) {
          var f = sea.fish[i];
          if (!f.alive) continue;
          var d = Math.hypot(f.x - cx, f.y - cy);
          if (d < 240) {
            var push = (1 - d / 240) * 260;
            f.vx += (f.x - cx) / (d || 1) * push;
            f.vy += (f.y - cy) / (d || 1) * push;
            f.alarm = 1;
          }
        }
        sea.updateFields(1 / 60, pointer);
      }
      drawSea();
    } else if (e.key.indexOf("Arrow") === 0) {
      e.preventDefault();
      var step = 48;
      pointer.active = true;
      if (e.key === "ArrowLeft") pointer.x -= step;
      if (e.key === "ArrowRight") pointer.x += step;
      if (e.key === "ArrowUp") pointer.y -= step;
      if (e.key === "ArrowDown") pointer.y += step;
      pointer.x = clamp(pointer.x, 0, W);
      pointer.y = clamp(pointer.y, 0, H);
      drawSea();
    }
  }

  function onMove(e) {
    var r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
    if (pointer.__dirty) { drawSea(); pointer.__dirty = false; }
  }
  function onLeave() { pointer.active = false; }
  function onTap(e) {
    var r = canvas.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    pointer.x = x; pointer.y = y;
    if (sea) {
      for (var i = 0; i < sea.fish.length; i++) {
        var f = sea.fish[i];
        if (!f.alive) continue;
        var d = Math.hypot(f.x - x, f.y - y);
        if (d < 240) {
          var push = (1 - d / 240) * 260;
          f.vx += (f.x - x) / (d || 1) * push;
          f.vy += (f.y - y) / (d || 1) * push;
          f.alarm = 1;
        }
      }
      sea.updateFields(1 / 60, pointer);
    }
    drawSea();
  }

  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerdown", onTap);
  canvas.addEventListener("keydown", onKey);
  document.addEventListener("pointerdown", onDocDown);

  var ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(function () {
    layout();
    if (sea) {
      var oldW = sea.W, oldH = sea.H;
      sea.resize(W, H);
      var kx = W / Math.max(oldW, 1), ky = H / Math.max(oldH, 1);
      sea.fish.forEach(function (f) { f.x *= kx; f.y *= ky; });
      sea.allocFields(W, H, cw, ch);
    }
    drawSea();
  }) : null;
  if (ro) ro.observe(wrap); else window.addEventListener("resize", layout);

  function onVisibility() {
    visible = document.visibilityState !== "hidden";
    if (visible) kick();
  }
  document.addEventListener("visibilitychange", onVisibility);
  var io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible) kick();
  }) : null;
  if (io) io.observe(canvas);

  layout();
  buildComposer();
  buildSea(cw, ch);
  drawSea();
  kick();

  function update(next) {
    if (!next) return;
    var before = { theme: opts.theme, paused: opts.paused, showComposer: opts.showComposer };
    var rebuild = false;
    for (var k2 in next) {
      if (next[k2] === undefined) continue;
      if (k2 === "seed" || k2 === "sharks" || k2 === "fishCount") rebuild = true;
      opts[k2] = next[k2];
    }
    reduced = resolveReduced();
    root.setAttribute("data-theme", opts.theme === "dark" ? "dark" : "light");
    if (composer) composer.hidden = !opts.showComposer;
    var fogEl = root.querySelector(".ash-fog");
    if (fogEl) fogEl.hidden = !opts.showComposer;
    if (rebuild) { buildSea(); }
    if (!opts.paused && !reduced) kick(); else drawSea();
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    raf = 0;
    if (ro) ro.disconnect(); else window.removeEventListener("resize", layout);
    if (io) io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("pointerdown", onDocDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("pointerdown", onTap);
    canvas.removeEventListener("keydown", onKey);
    gridCache = null;
    sea = null;
    ctx = null;
    canvas.width = 1;
    canvas.height = 1;
    root.classList.remove("ash");
    while (root.firstChild) root.removeChild(root.firstChild);
  }

  root.setAttribute("data-theme", opts.theme === "dark" ? "dark" : "light");
  return {
    update: update,
    destroy: destroy,
    pause: function (v) { update({ paused: !!v }); },
    canvas: canvas,
    get sea() { return sea; }
  };
}

/* ── styles ────────────────────────────────────────────────────────
   Light mode inverts only the canvas; the shell stays readable. */
export var STYLES = [
  ".ash{position:relative;width:100%;min-width:0;font-family:Geist, Inter, Arial, sans-serif;",
  "  color:#131612;background:#fff;overflow:hidden;}",
  ".ash *,.ash *::before,.ash *::after{box-sizing:border-box;}",
  ".ash-wrap{position:relative;width:100%;height:100%;min-height:480px;}",
  ".ash-canvas{display:block;width:100%;height:auto;position:absolute;inset:0;background:#000;",
  "  filter:invert(1);touch-action:pan-y;outline:none;}",
  ".ash-canvas:focus-visible{outline:2px solid #131612;outline-offset:-3px;}",
  ".ash[data-theme='dark']{background:#000;color:#e8eae4;}",
  ".ash[data-theme='dark'] .ash-canvas{filter:none;}",
  ".ash-fog{position:absolute;inset:13% 6%;pointer-events:none;z-index:1;",
  "  background:radial-gradient(ellipse,#eeeee6d9 0%,#eeeeea99 33%,#f4f4ef44 52%,transparent 73%);",
  "  -webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);",
  "  -webkit-mask-image:radial-gradient(ellipse,#000 30%,transparent 74%);",
  "  mask-image:radial-gradient(ellipse,#000 30%,transparent 74%);}",
  ".ash-composer{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;",
  "  width:min(624px,calc(100% - 48px));display:flex;flex-direction:column;align-items:stretch;}",
  ".ash-top{position:absolute;top:-62px;left:50%;transform:translateX(-50%);z-index:3;}",
  ".ash-history-btn{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 12px;",
  "  border-radius:7px;border:1px solid #d2d3cd;background:rgba(244,244,238,.86);",
  "  font:inherit;font-size:14px;color:#131612;cursor:pointer;box-shadow:0 1px 2px rgba(19,22,18,.08);}",
  ".ash-history-btn:hover{background:#f4f4ee;}",
  ".ash-history-btn:focus-visible{outline:2px solid #131612;outline-offset:2px;}",
  ".ash-chev{display:inline-flex;color:#71756d;}",
  ".ash-history{position:absolute;top:calc(100% + 6px);left:0;width:250px;max-height:260px;overflow:auto;",
  "  background:#fff;border:1px solid #d2d3cd;border-radius:10px;box-shadow:0 8px 24px rgba(19,22,18,.12);",
  "  padding:4px;display:flex;flex-direction:column;gap:2px;}",
  ".ash-history[hidden]{display:none;}",
  ".ash-history-empty{padding:14px 10px;font-size:13px;color:#71756d;}",
  ".ash-history-item{appearance:none;border:0;background:transparent;border-radius:7px;padding:8px 10px;",
  "  font:inherit;font-size:13px;text-align:left;color:#131612;cursor:pointer;white-space:nowrap;",
  "  overflow:hidden;text-overflow:ellipsis;}",
  ".ash-history-item:hover{background:#f4f4ee;}",
  ".ash-hero{margin:0 0 24px;}",
  ".ash-title{margin:0;font-weight:300;font-size:50px;line-height:1.14;letter-spacing:-2.7px;color:#131612;}",
  ".ash[data-theme='dark'] .ash-title{color:#e8eae4;}",
  ".ash-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;}",
  ".ash-chips[hidden]{display:none;}",
  ".ash-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:4px 4px 4px 10px;",
  "  border-radius:8px;background:#edeee8a8;border:1px solid #d2d3cd;font-size:12px;color:#131612;}",
  ".ash-chip>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
  ".ash-chip-del{appearance:none;border:0;background:transparent;width:24px;height:24px;border-radius:6px;",
  "  font-size:14px;line-height:1;color:#71756d;cursor:pointer;}",
  ".ash-chip-del:hover{background:#e2e3dc;color:#131612;}",
  ".ash-panel{background:#edeee8a8;border:1px solid #d2d3cd;border-radius:14px;padding:12px;",
  "  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}",
  ".ash-input{display:block;width:100%;min-height:34px;max-height:92px;border:0;background:transparent;",
  "  font:inherit;font-size:16px;line-height:1.5;color:#131612;resize:none;outline:none;padding:0;}",
  ".ash-input::placeholder{color:#8d918a;}",
  ".ash-row{display:flex;align-items:center;gap:6px;height:32px;margin-top:8px;}",
  ".ash-icon-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;",
  "  width:32px;height:32px;border-radius:999px;border:1px solid #d2d3cd;background:transparent;",
  "  color:#131612;cursor:pointer;}",
  ".ash-icon-btn:hover{background:#e7e8e1;}",
  ".ash-icon-btn:focus-visible{outline:2px solid #131612;outline-offset:2px;}",
  ".ash-icon-btn:disabled{opacity:.4;cursor:not-allowed;}",
  ".ash-hint{margin-left:auto;font-family:'Geist Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;",
  "  font-size:11px;font-weight:600;color:#8d918a;}",
  ".ash-send{appearance:none;display:inline-flex;align-items:center;justify-content:center;",
  "  width:32px;height:32px;border-radius:999px;border:0;background:#e2e3dc;color:#131612;cursor:pointer;}",
  ".ash-send:hover:not(:disabled){background:#d6d7cf;}",
  ".ash-send:focus-visible{outline:2px solid #131612;outline-offset:2px;}",
  ".ash-send:disabled{opacity:.45;cursor:not-allowed;}",
  "@media (max-width:560px){",
  "  .ash-composer{width:calc(100% - 32px);}",
  "  .ash-title{font-size:clamp(25px,6.8vw,38px);letter-spacing:-1.45px;}",
  "  .ash-top{top:-56px;}",
  "}",
  "@media (prefers-reduced-motion:reduce){.ash *{transition:none !important;}}"
].join("\n");

export function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("ash-styles")) return;
  var el = document.createElement("style");
  el.id = "ash-styles";
  el.textContent = STYLES;
  (document.head || document.documentElement).appendChild(el);
}
