/**
 * Reference-Accurate Venom Symbiote Theme Transition
 * - Captures a lightweight theme-locked clone of #root so BOTH the old theme
 *   and the new theme are visible simultaneously during the sweep (never a black wall).
 * - Reveals the new theme outward from the toggle button via GPU-accelerated radial mask.
 * - Renders a living, bumpy, 3D-shaded glossy black Venom symbiote vine & curling
 *   tentacles with bright white specular highlights riding directly on the moving seam.
 */

const DURATION_MS = 1450;
const TENTACLE_STEPS = 14;
const RING_STEPS = 96;

const spineX = new Float32Array(TENTACLE_STEPS + 1);
const spineY = new Float32Array(TENTACLE_STEPS + 1);
const spineNx = new Float32Array(TENTACLE_STEPS + 1);
const spineNy = new Float32Array(TENTACLE_STEPS + 1);
const spineHw = new Float32Array(TENTACLE_STEPS + 1);
const leftX = new Float32Array(TENTACLE_STEPS + 1);
const leftY = new Float32Array(TENTACLE_STEPS + 1);
const rightX = new Float32Array(TENTACLE_STEPS + 1);
const rightY = new Float32Array(TENTACLE_STEPS + 1);

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Draws one sculpted 3D-lit glossy black Venom tentacle (matching reference).
 */
