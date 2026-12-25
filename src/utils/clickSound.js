/**
 * Sound effects manager:
 * - /sounds/click.mp3 for all regular buttons & interactive controls
 * - /sounds/toggle.mp3 exclusively for the theme toggle button
 */

const CLICK_SOUND_URL = '/sounds/click.mp3';
const TOGGLE_SOUND_URL = '/sounds/toggle.mp3';

let audioCtx = null;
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
  '.shelf-book-slot',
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
  if (typeof window === 'undefined' || decodedBuffers[url] || loadingFlags[url]) return;
  loadingFlags[url] = true;

  if (!fallbackAudios[url]) {
    const audio = new Audio(url);
    audio.preload = 'auto';
    fallbackAudios[url] = audio;
  }

  fetch(url)
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((buf) => {
      if (!buf) return null;
      const ctx = getAudioContext();
      if (!ctx) return null;
      return ctx.decodeAudioData(buf);
    })
    .then((decoded) => {
      if (decoded) decodedBuffers[url] = decoded;
    })
    .catch(() => {})
    .finally(() => {
      loadingFlags[url] = false;
    });
}

function playSoundUrl(url, volume = 0.85) {
  try {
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
    playClickSound();
  };

  document.addEventListener('click', handleClick, { capture: true, passive: true });
  return () => {
    document.removeEventListener('click', handleClick, { capture: true });
  };
}
