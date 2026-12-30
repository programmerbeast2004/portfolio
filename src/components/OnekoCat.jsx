import React, { useEffect, useRef, useState } from 'react';
import './OnekoCat.css';

const SPRITE_SETS = {
  idle: [[-3, -3]],
  alert: [[-7, -3]],
  scratchSelf: [[-5, 0], [-6, 0], [-7, 0]],
  scratchWallN: [[0, 0], [0, -1]],
  scratchWallS: [[-7, -1], [-6, -2]],
  scratchWallE: [[-2, -2], [-2, -3]],
  scratchWallW: [[-4, 0], [-4, -1]],
  tired: [[-3, -2]],
  sleeping: [[-2, 0], [-2, -1]],
  N: [[-1, -2], [-1, -3]],
  NE: [[0, -2], [0, -3]],
  E: [[-3, 0], [-3, -1]],
  SE: [[-5, -1], [-5, -2]],
  S: [[-6, -3], [-7, -2]],
  SW: [[-5, -3], [-6, -1]],
  W: [[-4, -2], [-4, -3]],
  NW: [[-1, 0], [-1, -1]]
};

const PURR_LINES = ['purr~ ♥', 'mrrp~ ♡', 'loves u ♥', 'nya~ ♥'];
const TEMPT_LINES = [
  'psst... click me! 🐾',
  'tap me to pet or feed! 🐟',
  'i purr if u pet me ♥',
  'got any fishies? click! 🐟',
  'pet me for good luck~ ♡'
];
const BUTTON_SELECTOR =
  '.doodle-btn, button:not(.oneko-action-btn), .arc-i, .arc-resume-btn, #cli-trigger, #scrollTopBtn, .sk-chip, .bp-card';

function playCatSound(src, volume = 0.24) {
  try {
    const audio = new Audio(src);
    audio.volume = volume;
    audio.play().catch(() => {});
  } catch {
    // Ignore audio errors
  }
}

function getDinoExclusionRect() {
  const banner = document.querySelector('.dino-header-box');
  const bannerRect = banner?.getBoundingClientRect();
  const el =
    bannerRect && bannerRect.width > 0 && bannerRect.height > 0
      ? banner
      : document.querySelector('#main-nav.has-dino-nav');
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  return {
    left: r.left - 28,
    right: r.right + 28,
    top: r.top - 28,
    bottom: r.bottom + 40,
  };
}

function isInsideRect(x, y, rect) {
  return rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function clampOutOfDino(x, y, rect) {
  if (!isInsideRect(x, y, rect)) return { x, y };
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  // Prefer pushing below the Dino box so the cat never blocks the game or navbar
  if (rect.bottom + 2 <= vh - 32) {
    return { x, y: rect.bottom + 2 };
  }
  return { x, y: Math.max(24, rect.top - 2) };
}

function pickVisibleTarget() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const dinoRect = getDinoExclusionRect();
  const spots = [];
  document.querySelectorAll(BUTTON_SELECTOR).forEach((el) => {
    if (el.closest('.dino-header-wrap')) return;
    const r = el.getBoundingClientRect();
    const x = Math.min(vw - 28, Math.max(28, r.left + r.width * (0.2 + Math.random() * 0.6)));
    const y = Math.max(76, r.top - 14);
    if (
      r.width >= 26 &&
      r.height >= 20 &&
      r.top >= 76 &&
      r.bottom <= vh - 26 &&
      r.left >= 24 &&
      r.right <= vw - 24 &&
      !isInsideRect(x, y, dinoRect)
    ) {
      spots.push({ x, y });
    }
  });

  if (spots.length > 0 && Math.random() < 0.72) {
    return spots[Math.floor(Math.random() * spots.length)];
  }
  const minY = dinoRect && dinoRect.bottom < vh - 100 ? Math.max(92, dinoRect.bottom + 10) : 92;
  return {
    x: 44 + Math.random() * Math.max(80, vw - 88),
    y: minY + Math.random() * Math.max(60, vh - minY - 48)
  };
}

