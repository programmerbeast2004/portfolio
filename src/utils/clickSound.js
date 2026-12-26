/**
 * Sound effects manager:
 * - /sounds/click.mp3 for all regular buttons & interactive controls
 * - /sounds/toggle.mp3 exclusively for the theme toggle button
 */

const CLICK_SOUND_URL = '/sounds/click.mp3';
const TOGGLE_SOUND_URL = '/sounds/toggle.mp3';
const INTRO_SOUND_URL = '/sounds/intro.mp3';

let audioCtx = null;
const rawBuffers = {};
const decodedBuffers = {};
const loadingFlags = {};
const fallbackAudios = {};
let lastClickAt = 0;

const INTERACTIVE_SELECTOR = [
  'button',
  '[role="button"]',
  'a',
  'input[type="button"]',
  'input[type="submit"]',
  'input[type="reset"]',
  'input[type="checkbox"]',
  'label[for]',
  '.doodle-link',
  '.doodle-btn',
  '.doodle-filter-btn',
  '.doodle-action-btn',
  '.shelf-nav-arrow',
  '.scroll-top',
  '.openbook-corner-close-btn',
  '.openbook-flipper-btn'
].join(', ');

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function preloadSound(url) {
  if (typeof window === 'undefined' || rawBuffers[url] || loadingFlags[url]) return;
  loadingFlags[url] = true;

  if (!fallbackAudios[url]) {
    const audio = new Audio(url);
    audio.preload = 'auto';
    fallbackAudios[url] = audio;
  }

  // Fetch raw bytes only — never create AudioContext before a user gesture
  fetch(url)
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((buf) => {
      if (buf) rawBuffers[url] = buf;
    })
    .catch(() => {})
    .finally(() => {
      loadingFlags[url] = false;
    });
}

function decodeSoundIfReady(url) {
  if (decodedBuffers[url] || !rawBuffers[url]) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const copy = rawBuffers[url].slice(0);
  delete rawBuffers[url];
  ctx
    .decodeAudioData(copy)
    .then((decoded) => {
      if (decoded) decodedBuffers[url] = decoded;
    })
    .catch(() => {});
}

function playSoundUrl(url, volume = 0.85) {
  try {
    decodeSoundIfReady(url);
    const ctx = getAudioContext();
    const buffer = decodedBuffers[url];
    if (ctx && buffer) {
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, ctx.currentTime);

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    }

    const base = fallbackAudios[url] || new Audio(url);
    fallbackAudios[url] = base;
    const clone = base.cloneNode();
    clone.volume = volume;
    clone.play().catch(() => {});
  } catch {
    // Ignore audio errors
  }
}

export function playClickSound() {
  const nowMs = performance.now();
  if (nowMs - lastClickAt < 45) return;
  lastClickAt = nowMs;
  playSoundUrl(CLICK_SOUND_URL, 0.85);
}

export function playToggleSound() {
  playSoundUrl(TOGGLE_SOUND_URL, 0.9);
}

let introStarted = false;

/**
 * Plays the entry chime (/sounds/intro.mp3) once on first-time landing page load.
 * Fires onPlay() on the exact 'playing' frame so visual animations stay 100% synced.
 * If browser autoplay is blocked, calls onBlocked() and waits for first gesture.
 */
export function playIntroSound({ onBlocked, onPlay, onEnded } = {}) {
  if (typeof window === 'undefined' || introStarted) return () => {};

  let cancelled = false;
  let audioEl = null;

  const detachUnlock = () => {
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('keydown', onFirstGesture, true);
  };

  const notifyPlay = () => {
    if (cancelled || introStarted) return;
    introStarted = true;
    detachUnlock();
    const durationMs =
      audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0
        ? Math.round(audioEl.duration * 1000)
        : 2100;
    if (onPlay) onPlay(durationMs);
  };

  const startPlayback = () => {
    if (introStarted || cancelled) return;
    try {
      audioEl = new Audio(INTRO_SOUND_URL);
      audioEl.preload = 'auto';
      audioEl.volume = 0.85;

      audioEl.addEventListener('playing', notifyPlay, { once: true });
      if (onEnded) {
        audioEl.addEventListener(
          'ended',
          () => {
            if (!cancelled) onEnded();
          },
          { once: true }
        );
      }

      const promise = audioEl.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(() => {
            notifyPlay();
          })
          .catch(() => {
            if (!cancelled && onBlocked) onBlocked();
          });
      }
    } catch {
      if (!cancelled && onBlocked) onBlocked();
    }
  };

  const onFirstGesture = () => {
    if (cancelled || introStarted) return;
    startPlayback();
  };

  window.addEventListener('pointerdown', onFirstGesture, { capture: true, once: true, passive: true });
  window.addEventListener('keydown', onFirstGesture, { capture: true, once: true, passive: true });

  startPlayback();

  return () => {
    cancelled = true;
    detachUnlock();
    if (audioEl) {
      audioEl.removeEventListener('playing', notifyPlay);
    }
  };
}

/**
 * Installs a single delegated click listener for all buttons except the theme toggle.
 */
export function attachGlobalClickSound() {
  if (typeof document === 'undefined') return () => {};

  preloadSound(CLICK_SOUND_URL);
  preloadSound(TOGGLE_SOUND_URL);

  const handleClick = (e) => {
    const target = e.target?.closest?.(INTERACTIVE_SELECTOR);
    if (!target || target.disabled || target.getAttribute('aria-disabled') === 'true') {
      return;
    }
    // Theme toggle plays its own dedicated symbiote toggle sound
    if (target.closest('[aria-label="Toggle theme"]')) {
      return;
    }
    // Clicking on bookshelf books or the oneko cat mascot should not play generic button click
    if (e.target?.closest?.('.shelf-book-slot, .oneko-cat, .oneko-action-btn')) {
      return;
    }
    playClickSound();
  };

  document.addEventListener('click', handleClick, { capture: true, passive: true });
  return () => {
    document.removeEventListener('click', handleClick, { capture: true });
  };
}
