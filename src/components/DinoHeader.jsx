import React, { useEffect, useRef, useState, useCallback } from 'react';
import './DinoHeader.css';

const STORAGE_HI_KEY = 'apoorv_dino_highscore';
const STORAGE_RUNS_KEY = 'apoorv_dino_runs';
const STORAGE_LAST_KEY = 'apoorv_dino_lastscore';
const STORAGE_MUTE_KEY = 'apoorv_dino_muted';

// Crisp 20x22 Chrome-style T-Rex pixel sprites
const DINO_IDLE = [
  '..........111111111.',
  '.........11211111111',
  '.........11111111111',
  '.........11111111111',
  '.........11111111111',
  '.........11111......',
  '.........11111111...',
  '1.......111111......',
  '1......1111111111...',
  '11....111111111.1...',
  '111..1111111111.....',
  '111111111111111.....',
  '.1111111111111......',
  '..11111111111.......',
  '...111111111........',
  '....111..11.........',
  '....111..11.........',
  '....11....11........',
  '....11....11........',
  '....111...111.......',
];

const DINO_RUN_1 = [
  '..........111111111.',
  '.........11211111111',
  '.........11111111111',
  '.........11111111111',
  '.........11111111111',
  '.........11111......',
  '.........11111111...',
  '1.......111111......',
  '1......1111111111...',
  '11....111111111.1...',
  '111..1111111111.....',
  '111111111111111.....',
  '.1111111111111......',
  '..11111111111.......',
  '...111111111........',
  '....111..11.........',
  '....11....111.......',
  '....11..............',
  '....111.............',
  '....................',
];

const DINO_RUN_2 = [
  '..........111111111.',
  '.........11211111111',
  '.........11111111111',
  '.........11111111111',
  '.........11111111111',
  '.........11111......',
  '.........11111111...',
  '1.......111111......',
  '1......1111111111...',
  '11....111111111.1...',
  '111..1111111111.....',
  '111111111111111.....',
  '.1111111111111......',
  '..11111111111.......',
  '...111111111........',
  '....111..11.........',
  '.....111..11........',
  '..........11........',
  '..........111.......',
  '....................',
];

const DINO_CRASH = [
  '..........111111111.',
  '.........12221111111',
  '.........12121111111',
  '.........12221111111',
  '.........11111111111',
  '.........11111......',
  '.........11111111...',
  '1.......111111......',
  '1......1111111111...',
  '11....111111111.1...',
  '111..1111111111.....',
  '111111111111111.....',
  '.1111111111111......',
  '..11111111111.......',
  '...111111111........',
  '....111..11.........',
  '....111..11.........',
  '....11....11........',
  '....11....11........',
  '....111...111.......',
];

const DINO_DUCK_1 = [
  '.............111111111.',
  '............11211111111',
  '1..........111111111111',
  '11.......11111111111111',
  '111111111111111111.....',
  '.1111111111111111111...',
  '..11111111111111.......',
  '....111...11...........',
  '....11.....111.........',
  '....111................',
];

const DINO_DUCK_2 = [
  '.............111111111.',
  '............11211111111',
  '1..........111111111111',
  '11.......11111111111111',
  '111111111111111111.....',
  '.1111111111111111111...',
  '..11111111111111.......',
  '....111...11...........',
  '.....111..11...........',
  '..........111..........',
];

const PTERO_1 = [
  '.....11.........',
  '....111.........',
  '...11111........',
  '111111111111....',
  '.1111111111111..',
  '...1111111......',
  '.....111........',
];

const PTERO_2 = [
  '.....111........',
  '....1111........',
  '111111111111....',
  '.1111111111111..',
  '...1111111......',
  '....1111........',
  '.....11.........',
];

const CACTUS_SMALL = [
  '...11...',
  '..1111..',
  '1.1111..',
  '1.1111.1',
  '111111.1',
  '.1111111',
  '..1111..',
  '..1111..',
  '..1111..',
  '..1111..',
  '..1111..',
];