const OnekoCat = ({ hidden = false }) => {
  const [bubble, setBubble] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showHearts, setShowHearts] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);
  const [treat, setTreat] = useState(null); // { x, y, id }

  const catRef = useRef(null);
  const treatRef = useRef(null);
  const bubbleTimerRef = useRef(null);
  const menuTimerRef = useRef(null);
  const heartsTimerRef = useRef(null);
  const posRef = useRef({ x: 300, y: 300 });
  const forceWakeRef = useRef(null);

  useEffect(() => {
    treatRef.current = treat;
  }, [treat]);

  useEffect(() => {
    const img = new Image();
    img.src = '/oneko/classic.png';
  }, []);

  // Greet upon entry & periodically tempt visitor to click/pet/feed
  useEffect(() => {
    if (hidden) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const entryTimer = setTimeout(() => {
      showBubbleText(TEMPT_LINES[0], 3200);
    }, 900);

    const periodicTimer = setInterval(() => {
      if (!treatRef.current) {
        const line = TEMPT_LINES[Math.floor(Math.random() * TEMPT_LINES.length)];
        showBubbleText(line, 2800);
      }
    }, 18000);

    return () => {
      clearTimeout(entryTimer);
      clearInterval(periodicTimer);
    };
  }, [hidden]);

  const showBubbleText = (text, duration = 2000) => {
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    setBubble(text);
    bubbleTimerRef.current = setTimeout(() => setBubble(null), duration);
  };

  const openActionMenu = () => {
    if (menuTimerRef.current) clearTimeout(menuTimerRef.current);
    setMenuOpen(true);
    menuTimerRef.current = setTimeout(() => setMenuOpen(false), 5000);
  };

  const handlePet = () => {
    setMenuOpen(false);
    playCatSound('/oneko/purr.ogg', 0.28);
    showBubbleText(PURR_LINES[Math.floor(Math.random() * PURR_LINES.length)], 2200);
    if (heartsTimerRef.current) clearTimeout(heartsTimerRef.current);
    setShowHearts(true);
    heartsTimerRef.current = setTimeout(() => setShowHearts(false), 2000);
    if (forceWakeRef.current) forceWakeRef.current();
  };

  const handleFeed = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cur = posRef.current;
    const offsetX = (Math.random() > 0.5 ? 1 : -1) * (100 + Math.random() * 130);
    const offsetY = (Math.random() - 0.5) * 130;
    const rawTx = Math.min(vw - 44, Math.max(44, cur.x + offsetX));
    const rawTy = Math.min(vh - 44, Math.max(88, cur.y + offsetY));
    const clampedTreat = clampOutOfDino(rawTx, rawTy, getDinoExclusionRect());
    setTreat({ x: clampedTreat.x, y: clampedTreat.y, id: Date.now() });
    setMenuOpen(false);
    setIsSleeping(false);
    if (forceWakeRef.current) forceWakeRef.current();
  };

  useEffect(() => {
    if (hidden) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = catRef.current;
    if (!el) return;

    // Gentle, cute trot speed (~150px/s)
    const MAX_SPEED = 2.5;
    const STEER_LERP = 0.16;

    let nekoX = Math.min(window.innerWidth - 56, Math.max(56, window.innerWidth * 0.78));
    let nekoY = Math.min(window.innerHeight - 56, Math.max(96, window.innerHeight * 0.72));
    let vx = 0;
    let vy = 0;
    let targetX = nekoX;
    let targetY = nekoY;
    let mode = 'idle'; // 'follow' | 'roam' | 'treat' | 'idle'
    let spriteStep = 0;
    let idleTicks = 0;
    let idleAnim = null;
    let idleAnimFrame = 0;
    let alertTicks = 0;
    let lastMouseAt = Date.now();
    let nextRoamAt = Date.now() + 3800;
    let lastLogicTime = 0;
    let sleepingState = false;
    let rafId = null;

    posRef.current = { x: nekoX, y: nekoY };

    const setSprite = (name, frame) => {
      const set = SPRITE_SETS[name] || SPRITE_SETS.idle;
      const [col, row] = set[frame % set.length];
      el.style.backgroundPosition = `${col * 32}px ${row * 32}px`;
    };

    const renderTransform = (tiltDeg = 0, bounceY = 0) => {
      el.style.transform = `translate3d(${(nekoX - 16).toFixed(1)}px, ${(nekoY - 16 + bounceY).toFixed(1)}px, 0) scale(1.45) rotate(${tiltDeg.toFixed(1)}deg)`;
    };

    renderTransform(0, 0);
    setSprite('idle', 0);

    forceWakeRef.current = () => {
      idleAnim = null;
      idleAnimFrame = 0;
      alertTicks = 3;
      if (sleepingState) {
        sleepingState = false;
        setIsSleeping(false);
      }
    };

    const onMouseMove = (e) => {
      lastMouseAt = Date.now();
      if (treatRef.current) return;
      const dinoRect = getDinoExclusionRect();
      if (e.target?.closest?.('.dino-header-wrap') || isInsideRect(e.clientX, e.clientY, dinoRect)) {
        // Keep cat safely below the Dino game banner while user plays
        if (dinoRect) {
          targetX = Math.min(window.innerWidth - 26, Math.max(26, e.clientX));
          targetY = Math.min(window.innerHeight - 26, dinoRect.bottom + 14);
        }
        return;
      }

      const btn = e.target?.closest?.(BUTTON_SELECTOR);
      if (btn) {
        const r = btn.getBoundingClientRect();
        targetX = Math.min(window.innerWidth - 26, Math.max(26, e.clientX));
        targetY = Math.max(76, r.top - 14);
      } else {
        targetX = e.clientX;
        targetY = e.clientY;
      }
      if (mode === 'idle' && Math.hypot(targetX - nekoX, targetY - nekoY) > 48) {
        alertTicks = 3;
      }
      mode = 'follow';
      idleAnim = null;
      if (sleepingState) {
        sleepingState = false;
        setIsSleeping(false);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const stepLogic = () => {
      const now = Date.now();

      if (treatRef.current) {
        targetX = treatRef.current.x;
        targetY = treatRef.current.y;
        mode = 'treat';
      } else if (now - lastMouseAt > 3600 && now >= nextRoamAt && mode !== 'roam') {
        const spot = pickVisibleTarget();
        targetX = spot.x;
        targetY = spot.y;
        mode = 'roam';
        idleAnim = null;
        alertTicks = 3;
        if (sleepingState) {
          sleepingState = false;
          setIsSleeping(false);
        }
        nextRoamAt = now + 7500 + Math.random() * 5500;
      }

      const dinoRect = getDinoExclusionRect();
      if (isInsideRect(targetX, targetY, dinoRect)) {
        const clampedT = clampOutOfDino(targetX, targetY, dinoRect);
        targetX = clampedT.x;
        targetY = clampedT.y;
      }

      const dx = targetX - nekoX;
      const dy = targetY - nekoY;
      const dist = Math.hypot(dx, dy);
      const stopDist = mode === 'follow' ? 42 : mode === 'treat' ? 16 : 8;

      if (dist <= stopDist) {
        if (mode === 'treat' && treatRef.current) {
          setTreat(null);
          playCatSound('/oneko/eat.ogg', 0.26);
          showBubbleText('yum! ♥', 2000);
          mode = 'idle';
          idleTicks = 0;
          idleAnim = 'scratchSelf';
          idleAnimFrame = 0;
          return;
        }

        if (mode === 'roam') mode = 'idle';
        idleTicks += 1;

        if (!idleAnim && idleTicks > 14) {
          if (Math.random() < 0.75) {
            idleAnim = 'sleeping';
            idleAnimFrame = 0;
          } else {
            idleAnim = 'scratchSelf';
            idleAnimFrame = 0;
          }
        }

        if (idleAnim === 'sleeping') {
          if (idleAnimFrame < 7) {
            setSprite('tired', 0);
            if (sleepingState) {
              sleepingState = false;
              setIsSleeping(false);
            }
          } else {
            setSprite('sleeping', Math.floor(idleAnimFrame / 4));
            if (!sleepingState) {
              sleepingState = true;
              setIsSleeping(true);
            }
          }
          idleAnimFrame += 1;
          if (idleAnimFrame > 140) {
            idleAnim = null;
            idleAnimFrame = 0;
            idleTicks = 0;
            sleepingState = false;
            setIsSleeping(false);
          }
        } else if (idleAnim === 'scratchSelf') {
          setSprite('scratchSelf', idleAnimFrame);
          idleAnimFrame += 1;
          if (idleAnimFrame > 12) {
            idleAnim = null;
            idleAnimFrame = 0;
            idleTicks = 6;
          }
        } else {
          setSprite('idle', 0);
        }
        return;
      }

      if (sleepingState) {
        sleepingState = false;
        setIsSleeping(false);
      }
      idleTicks = 0;
      idleAnim = null;

      if (alertTicks > 0) {
        alertTicks -= 1;
        setSprite('alert', 0);
        return;
      }

      spriteStep += 1;
      let dir = '';
      if (-dy / dist > 0.45) dir += 'N';
      if (-dy / dist < -0.45) dir += 'S';
      if (-dx / dist > 0.45) dir += 'W';
      if (-dx / dist < -0.45) dir += 'E';
      setSprite(dir || 'idle', spriteStep);
    };

    const animate = (timestamp) => {
      if (timestamp - lastLogicTime >= 130) {
        lastLogicTime = timestamp;
        stepLogic();
      }

      const dinoRect = getDinoExclusionRect();
      if (isInsideRect(targetX, targetY, dinoRect)) {
        const clampedT = clampOutOfDino(targetX, targetY, dinoRect);
        targetX = clampedT.x;
        targetY = clampedT.y;
      }

      const dx = targetX - nekoX;
      const dy = targetY - nekoY;
      const dist = Math.hypot(dx, dy);
      const stopDist = mode === 'follow' ? 42 : mode === 'treat' ? 16 : 8;

      if (dist > stopDist && alertTicks === 0) {
        const speedFactor = Math.min(1, (dist - stopDist) / 48 + 0.35);
        const desiredVx = (dx / dist) * MAX_SPEED * speedFactor;
        const desiredVy = (dy / dist) * MAX_SPEED * speedFactor;
        vx += (desiredVx - vx) * STEER_LERP;
        vy += (desiredVy - vy) * STEER_LERP;
      } else {
        vx *= 0.65;
        vy *= 0.65;
      }

      if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
        const nextX = Math.min(Math.max(24, nekoX + vx), window.innerWidth - 24);
        const nextY = Math.min(Math.max(24, nekoY + vy), window.innerHeight - 24);
        const clamped = clampOutOfDino(nextX, nextY, dinoRect);
        if (clamped.y !== nextY) vy = 0;
        if (clamped.x !== nextX) vx = 0;
        nekoX = clamped.x;
        nekoY = clamped.y;
        posRef.current = { x: nekoX, y: nekoY };
        const tilt = Math.max(-5, Math.min(5, vx * 1.4));
        const bounce = Math.abs(Math.sin(timestamp * 0.014)) * -1.8;
        renderTransform(tilt, bounce);
      } else {
        const clamped = clampOutOfDino(nekoX, nekoY, dinoRect);
        if (clamped.x !== nekoX || clamped.y !== nekoY) {
          nekoX = clamped.x;
          nekoY = clamped.y;
          posRef.current = { x: nekoX, y: nekoY };
        }
        renderTransform(0, 0);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      if (menuTimerRef.current) clearTimeout(menuTimerRef.current);
      if (heartsTimerRef.current) clearTimeout(heartsTimerRef.current);
    };
  }, [hidden]);

  if (hidden) return null;

  return (
    <>
      {treat && (
        <div
          key={treat.id}
          className="oneko-treat"
          style={{ left: `${treat.x}px`, top: `${treat.y}px` }}
          aria-hidden="true"
        >
          🐟
        </div>
      )}

      <div
        ref={catRef}
        className="oneko-cat"
        role="button"
        tabIndex={-1}
        aria-label="Interact with cat mascot: pet or feed"
        title="Click to Pet or Feed!"
        style={{ backgroundImage: 'url(/oneko/classic.png)' }}
        onClick={(e) => {
          e.stopPropagation();
          playCatSound('/oneko/meow.ogg', 0.22);
          openActionMenu();
        }}
      >
        {/* Sleeping zzzzzz */}
        {isSleeping && (
          <div className="oneko-zzz-wrap" aria-hidden="true">
            <span className="oneko-z z1">z</span>
            <span className="oneko-z z2">Z</span>
            <span className="oneko-z z3">z</span>
          </div>
        )}

        {/* Affectionate floating hearts when petted */}
        {showHearts && (
          <div className="oneko-hearts-wrap" aria-hidden="true">
            <span className="oneko-heart h1">♥</span>
            <span className="oneko-heart h2">♡</span>
            <span className="oneko-heart h3">♥</span>
          </div>
        )}

        {/* Bubble / Two-option Pet or Feed Menu */}
        {(bubble || menuOpen) && (
          <div className="oneko-hud" onClick={(e) => e.stopPropagation()}>
            {menuOpen ? (
              <div className="oneko-actions">
                <button
                  type="button"
                  className="oneko-action-btn"
                  onClick={handlePet}
                >
                  ♥ Pet
                </button>
                <button
                  type="button"
                  className="oneko-action-btn"
                  onClick={handleFeed}
                >
                  🐟 Feed
                </button>
              </div>
            ) : (
              bubble && <span className="oneko-bubble">{bubble}</span>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default OnekoCat;
