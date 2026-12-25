/**
 * Venom / Anti-Venom Symbiote Takeover Theme Transition
 * - Light -> Dark: Pitch-black Venom symbiote with glossy silver specular highlights.
 * - Dark -> Light: Pearl-white Anti-Venom symbiote with dark ink-rim shading & 3D depth.
 * Rendered on a top-most 2D Canvas in two synchronized phases (~1.75s total).
 */

const ENGULF_MS = 850;
const RETRACT_MS = 900;
const TOTAL_MS = ENGULF_MS + RETRACT_MS;

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Draws a detailed 3D-shaded symbiote tentacle (black Venom or white Anti-Venom)
 * with S-curve bend, muscular base, tapered razor tip, and glossy rim highlight.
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
  specularAlpha = 0.82
) {
  if (length < 5 || baseHalfW < 0.55) return null;

  const steps = 22;
  const spine = [];
  const leftPts = [];
  const rightPts = [];

  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const bend =
      curl * p * p * 1.28 +
      Math.sin(p * 4.6 + wavePhase) * 0.17 * p +
      Math.cos(p * 7.2 - wavePhase * 0.7) * 0.04 * p;
    const curAngle = angle + bend;

    const dist = length * p;
    const sx = rx + Math.cos(curAngle) * dist;
    const sy = ry + Math.sin(curAngle) * dist;

    // Muscular swell near base, then smooth taper to a sharp tip
    const profile =
      p < 0.18
        ? 1.0 + Math.sin((p / 0.18) * Math.PI) * 0.2
        : Math.pow(Math.max(0, 1 - (p - 0.18) / 0.82), 1.32);
    const halfW = baseHalfW * Math.max(0, profile);

    const nx = -Math.sin(curAngle);
    const ny = Math.cos(curAngle);

    spine.push({ x: sx, y: sy, nx, ny, halfW, p });
    leftPts.push({ x: sx + nx * halfW, y: sy + ny * halfW });
    rightPts.push({ x: sx - nx * halfW, y: sy - ny * halfW });
  }

  // 1. Symbiote 3D gradient body + drop shadow
  ctx.save();
  ctx.shadowColor = toDark ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 4;

  ctx.beginPath();
  ctx.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length; i++) {
    ctx.lineTo(leftPts[i].x, leftPts[i].y);
  }
  for (let i = rightPts.length - 1; i >= 0; i--) {
    ctx.lineTo(rightPts[i].x, rightPts[i].y);
  }
  ctx.closePath();

  const tip = spine[spine.length - 1];
  const gx0 = rx - spine[0].nx * baseHalfW;
  const gy0 = ry - spine[0].ny * baseHalfW;
  const gx1 = tip.x + spine[0].nx * baseHalfW * 0.5;
  const gy1 = tip.y + spine[0].ny * baseHalfW * 0.5;

  if (
    !Number.isFinite(gx0) ||
    !Number.isFinite(gy0) ||
    !Number.isFinite(gx1) ||
    !Number.isFinite(gy1)
  ) {
    ctx.restore();
    return null;
  }

  const grad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);

  if (toDark) {
    grad.addColorStop(0, '#040406');
    grad.addColorStop(0.55, '#161a23');
    grad.addColorStop(1, '#030305');
  } else {
    grad.addColorStop(0, '#f7f6f2');
    grad.addColorStop(0.55, '#dfe2ea');
    grad.addColorStop(1, '#ffffff');
  }

  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle dark ink contour on white Anti-Venom tentacles for crisp comic definition
  if (!toDark) {
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgba(18, 20, 28, 0.38)';
    ctx.stroke();
  }
  ctx.restore();

  // 2. Wet glossy specular highlight ridge along the lit side
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 1; i < spine.length - 2; i++) {
    const a = spine[i];
    const b = spine[i + 1];
    const fade = Math.sin(((a.p - 0.05) / 0.85) * Math.PI);
    if (fade <= 0) continue;

    ctx.beginPath();
    ctx.moveTo(a.x + a.nx * a.halfW * 0.44, a.y + a.ny * a.halfW * 0.44);
    ctx.lineTo(b.x + b.nx * b.halfW * 0.44, b.y + b.ny * b.halfW * 0.44);
    ctx.lineWidth = Math.max(0.7, a.halfW * 0.25);
    ctx.strokeStyle = toDark
      ? `rgba(242, 248, 255, ${(specularAlpha * fade).toFixed(3)})`
      : `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`;
    ctx.stroke();
  }
  ctx.restore();

  return spine;
}