const CACTUS_TALL = [
  '....11....',
  '...1111...',
  '...1111.11',
  '11.1111.11',
  '11.1111.11',
  '1111111111',
  '.11111111.',
  '...1111...',
  '...1111...',
  '...1111...',
  '...1111...',
  '...1111...',
  '...1111...',
  '...1111...',
  '...1111...',
];

const CACTUS_CLUSTER = [
  '...11.......11...',
  '..1111..11..111..',
  '1.1111.1111.111.1',
  '1.1111.1111.11111',
  '111111.1111..111.',
  '.11111.1111..111.',
  '..1111..111..111.',
  '..1111..111..111.',
  '..1111..111..111.',
  '..1111..111..111.',
];

// Standard stepped pixel-art cloud, moon, sun & star props
const CLOUD_SPRITE = [
  '.......111111...........',
  '.....1111111111.........',
  '...111111111111111......',
  '.11111111111111111111...',
  '11111111111111111111111.',
  '.111111111111111111111..',
];

const MOON_SPRITE = [
  '...1111..',
  '..1111...',
  '.1111....',
  '1111.....',
  '1111.....',
  '.1111....',
  '..1111...',
  '...1111..',
];

const SUN_SPRITE = [
  '....1....',
  '.1..1..1.',
  '..11111..',
  '.1111111.',
  '111111111',
  '.1111111.',
  '..11111..',
  '.1..1..1.',
  '....1....',
];

const STAR_SPRITE = [
  '..1..',
  '..1..',
  '11111',
  '..1..',
  '..1..',
];

// Distinct, crisp pixel-art challenge entities
const DRONE_1 = [
  '...1....1...',
  '....1..1....',
  '..11111111..',
  '.1122112211.',
  '111111111111',
  '.1111111111.',
  '...1....1...',
];

const DRONE_2 = [
  '..1......1..',
  '...1....1...',
  '..11111111..',
  '.1122112211.',
  '111111111111',
  '.1111111111.',
  '..1......1..',
];

const BOULDER_1 = [
  '....11....',
  '.1..11..1.',
  '..111111..',
  '1112222111',
  '1112112111',
  '..111111..',
  '.1..11..1.',
  '....11....',
];

const BOULDER_2 = [
  '.1......1.',
  '..1.11.1..',
  '..111111..',
  '.11222211.',
  '.11211211.',
  '..111111..',
  '..1.11.1..',
  '.1......1.',
];

const METEOR_SPRITE = [
  '.......1.1',
  '.....111..',
  '...1111.1.',
  '..11221...',
  '.112221...',
  '111221....',
  '.1111.....',
];

function drawSprite(ctx, sprite, x, y, px, fg, bg) {
  for (let r = 0; r < sprite.length; r++) {
    const row = sprite[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      ctx.fillStyle = ch === '2' ? bg : fg;
      ctx.fillRect(Math.round(x + c * px), Math.round(y + r * px), px, px);
    }
  }
}

function getThemePalette(theme) {
  if (theme === 'light') {
    return {
      bg: '#f7f4ec',
      fg: '#181614',
      fgSoft: '#3d3933',
      muted: 'rgba(24, 22, 20, 0.24)',
      subtle: 'rgba(24, 22, 20, 0.08)',
      ridge: 'rgba(24, 22, 20, 0.04)',
      accent: '#0f766e',
      amber: '#b45309',
      danger: '#dc2626',
    };
  }
  return {
    bg: '#090a0e',
    fg: '#f4f4f5',
    fgSoft: '#d4d4d8',
    muted: 'rgba(244, 244, 245, 0.24)',
    subtle: 'rgba(244, 244, 245, 0.08)',
    ridge: 'rgba(255, 255, 255, 0.03)',
    accent: '#34d399',
    amber: '#fbbf24',
    danger: '#f87171',
  };
}

