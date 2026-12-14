"use strict";

/* LiquidCallCtaEngine — framework-agnostic core.
 * One instance per widget: owns the DOM it creates, the WebGL / Canvas2D
 * surface, the spring physics and the toast. No framework imports, no
 * document access at import time.
 */

/* ── geometry (logical px) ──────────────────────────────────────────
   Capsule 287×99; the canvas is 607×419 — the capsule plus 160 on every
   side — so the neck and a detached drop are never clipped by the
   button's own box. */
var CAPSULE_W = 287;
var CAPSULE_H = 99;
var PAD = 160;
var CANVAS_W = CAPSULE_W + PAD * 2;
var CANVAS_H = CAPSULE_H + PAD * 2;

var ROW_W = 579;
var ROW_H = 219;
var BLEED = 64;
var ATTACH_D = 22;
var RELEASE_D = 86;
var AA = 1.05;

var DEFAULT_LABEL = "Book a call";
var TOASTS = {
  book: "Call booking selected (demo)",
  highlights: "Highlights selected (demo)",
  profile: "X profile selected (demo)"
};

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

/* polynomial smooth minimum — the whole "liquid" trick */
function smin(a, b, k) {
  if (k <= 1e-4) return Math.min(a, b);
  var h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return b * (1 - h) + a * h - k * h * (1 - h);
}

/* semi-implicit spring step, shared by every scalar in the scene */
function spring(pos, vel, target, k, c, dt) {
  vel = vel + ((target - pos) * k - vel * c) * dt;
  pos = pos + vel * dt;
  return [pos, vel];
}

/* ── shaders ─────────────────────────────────────────────────────── */
var VERT = [
  "attribute vec2 aPos;",
  "varying vec2 vUv;",
  "void main() {",
  "  vUv = aPos * 0.5 + 0.5;",
  "  gl_Position = vec4(aPos, 0.0, 1.0);",
  "}"
].join("\n");