function drawVenomTentacle(
  ctx,
  rx,
  ry,
  angle,
  length,
  baseHalfW,
  curl,
  wavePhase,
  branchList,
  outSpawns
) {
  if (length < 6 || baseHalfW < 0.7) return 0;

  for (let i = 0; i <= TENTACLE_STEPS; i++) {
    const p = i / TENTACLE_STEPS;
    const slither = Math.sin(p * 4.6 - wavePhase) * 0.16 * p;
    const bend = curl * Math.pow(p, 1.38) + slither;
    const curAngle = angle + bend;

    const dist = length * p;
    const sx = rx + Math.cos(curAngle) * dist;
    const sy = ry + Math.sin(curAngle) * dist;

    // Muscular swell near base, smooth taper to razor-sharp tip
    const flare = p < 0.16 ? 1.0 + Math.pow(1 - p / 0.16, 2) * 0.45 : 1.0;
    const taper = Math.pow(Math.max(0, 1 - p), 1.3);
    const hw = baseHalfW * flare * taper;

    const nx = -Math.sin(curAngle);
    const ny = Math.cos(curAngle);

    spineX[i] = sx;
    spineY[i] = sy;
    spineNx[i] = nx;
    spineNy[i] = ny;
    spineHw[i] = hw;

    leftX[i] = sx + nx * hw;
    leftY[i] = sy + ny * hw;
    rightX[i] = sx - nx * hw;
    rightY[i] = sy - ny * hw;
  }

  // 1. Pitch-black Venom symbiote body
  ctx.beginPath();
  ctx.moveTo(leftX[0], leftY[0]);
  for (let i = 1; i < TENTACLE_STEPS; i++) {
    ctx.quadraticCurveTo(
      leftX[i],
      leftY[i],
      (leftX[i] + leftX[i + 1]) * 0.5,
      (leftY[i] + leftY[i + 1]) * 0.5
    );
  }
  ctx.lineTo(spineX[TENTACLE_STEPS], spineY[TENTACLE_STEPS]);

  for (let i = TENTACLE_STEPS - 1; i > 0; i--) {
    ctx.quadraticCurveTo(
      rightX[i],
      rightY[i],
      (rightX[i] + rightX[i - 1]) * 0.5,
      (rightY[i] + rightY[i - 1]) * 0.5
    );
  }
  ctx.lineTo(rightX[0], rightY[0]);
  ctx.closePath();

  ctx.fillStyle = '#050507';
  ctx.fill();

  // 2. Glossy 3D silver-white specular highlight ridge (gives wet Venom look)
  if (baseHalfW >= 2.0) {
    const sign = curl >= 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(
      spineX[1] + spineNx[1] * spineHw[1] * 0.44 * sign,
      spineY[1] + spineNy[1] * spineHw[1] * 0.44 * sign
    );
    for (let i = 2; i < TENTACLE_STEPS - 1; i++) {
      const ax = spineX[i] + spineNx[i] * spineHw[i] * 0.44 * sign;
      const ay = spineY[i] + spineNy[i] * spineHw[i] * 0.44 * sign;
      const bx = spineX[i + 1] + spineNx[i + 1] * spineHw[i + 1] * 0.44 * sign;
      const by = spineY[i + 1] + spineNy[i + 1] * spineHw[i + 1] * 0.44 * sign;
      ctx.quadraticCurveTo(ax, ay, (ax + bx) * 0.5, (ay + by) * 0.5);
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(0.9, baseHalfW * 0.22);
    ctx.strokeStyle = 'rgba(245, 248, 255, 0.85)';
    ctx.stroke();
  }

  let spawnCount = 0;
  if (branchList && outSpawns) {
    for (let b = 0; b < branchList.length; b++) {
      const idx = Math.min(TENTACLE_STEPS - 1, Math.floor(TENTACLE_STEPS * branchList[b].spawnP));
      outSpawns[b * 2] = spineX[idx];
      outSpawns[b * 2 + 1] = spineY[idx];
      spawnCount++;
    }
  }
  return spawnCount;
}

/**
 * Creates a pixel-aligned clone of the old theme UI so both themes are visible
 * simultaneously during the Venom transition.
 */
function createOldThemeOverlay(oldTheme) {
  const rootEl = document.getElementById('root');
  if (!rootEl) return null;

  const scrollY = window.scrollY || window.pageYOffset || 0;
  const overlay = document.createElement('div');
  overlay.id = 'symbiote-old-overlay';
  overlay.setAttribute('data-theme', oldTheme);
  overlay.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:2147483645;background:var(--bg);color:var(--text);transform:translateZ(0);will-change:mask-image,-webkit-mask-image;';

  // Capture exact viewport coordinates of sticky .split-left and .split-right before cloning
  const realSplitLeft = rootEl.querySelector('.split-left');
  const realSplitRight = rootEl.querySelector('.split-right');
  const realLeftRect = realSplitLeft ? realSplitLeft.getBoundingClientRect() : null;
  const realRightRect = realSplitRight ? realSplitRight.getBoundingClientRect() : null;
  const isStickyLeft =
    realSplitLeft && window.getComputedStyle(realSplitLeft).position === 'sticky';

  const realDinoCanvases = Array.from(rootEl.querySelectorAll('canvas.dino-canvas'));
  const clone = rootEl.cloneNode(true);
  // Copy live Dino canvas bitmaps into the clone so the game never turns black during transition
  const clonedDinoCanvases = Array.from(clone.querySelectorAll('canvas.dino-canvas'));
  clonedDinoCanvases.forEach((clonedCanvas, idx) => {
    const srcCanvas = realDinoCanvases[idx];
    if (!srcCanvas || srcCanvas.width === 0 || srcCanvas.height === 0) {
      clonedCanvas.remove();
      return;
    }
    clonedCanvas.width = srcCanvas.width;
    clonedCanvas.height = srcCanvas.height;
    const cctx = clonedCanvas.getContext('2d');
    if (cctx) cctx.drawImage(srcCanvas, 0, 0);
  });
  // Remove duplicate overlay IDs/elements and other blank <canvas> elements from clone
  clone.querySelectorAll('#pre, #cur, #cur-r, #toast, canvas:not(.dino-canvas), .oneko-cat').forEach((el) => el.remove());

  // Freeze all animations/transitions inside the cloned snapshot so nothing flashes or replays
  const freezeStyle = document.createElement('style');
  freezeStyle.textContent =
    '#symbiote-old-overlay, #symbiote-old-overlay * { animation: none !important; transition: none !important; }';
  overlay.appendChild(freezeStyle);

  // Keep cloned navbar opaque in its own theme so backdrop-filter doesn't blend into gray
  const clonedNav = clone.querySelector('#main-nav');
  if (clonedNav) {
    clonedNav.style.setProperty('background', oldTheme === 'dark' ? '#080808' : '#f7f5f2', 'important');
    clonedNav.style.setProperty('backdrop-filter', 'none', 'important');
    clonedNav.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
  }

  // Preserve exact scroll offset without shifting sticky .split-left up
  if (isStickyLeft && realLeftRect) {
    const clonedLeft = clone.querySelector('.split-left');
    const clonedRight = clone.querySelector('.split-right');
    if (clonedLeft) {
      clonedLeft.style.setProperty('position', 'fixed', 'important');
      clonedLeft.style.setProperty('top', `${realLeftRect.top}px`, 'important');
      clonedLeft.style.setProperty('left', `${realLeftRect.left}px`, 'important');
      clonedLeft.style.setProperty('width', `${realLeftRect.width}px`, 'important');
      clonedLeft.style.setProperty('margin', '0', 'important');
    }
    if (clonedRight && realRightRect) {
      clonedRight.style.setProperty('position', 'fixed', 'important');
      clonedRight.style.setProperty('top', `${realRightRect.top}px`, 'important');
      clonedRight.style.setProperty('left', `${realRightRect.left}px`, 'important');
      clonedRight.style.setProperty('width', `${realRightRect.width}px`, 'important');
      clonedRight.style.setProperty('margin', '0', 'important');
    }
  } else {
    const clonedMain = clone.querySelector('#main-page');
    if (clonedMain && scrollY > 0) {
      clonedMain.style.transform = `translateY(-${scrollY}px)`;
    }
  }

  overlay.appendChild(clone);
  document.body.appendChild(overlay);
  return overlay;
}

let activeCleanup = null;

/**
 * Triggers the reference-accurate Venom symbiote theme transition.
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

  // Randomized origin from one end/edge/corner of the site so it sweeps across the whole viewport
  const origins = [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
    [w * 0.5, 0],
    [w * 0.5, h],
    [0, h * 0.5],
    [w, h * 0.5]
  ];
  const [baseX, baseY] = origins[Math.floor(Math.random() * origins.length)];
  const cx = Math.max(0, Math.min(w, baseX + (Math.random() - 0.5) * w * 0.18));
  const cy = Math.max(0, Math.min(h, baseY + (Math.random() - 0.5) * h * 0.18));
  const minDim = Math.min(w, h);
  const scale = Math.max(0.6, Math.min(1.15, minDim / 780));
  const endRadius = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 60;
  const seed = Math.random() * 100;
  const oldTheme = nextTheme === 'dark' ? 'light' : 'dark';

  // 1. Snapshot old theme into fixed overlay BEFORE flipping real DOM theme
  const oldOverlay = createOldThemeOverlay(oldTheme);

  // 2. Flip real theme underneath instantly (keep theme-transitioning until sweep ends so nothing turns gray)
  document.documentElement.classList.add('theme-transitioning');
  applyTheme(nextTheme);

  const canvas = document.createElement('canvas');
  const ctx =
    canvas.getContext('2d', { alpha: true, desynchronized: true }) ||
    canvas.getContext('2d', { alpha: true });

  if (!ctx || !oldOverlay) {
    if (oldOverlay && oldOverlay.parentNode) oldOverlay.parentNode.removeChild(oldOverlay);
    return;
  }

  const lowCores =
    typeof navigator !== 'undefined' &&
    navigator.hardwareConcurrency &&
    navigator.hardwareConcurrency <= 4;
  const maxDpr = w < 768 || lowCores ? 1.25 : 1.5;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647;transform:translateZ(0);will-change:transform;';
  document.body.appendChild(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Build organic ring of Venom tentacles (shooting both outward & curling along seam)
  const count = w < 640 ? 28 : w < 1024 ? 36 : lowCores ? 38 : 46;
  const tendrils = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (hash(seed + i * 1.9) - 0.5) * 0.14;
    const isHero = i % 3 === 0;
    const isMed = i % 3 === 1;

    const maxLen =
      (isHero
        ? 185 + hash(seed + i * 3.1) * 145
        : isMed
        ? 100 + hash(seed + i * 4.7) * 70
        : 48 + hash(seed + i * 6.3) * 42) * scale;

    const baseHalfW =
      (isHero
        ? 13 + hash(seed + i * 5.3) * 8
        : isMed
        ? 9 + hash(seed + i * 7.1) * 5.5
        : 5 + hash(seed + i * 8.9) * 3.5) * scale;

    // Some tendrils shoot outward, some curl tangentially along the vine
    const tangentBias = (i % 4 === 0 ? 0.55 : i % 4 === 2 ? -0.55 : 0) + (hash(seed + i * 4.1) - 0.5) * 0.45;
    const curlDir = hash(seed + i * 9.7) > 0.5 ? 1 : -1;
    const curl = curlDir * (isHero ? 1.25 + hash(seed + i * 10.3) * 1.1 : 0.85 + hash(seed + i * 10.3) * 0.8);
    const speedJitter = 0.84 + hash(seed + i * 11.1) * 0.34;
    const pointInward = i % 5 === 0;

    const branches = [];
    if (isHero || isMed) {
      const numBranches = isHero ? 2 : 1;
      for (let b = 0; b < numBranches; b++) {
        branches.push({
          spawnP: 0.24 + b * 0.28 + hash(seed + i * 13 + b) * 0.1,
          angleOffset: (b % 2 === 0 ? 1 : -1) * (0.45 + hash(seed + i * 17 + b) * 0.5),
          lenRatio: 0.42 + hash(seed + i * 19 + b) * 0.22,
          wRatio: 0.44
        });
      }
    }

    return { angle, tangentBias, maxLen, baseHalfW, curl, speedJitter, pointInward, branches };
  });

  const branchSpawns = new Float32Array(6);

  let rafId = null;
  let removed = false;
  const startTime = performance.now();

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    document.documentElement.classList.remove('theme-transitioning');
    if (!removed) {
      removed = true;
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      if (oldOverlay.parentNode) oldOverlay.parentNode.removeChild(oldOverlay);
    }
    if (activeCleanup === cleanup) {
      activeCleanup = null;
    }
  };
  activeCleanup = cleanup;

  const tick = (now) => {
    const elapsed = now - startTime;
    if (elapsed >= DURATION_MS) {
      cleanup();
      return;
    }

    const rawT = Math.max(0, Math.min(1, elapsed / DURATION_MS));
    const eased = easeInOutCubic(rawT);
    const radius = eased * endRadius;
    const envelope = Math.sin(Math.pow(rawT, 0.72) * Math.PI);

    // 1. Cut expanding circular opening in oldOverlay to reveal live new theme inside
    const mask = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${radius.toFixed(1)}px, black ${(radius + 1.5).toFixed(1)}px)`;
    oldOverlay.style.webkitMaskImage = mask;
    oldOverlay.style.maskImage = mask;

    // 2. Draw thick organic black Venom symbiote vine + 3D glossy tentacles over the seam
    ctx.clearRect(0, 0, w, h);

    if (radius > 2 && envelope > 0.01) {
      const collarW = (18 * envelope + 6) * scale;

      // Bumpy living black symbiote collar hiding the circular mask edge
      ctx.beginPath();
      for (let s = 0; s <= RING_STEPS; s++) {
        const a = (s / RING_STEPS) * Math.PI * 2;
        const bump =
          Math.sin(a * 11 + seed + rawT * 4.5) * (collarW * 0.42) +
          Math.cos(a * 21 - seed * 1.3 + rawT * 6) * (collarW * 0.24);
        const rr = Math.max(0, radius + bump);
        const px = cx + Math.cos(a) * rr;
        const py = cy + Math.sin(a) * rr;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.lineWidth = collarW;
      ctx.strokeStyle = '#050507';
      ctx.stroke();

      // Glossy specular ridge along the symbiote vine
      ctx.lineWidth = Math.max(1.2, collarW * 0.16);
      ctx.strokeStyle = `rgba(240, 246, 255, ${(0.55 * envelope).toFixed(3)})`;
      ctx.stroke();

      // Sculpted 3D glossy black Venom tentacles bursting along the rim
      const pad = 360 * scale;
      const phase = rawT * 4.8;
      for (let i = 0; i < tendrils.length; i++) {
        const tr = tendrils[i];
        const rx = cx + Math.cos(tr.angle) * radius;
        const ry = cy + Math.sin(tr.angle) * radius;

        if (rx < -pad || rx > w + pad || ry < -pad || ry > h + pad) continue;

        const len = tr.maxLen * envelope * tr.speedJitter;
        const hw = tr.baseHalfW * (0.45 + 0.65 * envelope);
        const baseAngle = tr.angle + tr.tangentBias + (tr.pointInward ? Math.PI : 0);

        const spawnCount = drawVenomTentacle(
          ctx,
          rx,
          ry,
          baseAngle,
          len,
          hw,
          tr.curl * (0.65 + 0.5 * envelope),
          phase + i,
          tr.branches,
          branchSpawns
        );

        if (spawnCount > 0 && len > 28) {
          for (let b = 0; b < spawnCount; b++) {
            const br = tr.branches[b];
            drawVenomTentacle(
              ctx,
              branchSpawns[b * 2],
              branchSpawns[b * 2 + 1],
              baseAngle + br.angleOffset,
              len * br.lenRatio,
              hw * br.wRatio,
              -tr.curl * 1.15,
              phase * 1.15 + i + b,
              null,
              null
            );
          }
        }
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}