function readSavedInt(key, fallback = 0) {
  try {
    const val = Number.parseInt(localStorage.getItem(key) || '', 10);
    return Number.isFinite(val) && val >= 0 ? val : fallback;
  } catch {
    return fallback;
  }
}

function readSavedBool(key, fallback = false) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v === 'true';
  } catch {
    return fallback;
  }
}

function playRetroBeep(type, muted) {
  if (muted || typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!playRetroBeep.ctx) playRetroBeep.ctx = new Ctx();
    const ctx = playRetroBeep.ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';

    if (type === 'jump') {
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    } else if (type === 'milestone') {
      osc.frequency.setValueAtTime(587, now);
      osc.frequency.setValueAtTime(880, now + 0.07);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'crash') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.16);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }
  } catch {
    // Ignore Web Audio errors
  }
}

const DinoHeader = ({ mode = 'banner' }) => {
  const isNavMode = mode === 'navbar';
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  const [theme, setTheme] = useState(
    () => (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || 'dark'
  );
  const [status, setStatus] = useState('idle'); // 'idle' | 'playing' | 'over'
  const [score, setScore] = useState(0);
  const [lastScore, setLastScore] = useState(() => readSavedInt(STORAGE_LAST_KEY, 0));
  const [highScore, setHighScore] = useState(() => readSavedInt(STORAGE_HI_KEY, 0));
  const [runs, setRuns] = useState(() => readSavedInt(STORAGE_RUNS_KEY, 0));
  const [newBest, setNewBest] = useState(false);
  const [milestoneFlash, setMilestoneFlash] = useState(false);
  const [muted, setMuted] = useState(() => readSavedBool(STORAGE_MUTE_KEY, false));

  const stateRef = useRef({
    status: 'idle',
    theme,
    muted,
    dinoY: 0,
    dinoVy: 0,
    ducking: false,
    speed: 320,
    distance: 0,
    score: 0,
    highScore: readSavedInt(STORAGE_HI_KEY, 0),
    obstacles: [],
    particles: [],
    spawnTimer: 0.9,
    ridgeOffset: 0,
    clouds: [
      { x: 160, y: 26, w: 36 },
      { x: 480, y: 18, w: 46 },
      { x: 820, y: 30, w: 30 },
      { x: 1120, y: 22, w: 40 },
    ],
    stars: [
      { rx: 0.18, y: 20 },
      { rx: 0.36, y: 34 },
      { rx: 0.58, y: 16 },
      { rx: 0.74, y: 28 },
      { rx: 0.89, y: 19 },
    ],
    pebbles: Array.from({ length: 24 }, (_, i) => ({
      x: i * 64 + (i % 3) * 17,
      w: (i % 3) + 2,
      yOff: (i % 2) * 3 + 4,
    })),
    animTime: 0,
    visible: true,
    focused: false,
  });

  useEffect(() => {
    stateRef.current.muted = muted;
  }, [muted]);

  // Sync theme live when user toggles Dark / Light mode
  useEffect(() => {
    const syncTheme = () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      setTheme(current);
      stateRef.current.theme = current;
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  // Pause loop when scrolled off-screen
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        stateRef.current.visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const spawnDust = (x, count = 4) => {
    const s = stateRef.current;
    for (let i = 0; i < count; i++) {
      s.particles.push({
        x: x + Math.random() * 14,
        y: 2 + Math.random() * 5,
        vx: -(45 + Math.random() * 75),
        vy: 18 + Math.random() * 45,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
      });
    }
  };

  const startOrJump = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'idle' || s.status === 'over') {
      const w = canvasRef.current?.clientWidth || 800;
      const px = isNavMode ? 1.75 : w < 420 ? 1.5 : w < 768 ? 1.85 : 2.15;
      s.status = 'playing';
      s.dinoY = 0;
      s.dinoVy = (isNavMode ? 235 : 245) * px;
      s.ducking = false;
      s.speed = isNavMode ? 245 : w < 540 ? 210 : 240;
      s.distance = 0;
      s.score = 0;
      s.obstacles = [];
      s.particles = [];
      s.spawnTimer = 0.72;
      setScore(0);
      setNewBest(false);
      setStatus('playing');
      playRetroBeep('jump', s.muted);

      try {
        const nextRuns = readSavedInt(STORAGE_RUNS_KEY, 0) + 1;
        localStorage.setItem(STORAGE_RUNS_KEY, String(nextRuns));
        setRuns(nextRuns);
      } catch {
        // Ignore storage errors
      }
      return;
    }

    if (s.status === 'playing' && s.dinoY <= 0.5) {
      const w = canvasRef.current?.clientWidth || 800;
      const px = isNavMode ? 1.75 : w < 420 ? 1.5 : w < 768 ? 1.85 : 2.15;
      s.dinoVy = (isNavMode ? 238 : 248) * px;
      spawnDust(isNavMode ? 136 : 56, 5);
      playRetroBeep('jump', s.muted);
    }
  }, []);

  const setDuck = useCallback((isDucking) => {
    const s = stateRef.current;
    s.ducking = isDucking;
    if (isDucking && s.dinoY > 0 && s.dinoVy > -380) {
      s.dinoVy = -380;
    }
  }, []);

  const toggleMute = (e) => {
    e.stopPropagation();
    setMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_MUTE_KEY, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  // Keyboard controls: Space/Up starts or jumps whenever the Dino header is visible or active
  useEffect(() => {
    const onKeyDown = (e) => {
      const s = stateRef.current;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        e.target?.isContentEditable ||
        document.querySelector('.openbook-overlay')
      ) {
        return;
      }

      const isJumpKey = e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
      const isDuckKey = e.code === 'ArrowDown' || e.code === 'KeyS';

      // When the Dino banner is visible on screen (or actively playing), Space always plays & never scrolls
      if (e.code === 'Space' && (s.visible || s.focused || s.status === 'playing')) {
        e.preventDefault();
        if (!e.repeat) startOrJump();
        return;
      }

      if (!s.focused && s.status !== 'playing') return;

      if (isJumpKey) {
        e.preventDefault();
        if (!e.repeat) startOrJump();
      } else if (isDuckKey && s.status === 'playing') {
        e.preventDefault();
        setDuck(true);
      }
    };

    const onKeyUp = (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        setDuck(false);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [startOrJump, setDuck]);

  // Main Canvas game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, parent.clientWidth);
      const h = Math.max(100, parent.clientHeight);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const step = (now) => {
      rafId = requestAnimationFrame(step);
      const s = stateRef.current;
      // Pause if hidden (e.g., banner on desktop or navbar on mobile)
      const el = wrapRef.current;
      if (!s.visible || !el || el.offsetParent === null) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      s.animTime += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;
      // Dynamic pixel unit & layout scaled cleanly for navbar (98px) or banner (88-124px)
      const px = isNavMode ? 1.75 : W < 420 ? 1.5 : W < 768 ? 1.85 : 2.15;
      const groundY = isNavMode ? Math.round(H - 10) : Math.round(H - Math.max(16, H * 0.18));
      const dinoX = isNavMode ? 136 : Math.round(Math.max(20, Math.min(58, W * 0.05)));
      const jumpVel = (isNavMode ? 235 : 245) * px;
      const gravity = (isNavMode ? 760 : 760) * px;

      if (s.status === 'playing') {
        const wasInAir = s.dinoY > 1;
        s.dinoY += s.dinoVy * dt;
        s.dinoVy -= gravity * dt;
        if (s.dinoY <= 0) {
          s.dinoY = 0;
          s.dinoVy = 0;
          if (wasInAir) spawnDust(dinoX, 5);
        }

        // Periodic footstep dust
        if (s.dinoY <= 0.5 && Math.random() < dt * 9) {
          spawnDust(dinoX + 4, 1);
        }

        // Comfortable, steady speed ramp (never dizzying, always readable)
        const baseSpeed = isNavMode ? 245 : W < 540 ? 210 : 240;
        s.speed = Math.min(490, baseSpeed + s.score * 0.34);
        s.distance += s.speed * dt;
        s.ridgeOffset = (s.ridgeOffset + s.speed * 0.07 * dt) % 160;

        // Clean, predictable retro score: ~10 pts/sec scaling gently with speed
        const nextScore = Math.floor(s.distance / 26);
        if (nextScore !== s.score) {
          if (nextScore > 0 && nextScore % 100 === 0) {
            playRetroBeep('milestone', s.muted);
            setMilestoneFlash(true);
            setTimeout(() => setMilestoneFlash(false), 600);
          }
          s.score = nextScore;
          setScore(nextScore);
        }

        for (const cl of s.clouds) {
          cl.x -= s.speed * 0.12 * dt;
          if (cl.x + CLOUD_SPRITE[0].length * px < 0) cl.x = W + 40 + Math.random() * 140;
        }
        for (const pb of s.pebbles) {
          pb.x -= s.speed * dt;
          if (pb.x < -12) pb.x = W + Math.random() * 60;
        }

        // Update particles
        s.particles = s.particles.filter((pt) => {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy -= 140 * dt;
          pt.life -= dt;
          return pt.life > 0 && pt.y >= 0;
        });

        // Spawn obstacles & distinct progressive entities with comfortable spacing
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          const r = Math.random();
          if (s.score >= 190 && r < 0.18) {
            // Diagonal falling pixel comet from upper sky
            const startY = Math.max(22 * px, H - 28);
            s.obstacles.push({
              kind: 'meteor',
              x: W * (0.58 + Math.random() * 0.34),
              yOffset: startY,
              vy: -32 * px,
              w: METEOR_SPRITE[0].length * px,
              h: METEOR_SPRITE.length * px,
            });
          } else if (s.score >= 130 && r < 0.36) {
            // Spiked pixel roller moving slightly faster along the ground
            s.obstacles.push({
              kind: 'boulder',
              x: W + 30,
              yOffset: 0,
              w: BOULDER_1[0].length * px,
              h: BOULDER_1.length * px,
            });
          } else if (s.score >= 85 && r < 0.54) {
            // Gentle sine-wave hovering cyber drone
            s.obstacles.push({
              kind: 'drone',
              x: W + 30,
              baseY: 11 * px,
              yOffset: 11 * px,
              phase: Math.random() * Math.PI * 2,
              w: DRONE_1[0].length * px,
              h: DRONE_1.length * px,
            });
          } else if (s.score >= 45 && r < 0.72) {
            // Flapping pterodactyl at varied altitudes
            const heights = [3 * px, 11 * px, 18 * px];
            const flyH = heights[Math.floor(Math.random() * heights.length)];
            s.obstacles.push({
              kind: 'ptero',
              x: W + 30,
              yOffset: flyH,
              w: PTERO_1[0].length * px,
              h: PTERO_1.length * px,
            });
          } else {
            const roll = Math.random();
            const sprite =
              s.score > 55 && roll < 0.28
                ? CACTUS_CLUSTER
                : roll < 0.62
                  ? CACTUS_SMALL
                  : CACTUS_TALL;
            const count = sprite === CACTUS_CLUSTER || s.score <= 45 ? 1 : Math.random() < 0.3 ? 2 : 1;
            const singleW = sprite[0].length * px;
            s.obstacles.push({
              kind: 'cactus',
              sprite,
              count,
              x: W + 30,
              yOffset: 0,
              w: singleW * count + (count - 1) * 3,
              h: sprite.length * px,
            });
          }
          const minGap = Math.max(0.85, 1.55 - s.speed / 720);
          s.spawnTimer = minGap + Math.random() * 0.65;
        }

        // Collisions (slightly forgiving boxes)
        const isDucking = s.ducking && s.dinoY <= 1;
        const activeDino = isDucking ? DINO_DUCK_1 : DINO_RUN_1;
        const dinoW = activeDino[0].length * px;
        const dinoH = activeDino.length * px;
        const dinoBox = {
          x: dinoX + 6,
          y: groundY - dinoH - s.dinoY + 5,
          w: dinoW - 12,
          h: dinoH - 8,
        };

        const remaining = [];
        let hit = false;
        for (const ob of s.obstacles) {
          if (ob.kind === 'meteor') {
            ob.x -= s.speed * 0.85 * dt;
            ob.yOffset = Math.max(0, ob.yOffset + ob.vy * dt);
          } else if (ob.kind === 'boulder') {
            ob.x -= s.speed * 1.16 * dt;
          } else if (ob.kind === 'drone') {
            ob.x -= s.speed * 1.04 * dt;
            ob.yOffset = Math.max(2 * px, ob.baseY + Math.sin(s.animTime * 3.5 + ob.phase) * (5 * px));
          } else {
            ob.x -= s.speed * (ob.kind === 'ptero' ? 1.08 : 1) * dt;
          }

          if (ob.x + ob.w < -40) continue;
          remaining.push(ob);

          const obBox = {
            x: ob.x + 3,
            y: groundY - ob.h - ob.yOffset + 3,
            w: ob.w - 6,
            h: ob.h - 5,
          };

          if (
            dinoBox.x < obBox.x + obBox.w &&
            dinoBox.x + dinoBox.w > obBox.x &&
            dinoBox.y < obBox.y + obBox.h &&
            dinoBox.y + dinoBox.h > obBox.y
          ) {
            hit = true;
          }
        }
        s.obstacles = remaining;

        if (hit) {
          s.status = 'over';
          setStatus('over');
          setLastScore(s.score);
          playRetroBeep('crash', s.muted);
          try {
            localStorage.setItem(STORAGE_LAST_KEY, String(s.score));
          } catch {
            // Ignore storage errors
          }
          if (s.score > s.highScore) {
            s.highScore = s.score;
            setHighScore(s.score);
            setNewBest(true);
            try {
              localStorage.setItem(STORAGE_HI_KEY, String(s.score));
            } catch {
              // Ignore storage errors
            }
          }
        }
      }

      // Render frame
      const pal = getThemePalette(s.theme);
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = false;

      // Sky background
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle parallax architectural horizon ridge
      ctx.fillStyle = pal.ridge;
      for (let rx = -s.ridgeOffset; rx < W + 160; rx += 160) {
        ctx.fillRect(Math.round(rx + 12), groundY - 26, 42, 26);
        ctx.fillRect(Math.round(rx + 26), groundY - 38, 18, 12);
        ctx.fillRect(Math.round(rx + 84), groundY - 18, 56, 18);
      }

      // Pixel Stars & Crescent Moon (Dark) / Pixel Sun (Light)
      if (s.theme === 'dark') {
        for (let i = 0; i < s.stars.length; i++) {
          const st = s.stars[i];
          const twinkle = Math.sin(s.animTime * 2.2 + i) > 0 ? 0.38 : 0.14;
          drawSprite(ctx, STAR_SPRITE, W * st.rx, st.y, 1.5, `rgba(244, 244, 245, ${twinkle})`, pal.bg);
        }
        drawSprite(ctx, MOON_SPRITE, W * 0.84, 14, px, pal.muted, pal.bg);
      } else {
        drawSprite(ctx, SUN_SPRITE, W * 0.84, 12, px, pal.muted, pal.bg);
      }

      // Stepped Pixel-Art Clouds
      for (const cl of s.clouds) {
        drawSprite(ctx, CLOUD_SPRITE, cl.x, cl.y, Math.max(1.2, px * 0.75), pal.subtle, pal.bg);
      }

      // Pixel Ground Horizon + Bumps + Pebbles
      ctx.fillStyle = pal.muted;
      ctx.fillRect(0, groundY, W, Math.max(1.5, px * 0.8));
      for (const pb of s.pebbles) {
        const pxX = Math.round(pb.x % (W + 40));
        ctx.fillRect(pxX, groundY + pb.yOff, pb.w * (px * 0.6), Math.max(1.2, px * 0.6));
      }

      // Dust particles
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife) * 0.55;
        ctx.fillStyle = pal.fg;
        ctx.fillRect(Math.round(pt.x), Math.round(groundY - pt.y), 2, 2);
      }
      ctx.globalAlpha = 1;

      // Obstacles & Custom Entities
      for (const ob of s.obstacles) {
        if (ob.kind === 'ptero') {
          const wingFrame = Math.floor(s.animTime * 8) % 2 === 0 ? PTERO_1 : PTERO_2;
          drawSprite(ctx, wingFrame, ob.x, groundY - ob.h - ob.yOffset, px, pal.fgSoft, pal.bg);
        } else if (ob.kind === 'drone') {
          const droneFrame = Math.floor(s.animTime * 10) % 2 === 0 ? DRONE_1 : DRONE_2;
          drawSprite(ctx, droneFrame, ob.x, groundY - ob.h - ob.yOffset, px, pal.accent, pal.bg);
        } else if (ob.kind === 'boulder') {
          const rollFrame = Math.floor(s.animTime * 10) % 2 === 0 ? BOULDER_1 : BOULDER_2;
          drawSprite(ctx, rollFrame, ob.x, groundY - ob.h, px, pal.amber, pal.bg);
        } else if (ob.kind === 'meteor') {
          drawSprite(ctx, METEOR_SPRITE, ob.x, groundY - ob.h - ob.yOffset, px, pal.danger, pal.bg);
        } else {
          const stepW = ob.sprite[0].length * px + 3;
          for (let i = 0; i < ob.count; i++) {
            drawSprite(ctx, ob.sprite, ob.x + i * stepW, groundY - ob.h, px, pal.fgSoft, pal.bg);
          }
        }
      }

      // Dino sprite
      let dinoSprite = DINO_IDLE;
      if (s.status === 'over') {
        dinoSprite = DINO_CRASH;
      } else if (s.status === 'playing') {
        if (s.dinoY > 1) {
          dinoSprite = DINO_IDLE;
        } else if (s.ducking) {
          dinoSprite = Math.floor(s.animTime * 12) % 2 === 0 ? DINO_DUCK_1 : DINO_DUCK_2;
        } else {
          dinoSprite = Math.floor(s.animTime * 12) % 2 === 0 ? DINO_RUN_1 : DINO_RUN_2;
        }
      }
      const dinoH = dinoSprite.length * px;
      drawSprite(
        ctx,
        dinoSprite,
        dinoX,
        groundY - dinoH - s.dinoY,
        px,
        s.status === 'over' ? pal.danger : pal.fg,
        pal.bg
      );

      ctx.restore();
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const padScore = (n) => String(Math.min(99999, Math.max(0, n))).padStart(5, '0');

  if (isNavMode) {
    return (
      <div
        ref={wrapRef}
        className={`dino-nav-layer ${theme === 'light' ? 'is-light' : 'is-dark'}`}
        onMouseEnter={() => {
          stateRef.current.focused = true;
        }}
        onMouseLeave={() => {
          stateRef.current.focused = false;
        }}
        onPointerDown={(e) => {
          if (e.target.closest('a, button')) return;
          startOrJump();
        }}
      >
        <canvas ref={canvasRef} className="dino-canvas" />
        <div className="dino-nav-hud">
          <div className="dino-counter-pill" aria-label={`High score ${highScore}, current score ${score}`}>
            <span className="dino-counter-hi">
              <span className="dino-counter-lbl">HI</span>
              <span className="dino-counter-val">{padScore(highScore)}</span>
            </span>
            <span className="dino-counter-sep" aria-hidden="true" />
            <span className={`dino-counter-cur ${milestoneFlash ? 'is-flash' : ''}`}>
              <span className="dino-counter-val">{padScore(score)}</span>
            </span>
          </div>
          <button
            type="button"
            className="dino-mute-btn"
            onClick={toggleMute}
            title={muted ? 'Unmute game SFX' : 'Mute game SFX'}
            aria-label={muted ? 'Unmute game sound' : 'Mute game sound'}
          >
            {muted ? (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={`dino-header-wrap ${theme === 'light' ? 'is-light' : 'is-dark'}`}
      tabIndex={0}
      role="region"
      aria-label="Interactive pixel dinosaur mini-game header"
      onMouseEnter={() => {
        stateRef.current.focused = true;
      }}
      onMouseLeave={() => {
        stateRef.current.focused = false;
      }}
      onFocus={() => {
        stateRef.current.focused = true;
      }}
      onBlur={() => {
        stateRef.current.focused = false;
      }}
      onPointerDown={(e) => {
        if (e.target.closest('.dino-duck-btn') || e.target.closest('.dino-mute-btn')) return;
        startOrJump();
      }}
    >
      <div className="dino-header-box">
        {/* Architectural corner registration ticks */}
        <span className="dino-tick tl" aria-hidden="true" />
        <span className="dino-tick tr" aria-hidden="true" />
        <span className="dino-tick bl" aria-hidden="true" />
        <span className="dino-tick br" aria-hidden="true" />

        {/* Sleek Top Telemetry Strip */}
        <div className="dino-topbar">
          <div className="dino-hud-left">
            <span className={`dino-status-dot is-${status}`} aria-hidden="true" />
          </div>

          <div className="dino-hud-right">
            <div className="dino-counter-pill" aria-label={`High score ${highScore}, current score ${score}`}>
              <span className="dino-counter-hi">
                <span className="dino-counter-lbl">HI</span>
                <span className="dino-counter-val">{padScore(highScore)}</span>
              </span>
              <span className="dino-counter-sep" aria-hidden="true" />
              <span className={`dino-counter-cur ${milestoneFlash ? 'is-flash' : ''}`}>
                <span className="dino-counter-val">{padScore(score)}</span>
              </span>
            </div>
            <button
              type="button"
              className="dino-mute-btn"
              onClick={toggleMute}
              title={muted ? 'Unmute game SFX' : 'Mute game SFX'}
              aria-label={muted ? 'Unmute game sound' : 'Mute game sound'}
            >
              {muted ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Pixel Canvas Stage */}
        <div className="dino-stage">
          <canvas ref={canvasRef} className="dino-canvas" />

          {status !== 'playing' && (
            <div className="dino-center-overlay">
              <div className={`dino-prompt-pill ${status === 'over' ? 'is-over' : ''}`}>
                {status === 'idle' ? (
                  <>
                    <span className="dino-prompt-dot" />
                    <span>PRESS SPACE OR TAP TO START</span>
                  </>
                ) : (
                  <>
                    <svg className="dino-retry-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square">
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                    <span>GAME OVER</span>
                    {newBest && <span className="dino-new-best">NEW HI!</span>}
                    <span className="dino-retry-sub">SPACE / TAP</span>
                  </>
                )}
              </div>
            </div>
          )}

          {status === 'playing' && (
            <button
              type="button"
              className="dino-duck-btn"
              onPointerDown={(e) => {
                e.stopPropagation();
                setDuck(true);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                setDuck(false);
              }}
              onPointerLeave={() => setDuck(false)}
              onPointerCancel={() => setDuck(false)}
              aria-label="Duck"
            >
              DUCK ↓
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DinoHeader;