var FRAG = [
  "precision highp float;",
  "varying vec2 vUv;",
  "uniform vec2  uHalf;",
  "uniform float uRadius;",
  "uniform vec2  uBlobPos;",
  "uniform float uBlobRadius;",
  "uniform float uBlobK;",
  "uniform vec2  uDropPos;",
  "uniform float uDropRadius;",
  "uniform float uHover;",
  "uniform vec2  uLightPos;",
  "uniform float uTime;",
  "uniform vec3  uBaseCol;",
  "",
  "float hash21(vec2 p) {",
  "  vec3 p3 = fract(vec3(p.x, p.y, p.x) * 0.1031);",
  "  p3 += dot(p3, p3.yzx + 33.33);",
  "  return fract((p3.x + p3.y) * p3.z);",
  "}",
  "",
  "float smin(float a, float b, float k) {",
  "  float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.0001), 0.0, 1.0);",
  "  return mix(b, a, h) - k * h * (1.0 - h);",
  "}",
  "",
  "void main() {",
  "  vec2 p = (vUv - 0.5) * vec2(607.0, 419.0);",
  "  p.y = -p.y;",
  "",
  "  vec2 q = abs(p) - (uHalf - vec2(uRadius, 0.0));",
  "  float dPill = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;",
  "  float dBlob = length(p - uBlobPos) - uBlobRadius;",
  "  float d = dPill;",
  "  if (uBlobRadius > 0.25) d = smin(d, dBlob, uBlobK);",
  "  if (uDropRadius > 0.2) {",
  "    float dDrop = length(p - uDropPos) - uDropRadius;",
  "    d = smin(d, dDrop, 5.5);",
  "  }",
  "",
  "  float shapeAlpha = 1.0 - smoothstep(-0.525, 0.525, d);",
  "",
  "  float nx = clamp((p.x + 143.5) / 287.0, 0.0, 1.0);",
  "  float ny = clamp((p.y + 49.5) / 99.0, 0.0, 1.0);",
  "  vec3 taupe = vec3(0.518, 0.460, 0.428);",
  "  vec3 rose  = vec3(0.560, 0.325, 0.440);",
  "  vec3 plum  = vec3(0.425, 0.295, 0.490);",
  "  vec3 slate = vec3(0.340, 0.402, 0.498);",
  "  float drift = sin(uTime * 0.6) * 0.03;",
  "  vec3 irid = mix(taupe, rose, smoothstep(0.04, 0.44 + drift, nx));",
  "  irid = mix(irid, plum, smoothstep(0.36, 0.67 - drift, nx));",
  "  irid = mix(irid, slate, smoothstep(0.58, 0.95, nx));",
  "",
  "  float ub = exp(-pow((nx - 0.46) / 0.28, 2.0) - pow((ny - 0.18) / 0.45, 2.0));",
  "  irid = mix(irid, vec3(0.515, 0.290, 0.435), ub * 0.32);",
  "",
  "  float dl = length(p - uLightPos);",
  "  float warm = exp(-dl * dl / 7396.0);",
  "  irid = mix(irid, vec3(0.805, 0.680, 0.585), warm * 0.74);",
  "  float blush = exp(-pow(dl - 46.0, 2.0) / 2916.0);",
  "  irid = mix(irid, vec3(0.655, 0.410, 0.505), blush * 0.22 * (1.0 - nx * 0.4));",
  "",
  "  float rim = smoothstep(-22.0, -0.5, d) * shapeAlpha;",
  "  irid += vec3(0.036, 0.028, 0.040) * rim;",
  "",
  "  vec3 fillCol = mix(uBaseCol, irid, uHover);",
  "",
  "  vec3 gL = vec3(1.000, 0.740, 0.850);",
  "  vec3 gM = vec3(0.840, 0.750, 0.970);",
  "  vec3 gR = vec3(0.750, 0.810, 0.990);",
  "  vec3 glowCol = mix(gL, gM, smoothstep(0.10, 0.55, nx));",
  "  glowCol = mix(glowCol, gR, smoothstep(0.50, 0.94, nx));",
  "",
  "  float od = max(d, 0.0);",
  "  float strength = exp(-od * od / 1600.0) * 0.38 + exp(-od * od / 7744.0) * 0.16;",
  "  float glowAlpha = strength * uHover * (1.0 - shapeAlpha);",
  "  glowAlpha += (hash21(p) - 0.5) * (1.0 / 255.0) * uHover;",
  "  glowAlpha = max(glowAlpha, 0.0);",
  "",
  "  gl_FragColor = vec4(fillCol * shapeAlpha + glowCol * glowAlpha, shapeAlpha + glowAlpha);",
  "}"
].join("\n");

/* ── WebGL surface: full-screen quad, one SDF pass ───────────────── */
function createGL(canvas) {
  var gl = null;
  try {
    gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      depth: false,
      stencil: false
    });
  } catch (e) { gl = null; }
  if (!gl) return null;

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );
  var aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var u = {};
  [
    "uHalf", "uRadius", "uBlobPos", "uBlobRadius", "uBlobK",
    "uDropPos", "uDropRadius", "uHover", "uLightPos", "uTime", "uBaseCol"
  ].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    kind: "webgl",
    draw: function (s) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uHalf, s.halfW, s.halfH);
      gl.uniform1f(u.uRadius, s.radius);
      gl.uniform2f(u.uBlobPos, s.blobX, s.blobY);
      gl.uniform1f(u.uBlobRadius, s.blobRadius);
      gl.uniform1f(u.uBlobK, s.blobK);
      gl.uniform2f(u.uDropPos, s.dropX, s.dropY);
      gl.uniform1f(u.uDropRadius, s.dropRadius);
      gl.uniform1f(u.uHover, s.hover);
      gl.uniform2f(u.uLightPos, s.lightX, s.lightY);
      gl.uniform1f(u.uTime, s.time);
      gl.uniform3f(u.uBaseCol, 0.165, 0.157, 0.161);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    dispose: function () {
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      var lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
    }
  };
}

