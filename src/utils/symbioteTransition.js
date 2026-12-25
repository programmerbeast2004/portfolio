/**
 * Lightweight, 60/120fps Venom / Anti-Venom Symbiote Theme Transition
 * - Sweeps organically from one end of the screen to the other in a single
 *   continuous directional wave, with randomized origin/direction each click.
 * - Light -> Dark: Glossy pitch-black Venom symbiote with silver specular highlights.
 * - Dark -> Light: Crisp pearl-white Anti-Venom symbiote with subtle ink-rim shading.
 * Zero shadowBlur, single-pass quadratic curves, and viewport-adaptive detail.
 */

const ENGULF_MS = 680;
const RETRACT_MS = 740;
const TOTAL_MS = ENGULF_MS + RETRACT_MS;

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/**
 * Draws one smooth, writhing 3D-shaded symbiote tentacle using quadratic curves
 * (1 fill + 1 single specular stroke — zero shadowBlur overhead).
 */
function drawSymbioteTentacle(
  ctx,
  rx,
  ry,
  angle,
  length,
  baseHalfW,
  curl,
  wavePhase,
  toDark,
  specularAlpha
) {
  if (length < 6 || baseHalfW < 0.7) return null;

  const steps = 11;
  const spine = [];
  const leftPts = [];
  const rightPts = [];

  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const slither = Math.sin(p * 4.4 - wavePhase) * 0.18 * p;
    const bend = curl * p * p * 1.15 + slither;
    const curAngle = angle + bend;

    const dist = length * p;
    const sx = rx + Math.cos(curAngle) * dist;
    const sy = ry + Math.sin(curAngle) * dist;

    const profile =
      p < 0.18
        ? 1.0 + Math.sin((p / 0.18) * Math.PI) * 0.16
        : Math.pow(Math.max(0, 1 - (p - 0.18) / 0.82), 1.35);
    const halfW = baseHalfW * Math.max(0, profile);

    const nx = -Math.sin(curAngle);
    const ny = Math.cos(curAngle);

    spine.push({ x: sx, y: sy, nx, ny, halfW, p });
    leftPts.push({ x: sx + nx * halfW, y: sy + ny * halfW });
    rightPts.push({ x: sx - nx * halfW, y: sy - ny * halfW });
  }

  ctx.beginPath();
  ctx.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length - 1; i++) {
    const mx = (leftPts[i].x + leftPts[i + 1].x) * 0.5;
    const my = (leftPts[i].y + leftPts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(leftPts[i].x, leftPts[i].y, mx, my);
  }
  const tip = spine[spine.length - 1];
  ctx.lineTo(tip.x, tip.y);

  for (let i = rightPts.length - 2; i > 0; i--) {
    const mx = (rightPts[i].x + rightPts[i - 1].x) * 0.5;
    const my = (rightPts[i].y + rightPts[i - 1].y) * 0.5;
    ctx.quadraticCurveTo(rightPts[i].x, rightPts[i].y, mx, my);
  }
  ctx.lineTo(rightPts[0].x, rightPts[0].y);
  ctx.closePath();

  ctx.fillStyle = toDark ? '#060609' : '#f5f4ef';
  ctx.fill();

  if (!toDark) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(18, 20, 28, 0.28)';
    ctx.stroke();
  }

  if (baseHalfW >= 2.2) {
    ctx.beginPath();
    const startIdx = 1;
    const endIdx = spine.length - 2;
    const first = spine[startIdx];
    ctx.moveTo(first.x + first.nx * first.halfW * 0.42, first.y + first.ny * first.halfW * 0.42);
    for (let i = startIdx + 1; i < endIdx; i++) {
      const a = spine[i];
      const b = spine[i + 1];
      const ax = a.x + a.nx * a.halfW * 0.42;
      const ay = a.y + a.ny * a.halfW * 0.42;
      const bx = b.x + b.nx * b.halfW * 0.42;
      const by = b.y + b.ny * b.halfW * 0.42;
      ctx.quadraticCurveTo(ax, ay, (ax + bx) * 0.5, (ay + by) * 0.5);
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(0.8, baseHalfW * 0.2);
    ctx.strokeStyle = toDark
      ? `rgba(235, 244, 255, ${specularAlpha.toFixed(2)})`
      : 'rgba(255, 255, 255, 0.85)';
    ctx.stroke();
  }

  return spine;
}

/**
 * Computes a smooth, randomized organic wave front across the screen
 * along direction (dx, dy) from start (sx, sy) to end (ex, ey).
 */
function buildWaveFrontPoints(sx, sy, dx, dy, px, py, progress, span, halfPerp, amp, seed, phase) {
  const steps = 26;
  const pts = [];
  const baseDist = progress * span;

  for (let i = 0; i <= steps; i++) {
    const u = i / steps; // 0..1 across perpendicular axis
    const offsetPerp = (u * 2 - 1) * halfPerp;

    // Multi-octave organic pseudopod surges so parts of the symbiote race ahead
    const surge =
      Math.sin(u * Math.PI * 3.2 + seed + phase * 0.9) * amp * 0.52 +
      Math.cos(u * Math.PI * 6.7 - seed * 1.4 + phase * 1.3) * amp * 0.3 +
      Math.sin(u * Math.PI * 12.3 + seed * 2.1 - phase) * amp * 0.18;

    const d = baseDist + surge;
    pts.push({
      x: sx + dx * d + px * offsetPerp,
      y: sy + dy * d + py * offsetPerp,
      u
    });
  }

  return pts;
}