/**
 * Traces a high-detail organic, bumpy symbiote boundary around (cx, cy).
 */
function traceOrganicBoundary(ctx, cx, cy, baseRadius, wobbleAmp, seed, phase) {
  const steps = 128;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const bump =
      Math.sin(a * 10 + seed + phase) * wobbleAmp * 0.5 +
      Math.cos(a * 19 - seed * 1.4 + phase * 1.3) * wobbleAmp * 0.32 +
      Math.sin(a * 31 + seed * 0.7) * wobbleAmp * 0.18;
    const r = Math.max(0, baseRadius + bump);
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

let activeCleanup = null;

/**
 * Triggers the Venom / Anti-Venom symbiote theme switch transition.
 */
export function triggerSymbioteThemeTransition({ event, nextTheme, applyTheme }) {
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

  let cx = event?.clientX;
  let cy = event?.clientY;

  if (cx === undefined || cy === undefined || (cx === 0 && cy === 0)) {
    const btn = document.querySelector('[aria-label="Toggle theme"]');
    if (btn) {
      const rect = btn.getBoundingClientRect();
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
    } else {
      cx = window.innerWidth - 40;
      cy = 35;
    }
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  const endRadius = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 70;
  const seed = Math.random() * 100;
  const toDark = nextTheme === 'dark';
  const baseFill = toDark ? '#050507' : '#f7f6f2';

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    applyTheme(nextTheme);
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647;';
  document.body.appendChild(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // 64 multi-tier symbiote tentacles with secondary + tertiary branches & droplets
  const count = 64;
  const tendrils = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (hash(seed + i * 1.9) - 0.5) * 0.11;
    const tier = i % 4; // 0: long whip, 1: thick blade, 2: medium fang, 3: fine vein

    const maxLen =
      tier === 0
        ? 190 + hash(seed + i * 3.1) * 145
        : tier === 1
          ? 90 + hash(seed + i * 4.7) * 75
          : tier === 2
            ? 55 + hash(seed + i * 5.7) * 50
            : 32 + hash(seed + i * 6.3) * 35;

    const baseHalfW =
      tier === 0
        ? 9.5 + hash(seed + i * 5.3) * 7
        : tier === 1
          ? 15 + hash(seed + i * 7.1) * 9
          : tier === 2
            ? 8 + hash(seed + i * 7.7) * 5
            : 4 + hash(seed + i * 8.9) * 3.5;

    const curl = (hash(seed + i * 9.7) - 0.5) * (tier === 0 ? 1.95 : 1.45);
    const speedJitter = 0.84 + hash(seed + i * 11.1) * 0.36;

    const branches = [];
    if (tier === 0 || tier === 1) {
      const numBranches = tier === 0 ? 3 : 2;
      for (let b = 0; b < numBranches; b++) {
        branches.push({
          spawnP: 0.22 + b * 0.24 + hash(seed + i * 13 + b) * 0.1,
          angleOffset: (b % 2 === 0 ? 1 : -1) * (0.4 + hash(seed + i * 17 + b) * 0.55),
          lenRatio: 0.4 + hash(seed + i * 19 + b) * 0.24,
          wRatio: 0.44
        });
      }
    }

    const hasDroplet = tier === 0 && hash(seed + i * 31.7) > 0.45;
    const dropletRadius = 2.2 + hash(seed + i * 37.1) * 3.2;

    return {
      angle,
      tier,
      maxLen,
      baseHalfW,
      curl,
      speedJitter,
      branches,
      hasDroplet,
      dropletRadius
    };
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

  const drawTentacleRing = (ringRadius, envelope, phase, pointInward) => {
    for (let i = 0; i < tendrils.length; i++) {
      const tr = tendrils[i];
      const rx = cx + Math.cos(tr.angle) * ringRadius;
      const ry = cy + Math.sin(tr.angle) * ringRadius;

      if (rx < -380 || rx > w + 380 || ry < -380 || ry > h + 380) continue;

      const len = tr.maxLen * envelope * tr.speedJitter;
      const hw = tr.baseHalfW * (0.45 + 0.65 * envelope);
      const baseAngle = pointInward ? tr.angle + Math.PI : tr.angle;

      const spine = drawSymbioteTentacle(
        ctx,
        rx,
        ry,
        baseAngle,
        len,
        hw,
        tr.curl * (0.7 + 0.5 * envelope),
        phase + i,
        toDark,
        tr.tier === 1 ? 0.88 : 0.72
      );

      if (spine && len > 32) {
        for (let b = 0; b < tr.branches.length; b++) {
          const br = tr.branches[b];
          const idx = Math.min(spine.length - 1, Math.floor(spine.length * br.spawnP));
          const origin = spine[idx];
          const subSpine = drawSymbioteTentacle(
            ctx,
            origin.x,
            origin.y,
            baseAngle + br.angleOffset,
            len * br.lenRatio,
            hw * br.wRatio,
            -tr.curl * 1.18,
            phase * 1.2 + i + b,
            toDark,
            0.7
          );

          // Tertiary fine barb on primary whip branches
          if (subSpine && b === 0 && tr.tier === 0 && len > 110) {
            const subOrigin = subSpine[Math.floor(subSpine.length * 0.5)];
            drawSymbioteTentacle(
              ctx,
              subOrigin.x,
              subOrigin.y,
              baseAngle + br.angleOffset * 1.65,
              len * 0.22,
              hw * 0.22,
              tr.curl * 0.9,
              phase * 1.4 + i,
              toDark,
              0.62
            );
          }
        }

        // Liquid symbiote droplet ahead of tip
        if (tr.hasDroplet && envelope > 0.35) {
          const tip = spine[spine.length - 1];
          const prev = spine[spine.length - 2];
          const dx = tip.x - prev.x;
          const dy = tip.y - prev.y;
          const mag = Math.hypot(dx, dy) || 1;
          const dropX = tip.x + (dx / mag) * (10 + envelope * 14);
          const dropY = tip.y + (dy / mag) * (10 + envelope * 14);

          ctx.save();
          ctx.fillStyle = baseFill;
          ctx.shadowColor = toDark ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.35)';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(dropX, dropY, tr.dropletRadius * envelope, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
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
      // ── PHASE 1: Symbiote erupts from (cx, cy) & swallows the screen ──
      const t = Math.max(0, Math.min(1, elapsed / ENGULF_MS));
      const eased = easeInOutCubic(t);
      const radius = eased * endRadius;
      const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.88 + 0.12);

      ctx.save();
      traceOrganicBoundary(ctx, cx, cy, radius, 28 * envelope, seed, t * 4);
      ctx.fillStyle = baseFill;
      ctx.fill();
      ctx.restore();

      drawTentacleRing(Math.max(0, radius - 8), envelope, t * 4.2, false);
    } else {
      if (!themeApplied) {
        themeApplied = true;
        applyTheme(nextTheme);
      }

      // ── PHASE 2: Symbiote peels back to reveal the new theme ──
      const t = Math.max(0, Math.min(1, (elapsed - ENGULF_MS) / RETRACT_MS));
      const eased = easeInOutCubic(t);
      const holeRadius = eased * endRadius;
      const envelope = Math.sin(Math.pow(t, 0.75) * Math.PI);

      ctx.save();
      ctx.fillStyle = baseFill;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'destination-out';
      traceOrganicBoundary(ctx, cx, cy, holeRadius, 26 * envelope, seed + 17, t * 4);
      ctx.fill();
      ctx.restore();

      if (envelope > 0.02) {
        drawTentacleRing(holeRadius + 4, envelope, t * 4.6, true);
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}