/* ── Canvas2D fallback: the same box, a flat capsule ───────────────
   This is a static outline, not a claim of a real SDF neck. */
function create2D(canvas) {
  var ctx = null;
  try { ctx = canvas.getContext("2d"); } catch (e) { ctx = null; }
  if (!ctx) return null;

  function rgb(r, g, b) {
    return "rgb(" + Math.round(r * 255) + "," + Math.round(g * 255) + "," + Math.round(b * 255) + ")";
  }

  return {
    kind: "canvas2d",
    draw: function (s) {
      var dpr = canvas.width / CANVAS_W;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);

      var hw = s.halfW;
      var hh = s.halfH;
      var r = hh;
      var t = clamp(s.hover, 0, 1);

      if (t > 0.001) {
        var halo = ctx.createRadialGradient(0, 0, r, 0, 0, r + 36);
        halo.addColorStop(0, "rgba(124,77,110," + (0.36 * t) + ")");
        halo.addColorStop(1, "rgba(124,77,110,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(-hw - 40, -hh - 40, (hw + 40) * 2, (hh + 40) * 2);
      }

      var g = ctx.createLinearGradient(-hw, 0, hw, 0);
      var base = [0.165, 0.157, 0.161];
      var left = [0.553, 0.427, 0.408];
      var mid = [0.486, 0.302, 0.431];
      var right = [0.345, 0.396, 0.486];
      function mk(c, i) { return base[i] + (c[i] - base[i]) * t; }
      g.addColorStop(0, rgb(mk(left, 0), mk(left, 1), mk(left, 2)));
      g.addColorStop(0.5, rgb(mk(mid, 0), mk(mid, 1), mk(mid, 2)));
      g.addColorStop(1, rgb(mk(right, 0), mk(right, 1), mk(right, 2)));

      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-hw, -hh, hw * 2, hh * 2, r);
      else ctx.rect(-hw, -hh, hw * 2, hh * 2);
      ctx.fillStyle = g;
      ctx.fill();
    },
    dispose: function () {}
  };
}

/* ── the instance ────────────────────────────────────────────────── */
/**
 * Mount one widget into a stable host element. Returns handle.
 * @param {HTMLElement} root
 * @param {object} initial
 */