/**
 * Traces a closed polygon covering either the engulfed region behind the wave
 * (fromBack = true) or the cleared region behind the receding wave.
 */
function traceWavePolygon(ctx, frontPts, sx, sy, dx, dy, px, py, backDist, halfPerp) {
  ctx.beginPath();
  ctx.moveTo(frontPts[0].x, frontPts[0].y);
  for (let i = 1; i < frontPts.length - 1; i++) {
    const mx = (frontPts[i].x + frontPts[i + 1].x) * 0.5;
    const my = (frontPts[i].y + frontPts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(frontPts[i].x, frontPts[i].y, mx, my);
  }
  const last = frontPts[frontPts.length - 1];
  ctx.lineTo(last.x, last.y);

  // Close behind the start edge so the swept region is 100% covered
  ctx.lineTo(sx + dx * backDist + px * halfPerp, sy + dy * backDist + py * halfPerp);
  ctx.lineTo(sx + dx * backDist - px * halfPerp, sy + dy * backDist - py * halfPerp);
  ctx.closePath();
}

let activeCleanup = null;

/**
 * Triggers the directional Venom / Anti-Venom symbiote theme switch transition.
 */
export function triggerSymbioteThemeTransition({ nextTheme, applyTheme }) {
  if (
    typeof document === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    applyTheme(nextTheme);
    return;
  }

  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const minDim = Math.min(w, h);
  const scale = Math.max(0.55, Math.min(1.15, minDim / 780));
  const seed = Math.random() * 100;
  const toDark = nextTheme === 'dark';
  const baseFill = toDark ? '#060609' : '#f5f4ef';

  // Pick a randomized sweep direction from one end of the viewport to the opposite end
  const sweepAngles = [
    Math.PI * 0.78, // top-right -> bottom-left
    Math.PI * 0.18, // left -> right (slight diagonal)
    -Math.PI * 0.22, // bottom-left -> top-right
    Math.PI * 0.5, // top -> bottom
    Math.PI * 0.0, // left -> right
    -Math.PI * 0.82 // bottom-right -> top-left
  ];
  const baseSweepAngle =
    sweepAngles[Math.floor(Math.random() * sweepAngles.length)] +
    (Math.random() - 0.5) * 0.22;

  const dx = Math.cos(baseSweepAngle);
  const dy = Math.sin(baseSweepAngle);
  const px = -dy;
  const py = dx;

  // Project all 4 viewport corners onto (dx, dy) & (px, py) to guarantee full coverage
  const corners = [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h]
  ];
  let minProj = Infinity;
  let maxProj = -Infinity;
  let maxPerp = 0;
  const cx = w * 0.5;
  const cy = h * 0.5;

  for (const [x, y] of corners) {
    const rx = x - cx;
    const ry = y - cy;
    const proj = rx * dx + ry * dy;
    const perp = Math.abs(rx * px + ry * py);
    if (proj < minProj) minProj = proj;
    if (proj > maxProj) maxProj = proj;
    if (perp > maxPerp) maxPerp = perp;
  }

  const margin = 120 * scale;
  const sx = cx + dx * (minProj - margin);
  const sy = cy + dy * (minProj - margin);
  const span = (maxProj - minProj) + margin * 2;
  const halfPerp = maxPerp + margin;
  const waveAmp = Math.min(135, Math.max(55, minDim * 0.14));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    applyTheme(nextTheme);
    return;
  }

  const maxDpr = w < 768 ? 1.25 : 1.5;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647;will-change:transform;';
  document.body.appendChild(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Randomized multi-tier tendrils distributed across the wave front
  const count = w < 640 ? 26 : w < 1024 ? 34 : 44;
  const tendrils = Array.from({ length: count }, (_, i) => {
    const u = Math.min(0.98, Math.max(0.02, (i + 0.25 + hash(seed + i * 1.3) * 0.5) / count));
    const tier = i % 3; // 0: long reaching whip, 1: thick sculpted blade, 2: fine vein

    const maxLen =
      (tier === 0
        ? 165 + hash(seed + i * 3.1) * 130
        : tier === 1
        ? 80 + hash(seed + i * 4.7) * 65
        : 38 + hash(seed + i * 6.3) * 40) * scale;

    const baseHalfW =
      (tier === 0
        ? 8.5 + hash(seed + i * 5.3) * 6
        : tier === 1
        ? 13 + hash(seed + i * 7.1) * 8
        : 4.5 + hash(seed + i * 8.9) * 3.5) * scale;

    const angleSpread = (hash(seed + i * 4.1) - 0.5) * 0.85;
    const curl = (hash(seed + i * 9.7) - 0.5) * (tier === 0 ? 1.85 : 1.35);
    const speedJitter = 0.82 + hash(seed + i * 11.1) * 0.38;

    const branches = [];
    if (tier === 0 || tier === 1) {
      const numBranches = tier === 0 ? 2 : 1;
      for (let b = 0; b < numBranches; b++) {
        branches.push({
          spawnP: 0.26 + b * 0.28 + hash(seed + i * 13 + b) * 0.1,
          angleOffset: (b % 2 === 0 ? 1 : -1) * (0.4 + hash(seed + i * 17 + b) * 0.5),
          lenRatio: 0.4 + hash(seed + i * 19 + b) * 0.22,
          wRatio: 0.44
        });
      }
    }

    return { u, tier, maxLen, baseHalfW, angleSpread, curl, speedJitter, branches };
  });

  let themeApplied = false;
  let rafId = null;
  let removed = false;
  const startTime = performance.now();

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    if (!removed && canvas.parentNode) {
      removed = true;
      canvas.parentNode.removeChild(canvas);
    }
    if (activeCleanup === cleanup) {
      activeCleanup = null;
    }
  };
  activeCleanup = cleanup;

  const drawWaveTendrils = (frontPts, envelope, phase, pointBackward) => {
    const pad = 260 * scale;
    const baseDir = pointBackward ? baseSweepAngle + Math.PI : baseSweepAngle;

    for (let i = 0; i < tendrils.length; i++) {
      const tr = tendrils[i];
      const fIdx = tr.u * (frontPts.length - 1);
      const i0 = Math.floor(fIdx);
      const i1 = Math.min(frontPts.length - 1, i0 + 1);
      const frac = fIdx - i0;

      const rx = frontPts[i0].x + (frontPts[i1].x - frontPts[i0].x) * frac;
      const ry = frontPts[i0].y + (frontPts[i1].y - frontPts[i0].y) * frac;

      if (rx < -pad || rx > w + pad || ry < -pad || ry > h + pad) continue;

      const len = tr.maxLen * envelope * tr.speedJitter;
      const hw = tr.baseHalfW * (0.45 + 0.6 * envelope);
      const tAngle = baseDir + tr.angleSpread;

      const spine = drawSymbioteTentacle(
        ctx,
        rx,
        ry,
        tAngle,
        len,
        hw,
        tr.curl * (0.7 + 0.45 * envelope),
        phase + i,
        toDark,
        (tr.tier === 1 ? 0.58 : 0.46) * envelope
      );

      if (spine && len > 28) {
        for (let b = 0; b < tr.branches.length; b++) {
          const br = tr.branches[b];
          const idx = Math.min(spine.length - 1, Math.floor(spine.length * br.spawnP));
          const origin = spine[idx];
          drawSymbioteTentacle(
            ctx,
            origin.x,
            origin.y,
            tAngle + br.angleOffset,
            len * br.lenRatio,
            hw * br.wRatio,
            -tr.curl * 1.15,
            phase * 1.15 + i + b,
            toDark,
            0.42 * envelope
          );
        }
      }
    }
  };

  const tick = (now) => {
    const elapsed = now - startTime;
    if (elapsed >= TOTAL_MS) {
      if (!themeApplied) {
        themeApplied = true;
        applyTheme(nextTheme);
      }
      cleanup();
      return;
    }

    ctx.clearRect(0, 0, w, h);

    if (elapsed < ENGULF_MS) {
      // ── PHASE 1: Symbiote wave sweeps from End A -> End B, engulfing screen ──
      const t = Math.max(0, Math.min(1, elapsed / ENGULF_MS));
      const progress = easeInOutSine(t);
      const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.88 + 0.12);

      const frontPts = buildWaveFrontPoints(
        sx,
        sy,
        dx,
        dy,
        px,
        py,
        progress,
        span,
        halfPerp,
        waveAmp * envelope,
        seed,
        t * 4.2
      );

      ctx.save();
      traceWavePolygon(ctx, frontPts, sx, sy, dx, dy, px, py, -margin * 2, halfPerp);
      ctx.fillStyle = baseFill;
      ctx.fill();
      ctx.restore();

      drawWaveTendrils(frontPts, envelope, t * 4.8, false);
    } else {
      if (!themeApplied) {
        themeApplied = true;
        applyTheme(nextTheme);
      }

      // ── PHASE 2: Symbiote continues sweeping from End A -> End B, peeling away ──
      const t = Math.max(0, Math.min(1, (elapsed - ENGULF_MS) / RETRACT_MS));
      const progress = easeInOutSine(t);
      const envelope = Math.sin(Math.pow(t, 0.75) * Math.PI);

      const frontPts = buildWaveFrontPoints(
        sx,
        sy,
        dx,
        dy,
        px,
        py,
        progress,
        span,
        halfPerp,
        waveAmp * envelope,
        seed + 19,
        t * 4.5
      );

      ctx.save();
      ctx.fillStyle = baseFill;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'destination-out';
      traceWavePolygon(ctx, frontPts, sx, sy, dx, dy, px, py, -margin * 2, halfPerp);
      ctx.fill();
      ctx.restore();

      if (envelope > 0.02) {
        drawWaveTendrils(frontPts, envelope, t * 5.2, true);
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}