export function createLiquidCallCta(root, initial) {
  var opts = {
    label: DEFAULT_LABEL,
    disabled: false,
    onAction: null,
    height: null,
    reducedMotion: null
  };
  if (initial) for (var k in initial) if (initial[k] !== undefined) opts[k] = initial[k];

  /* ── DOM, built once; update() never re-creates it ─────────── */
  root.classList.add("lcc");
  var scene = document.createElement("div");
  scene.className = "lcc-scene";

  var row = document.createElement("div");
  row.className = "lcc-row";

  /* the main button paints no background: the canvas *is* the capsule */
  var main = document.createElement("button");
  main.type = "button";
  main.className = "lcc-main";
  var canvas = document.createElement("canvas");
  canvas.className = "lcc-canvas";
  canvas.setAttribute("aria-hidden", "true");
  var label = document.createElement("span");
  label.className = "lcc-label";
  main.appendChild(canvas);
  main.appendChild(label);

  var star = document.createElement("button");
  star.type = "button";
  star.className = "lcc-round";
  star.setAttribute("aria-label", "Explore highlights");
  star.innerHTML =
    '<svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true" focusable="false">' +
    '<path d="M20.1 2.2 C19.5 11.8 11.8 19.5 2.2 20.1 L20.1 20.1 Z"/>' +
    '<path d="M23.9 2.2 C24.5 11.8 32.2 19.5 41.8 20.1 L23.9 20.1 Z"/>' +
    '<path d="M20.1 41.8 C19.5 32.2 11.8 24.5 2.2 23.9 L20.1 23.9 Z"/>' +
    '<path d="M23.9 41.8 C24.5 32.2 32.2 24.5 41.8 23.9 L23.9 23.9 Z"/>' +
    "</svg>";

  var xbtn = document.createElement("button");
  xbtn.type = "button";
  xbtn.className = "lcc-round";
  xbtn.setAttribute("aria-label", "Visit X profile");
  xbtn.innerHTML =
    '<svg viewBox="0 0 36 36" width="35" height="35" aria-hidden="true" focusable="false" ' +
    'fill="none" stroke="currentColor" stroke-miterlimit="10">' +
    '<path d="M4.6 3.5 H12.4 L31.4 32.5 H23.6 Z" stroke-width="2.1" stroke-linejoin="miter"/>' +
    '<path d="M30.2 3.5 L19.6 15.8 M16.4 19.5 L5.4 32.5" stroke-width="2.15" stroke-linecap="square"/>' +
    "</svg>";

  row.appendChild(main);
  row.appendChild(star);
  row.appendChild(xbtn);

  var toast = document.createElement("div");
  toast.className = "lcc-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");

  scene.appendChild(row);
  scene.appendChild(toast);
  root.appendChild(scene);

  /* ── surface ─────────────────────────────────────────────── */
  var surface = createGL(canvas);
  var hasGL = !!surface;
  if (!surface) surface = create2D(canvas);

  /* ── state ───────────────────────────────────────────────── */
  var P = {
    blobX: 0, blobY: 0, blobVX: 0, blobVY: 0, blobRadius: 0,
    dropX: 0, dropY: 0, dropVX: 0, dropVY: 0, dropRadius: 0,
    hover: 0, press: 1, smoothK: 28,
    lightX: -30, lightY: 10,
    engaged: false, targetRadius: 0, targetK: 28, targetHover: 0,
    pointerId: null, pressed: false, scale: 1
  };
  var targetX = 0;
  var targetY = 0;
  var time = 0;
  var raf = 0;
  var last = 0;
  var toastTimer = 0;
  var disposed = false;
  var reduced = resolveReduced();

  function resolveReduced() {
    if (typeof opts.reducedMotion === "boolean") return opts.reducedMotion;
    return !!(typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ── layout: ONE scale for the whole row, so the 287/99/47
     proportions survive and flex can never squeeze one button ─── */
  function layout() {
    var w = root.clientWidth || 720;
    var h = opts.height || root.clientHeight || 540;
    /* one scale for the whole row: never let flex squeeze a button */
    var s = Math.max(0, Math.min(1, (w - BLEED) / ROW_W, (h - BLEED) / ROW_H));
    P.scale = s;
    row.style.transform =
      "translate(-50%, -50%) scale(" + (s > 0 ? s : 0.0001) + ")";

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pxW = Math.round(CANVAS_W * dpr);
    var pxH = Math.round(CANVAS_H * dpr);
    scene.style.height = opts.height ? opts.height + "px" : "";
    if (canvas.width !== pxW) canvas.width = pxW;
    if (canvas.height !== pxH) canvas.height = pxH;
    /* the size lives in CSS so Tailwind's preflight cannot win */
    canvas.style.width = CANVAS_W + "px";
    canvas.style.height = CANVAS_H + "px";

    if (reduced) render();
    else kick();
  }

  /* ── render from state ─────────────────────────────────────── */
  function render() {
    if (!surface) return;
    surface.draw({
      halfW: (CAPSULE_W * 0.5) * P.press,
      halfH: (CAPSULE_H * 0.5) * P.press,
      radius: (CAPSULE_H * 0.5) * P.press,
      blobX: P.blobX, blobY: P.blobY,
      blobRadius: P.blobRadius, blobK: P.smoothK,
      dropX: P.dropX, dropY: P.dropY, dropRadius: P.dropRadius,
      hover: P.hover, lightX: P.lightX, lightY: P.lightY, time: time
    });
  }

  /* ── one physics tick ──────────────────────────────────────── */
  function step(dt) {
    if (reduced) {
      P.blobX = P.engaged ? targetX : 0;
      P.blobY = P.engaged ? targetY : 0;
      P.blobRadius = 0;
      P.dropRadius = 0;
      P.hover = P.engaged ? P.targetHover : 0;
      P.press += ((P.pressed ? 0.968 : 1) - P.press) * (1 - Math.exp(-24 * dt));
      return false;
    }

    var kOn = P.engaged ? 240 : 280;
    var cOn = P.engaged ? 22 : 17;
    var a = spring(P.blobX, P.blobVX, targetX, kOn, cOn, dt);
    P.blobX = a[0]; P.blobVX = a[1];
    var b = spring(P.blobY, P.blobVY, targetY, kOn, cOn, dt);
    P.blobY = b[0]; P.blobVY = b[1];

    var kR = P.engaged ? 210 : 260;
    var cR = P.engaged ? 23 : 20;
    var c = spring(P.blobRadius, 0, P.targetRadius, kR, cR, dt);
    P.blobRadius = Math.max(0, c[0]);

    P.smoothK += (P.targetK - P.smoothK) * (1 - Math.exp(-14 * dt));

    P.dropX += P.dropVX * dt;
    P.dropY += P.dropVY * dt;
    var df = Math.exp(-10 * dt);
    P.dropVX *= df;
    P.dropVY *= df;
    P.dropRadius *= Math.exp(-16 * dt);
    if (P.dropRadius < 0.25) { P.dropRadius = 0; P.dropVX = 0; P.dropVY = 0; }

    var hr = P.targetHover > P.hover ? 4.6 : 6.4;
    P.hover += (P.targetHover - P.hover) * (1 - Math.exp(-hr * dt));

    P.press += ((P.pressed ? 0.968 : 1) - P.press) * (1 - Math.exp(-24 * dt));

    if (P.engaged) {
      var f = 1 - Math.exp(-9.5 * dt);
      P.lightX += (P.blobX - P.lightX) * f;
      P.lightY += (P.blobY - P.lightY) * f;
    }
    return true;
  }

  function frame(now) {
    raf = 0;
    if (disposed || reduced) return;
    var dt = clamp((now - last) / 1000, 0, 0.04);
    last = now;
    time += dt;
    step(dt);
    render();
    var idleBlob = P.blobRadius <= 0.25 && !P.engaged;
    var idleDrop = P.dropRadius <= 0.2;
    var idleHover = Math.abs(P.hover - P.targetHover) <= 0.002;
    var idlePress = Math.abs(P.press - (P.pressed ? 0.968 : 1)) <= 0.001;
    /* the loop parks once everything has settled: the resting dark
       pill is a still frame, not a permanent animation */
    if (!(idleBlob && idleDrop && idleHover && idlePress)) kick();
  }

  /* Wake the loop. `last` is reset only when the loop was idle, so a
     frame that chains into the next one keeps its time base — otherwise
     every frame would see dt = 0 and nothing would ever integrate. */
  function kick() {
    if (disposed || reduced || raf) return;
    if (!last) last = performance.now() - 16.7;
    raf = requestAnimationFrame(frame);
  }

  /* ── pointer → logical capsule space ───────────────────────── */
  function logical(clientX, clientY) {
    var r = main.getBoundingClientRect();
    var scale = r.width / CAPSULE_W || 1;
    return {
      x: (clientX - (r.left + r.width * 0.5)) / scale,
      y: (clientY - (r.top + r.height * 0.5)) / scale
    };
  }

  function pillDistance(x, y) {
    var halfH = (CAPSULE_H * 0.5) * P.press;
    var halfW = (CAPSULE_W * 0.5) * P.press;
    var r = halfH;
    var qx = Math.abs(x) - (halfW - r);
    var qy = Math.abs(y);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
      Math.min(Math.max(qx, qy), 0) - r;
  }

  function engage(x, y) {
    P.engaged = true;
    if (P.blobRadius < 2) {
      /* seed the blob inside the pill so the neck has somewhere to
         grow out of instead of snapping in from nowhere */
      var cx = clamp(x, -94, 94);
      var vx = x - cx;
      var vy = y;
      var maxR = CAPSULE_H * 0.5 * 0.55;
      var len = Math.hypot(vx, vy);
      if (len > maxR) { vx *= maxR / len; vy *= maxR / len; }
      P.blobX = cx + vx;
      P.blobY = vy;
      P.blobVX = 0;
      P.blobVY = 0;
    }
  }

  function aim(clientX, clientY) {
    if (opts.disabled) return;
    var p = logical(clientX, clientY);
    var d = pillDistance(p.x, p.y);

    /* Attach when the pointer is within the 22px skin of the pill OR
       inside it at all — a pointer that enters the button from the side
       lands already inside the shape, and waiting for it to cross the
       skin would leave the blob unable to grow from the centre. */
    if (!P.engaged && (d < ATTACH_D || Math.abs(p.x) <= CAPSULE_W / 2 && Math.abs(p.y) <= CAPSULE_H / 2)) {
      engage(p.x, p.y);
    }

    if (P.engaged && d > RELEASE_D) {
      /* break the neck: hand momentum to a free drop, shrink back */
      P.engaged = false;
      P.dropX = P.blobX;
      P.dropY = P.blobY;
      P.dropVX = P.blobVX * 0.12;
      P.dropVY = P.blobVY * 0.12;
      P.dropRadius = clamp(P.blobRadius * 0.62, 7.5, 11.5);
      targetX = clamp(P.blobX, -94, 94);
      targetY = 0;
      P.targetRadius = 0;
      P.targetK = 28;
      P.targetHover = P.pointerId !== null ? 0.55 : 0;
      kick();
      return;
    }

    if (!P.engaged) { kick(); return; }

    targetX = p.x;
    targetY = p.y;
    if (d <= 0) {
      /* inside the pill: the surface swells, no neck yet */
      P.targetRadius = 39;
      P.targetK = 48;
      P.targetHover = 1;
    } else {
      var t = Math.min(d / RELEASE_D, 1);
      P.targetRadius = 37 - 24 * t;
      P.targetK = 46 - 18 * t;
      P.targetHover = d < 56 ? 1 : Math.max(0.25, 1 - (d - 56) / 38);
    }
    /* The loop parks itself once the scene settles, so every aim has to
       wake it again — otherwise the first pointer move after a still
       frame would set targets that nothing ever integrates. */
    kick();
  }

  function release() {
    P.engaged = false;
    targetX = clamp(P.blobX, -94, 94);
    targetY = 0;
    P.targetRadius = 0;
    P.targetK = 28;
    P.targetHover = 0;
    P.pressed = false;
    kick();
  }

  /* ── toast ───────────────────────────────────────────────── */
  function showToast(msg) {
    toast.textContent = msg;
    toast.setAttribute("data-on", "1");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.removeAttribute("data-on");
    }, 2000);
  }

  function fire(action) {
    if (opts.disabled) return;
    showToast(TOASTS[action]);
    if (typeof opts.onAction === "function") opts.onAction(action);
  }

  /* ── input ───────────────────────────────────────────────── */
  function onEnter(e) {
    if (opts.disabled || e.pointerType !== "mouse") return;
    aim(e.clientX, e.clientY);
    kick();
  }
  function onMove(e) {
    /* a captured pointer keeps tracking outside the button; the other
       buttons of the row must never be captured by this instance */
    if (P.pointerId !== null && e.pointerId !== P.pointerId) return;
    if (e.pointerType !== "mouse" && P.pointerId === null) return;
    aim(e.clientX, e.clientY);
    kick();
  }
  function onLeave() {
    if (P.pointerId !== null) return;
    if (P.pressed) return;
    release();
  }
  function onDown(e) {
    if (opts.disabled || !e.isPrimary || e.button !== 0) return;
    P.pointerId = e.pointerId;
    P.pressed = true;
    try { main.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    kick();
  }
  function onUp(e) {
    if (P.pointerId !== e.pointerId) return;
    P.pointerId = null;
    P.pressed = false;
    try { if (main.hasPointerCapture(e.pointerId)) main.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    kick();
  }
  function onCancel(e) {
    if (P.pointerId !== e.pointerId) return;
    P.pointerId = null;
    release();
  }
  function onClickMain() { fire("book"); }
  function onClickStar() { fire("highlights"); }
  function onClickX() { fire("profile"); }

  /* a hidden tab or a blurred window must never leave the press stuck */
  function onVisibility() { if (document.hidden) { P.pointerId = null; release(); } }
  function onBlur() { P.pointerId = null; release(); }
  function onKeyDown(e) {
    /* Enter / Space already fire click on a native button; nothing to
       synthesize, but a stray Escape should reset the liquid */
    if (e.key === "Escape") release();
  }

  main.addEventListener("pointerenter", onEnter);
  main.addEventListener("pointermove", onMove);
  main.addEventListener("pointerleave", onLeave);
  main.addEventListener("pointerdown", onDown);
  main.addEventListener("pointerup", onUp);
  main.addEventListener("pointercancel", onCancel);
  main.addEventListener("keydown", onKeyDown);
  main.addEventListener("click", onClickMain);
  star.addEventListener("click", onClickStar);
  xbtn.addEventListener("click", onClickX);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("blur", onBlur);

  var ro = null;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(function () { layout(); });
    ro.observe(root);
    if (ro.observe && document.body) ro.observe(document.body);
  } else {
    window.addEventListener("resize", layout);
  }

  /* ── public API ──────────────────────────────────────────── */
  function update(next) {
    if (!next) next = {};
    var prevReduced = reduced;
    for (var key in next) if (next[key] !== undefined) opts[key] = next[key];
    reduced = resolveReduced();

    label.textContent = opts.label || DEFAULT_LABEL;
    main.setAttribute("aria-label", opts.label || DEFAULT_LABEL);
    main.disabled = !!opts.disabled;
    star.disabled = !!opts.disabled;
    xbtn.disabled = !!opts.disabled;

    if (opts.disabled) {
      P.engaged = false;
      P.pressed = false;
      P.pointerId = null;
      P.targetHover = 0;
      P.blobRadius = 0;
      P.dropRadius = 0;
      P.hover = 0;
      P.press = 1;
      targetX = 0;
      targetY = 0;
    }
    if (prevReduced !== reduced) {
      if (reduced) { cancelAnimationFrame(raf); raf = 0; render(); }
      else kick();
    }
    layout();
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    raf = 0;
    clearTimeout(toastTimer);
    if (ro) ro.disconnect();
    else window.removeEventListener("resize", layout);
    main.removeEventListener("pointerenter", onEnter);
    main.removeEventListener("pointermove", onMove);
    main.removeEventListener("pointerleave", onLeave);
    main.removeEventListener("pointerdown", onDown);
    main.removeEventListener("pointerup", onUp);
    main.removeEventListener("pointercancel", onCancel);
    main.removeEventListener("keydown", onKeyDown);
    main.removeEventListener("click", onClickMain);
    star.removeEventListener("click", onClickStar);
    xbtn.removeEventListener("click", onClickX);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("blur", onBlur);
    if (surface) { surface.dispose(); surface = null; }
    /* a released context must never be drawn into again */
    canvas.width = 1;
    canvas.height = 1;
    root.classList.remove("lcc");
    while (root.firstChild) root.removeChild(root.firstChild);
  }

  update({});
  return { update: update, destroy: destroy, hasWebGL: hasGL, canvas: canvas };
}

/* ── styles ──────────────────────────────────────────────────────
   Everything decorative is here: no images, no remote fonts. */
export var STYLES = [
  ".lcc{position:relative;display:block;width:100%;height:100%;background:#fff;overflow:hidden;",
  "  font-family:Inter,-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',Roboto,Helvetica,Arial,sans-serif;}",
  ".lcc-scene{position:relative;display:flex;align-items:center;justify-content:center;width:100%;",
  "  height:100%;overflow:hidden;}",
  ".lcc-row{position:absolute;left:50%;top:50%;display:flex;align-items:center;gap:47px;",
  "  width:579px;height:99px;min-width:579px;transform-origin:50% 50%;flex:0 0 auto;}",
  ".lcc-main{position:relative;width:287px;height:99px;flex:0 0 287px;padding:0;border:0;",
  "  background:transparent;cursor:pointer;transform-origin:50% 50%;",
  "  transition:transform .24s cubic-bezier(.22,1,.36,1);",
  "  -webkit-tap-highlight-color:transparent;}",
  ".lcc-canvas{position:absolute;left:50%;top:50%;width:607px;height:419px;",
  "  transform:translate(-50%,-50%);pointer-events:none;display:block;}",
  ".lcc-label{position:relative;z-index:1;display:block;max-width:100%;padding:0 24px;margin:0 auto;",
  "  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;",
  "  font-family:Arial,Helvetica,sans-serif;font-size:34px;font-weight:500;line-height:1;",
  "  letter-spacing:-.014em;color:#fff;pointer-events:none;}",
  ".lcc-main:active .lcc-label{transform:scale(.972);",
  "  transition:transform .24s cubic-bezier(.22,1,.36,1);}",
  ".lcc-main:focus-visible{outline:2px solid rgba(112,82,132,.55);outline-offset:6px;",
  "  border-radius:50px;}",
  ".lcc-round{position:relative;flex:0 0 99px;width:99px;height:99px;padding:0;border-radius:50%;",
  "  display:grid;place-items:center;background:#fff;border:1.75px solid #e5e5e5;color:#111;",
  "  cursor:pointer;transform-origin:50% 50%;",
  "  transition:transform .34s cubic-bezier(.22,1,.36,1),background-color .22s ease,border-color .22s ease,color .22s ease;",
  "  -webkit-tap-highlight-color:transparent;}",
  ".lcc-round:hover{transform:scale(1.07);background:#f4f4f4;border-color:#bcbcbc;}",
  ".lcc-round:active{transform:scale(.965);transition-duration:.14s;}",
  ".lcc-round:focus-visible{outline:none;border-color:#666;",
  "  box-shadow:0 0 0 3px rgba(42,40,41,.14);}",
  ".lcc-main:disabled,.lcc-round:disabled{opacity:.5;cursor:default;pointer-events:none;}",
  ".lcc-main:disabled{transform:none;}",
  ".lcc-round:disabled:hover{transform:none;background:#fff;border-color:#e5e5e5;}",
  ".lcc-toast{position:absolute;left:50%;bottom:28px;transform:translate(-50%,14px);",
  "  padding:9px 16px;border-radius:9999px;background:#2a2829;color:#fff;",
  "  font-size:13px;font-weight:500;letter-spacing:-.01em;white-space:nowrap;",
  "  box-shadow:0 8px 24px rgba(0,0,0,.12);opacity:0;pointer-events:none;",
  "  transition:opacity .24s ease,transform .28s ease;}",
  ".lcc-toast[data-on]{opacity:1;transform:translate(-50%,0);}",
  "@media (prefers-reduced-motion: reduce){",
  "  .lcc-main,.lcc-round,.lcc-label,.lcc-toast{transition:none;}}"
].join("\n");

/* inject the stylesheet once per document, shared by every instance */
export function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("lcc-styles")) return;
  var el = document.createElement("style");
  el.id = "lcc-styles";
  el.textContent = STYLES;
  (document.head || document.documentElement).appendChild(el);
}
