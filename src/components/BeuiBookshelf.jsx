import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { createBookSounds } from '../utils/bookSounds';

const EASE_OUT = [0.16, 1, 0.3, 1];
const SPRING_MOUSE = { stiffness: 200, damping: 15, mass: 0.3 };

const PULL = { duration: 0.42, ease: EASE_OUT };
const TURN = { duration: 0.5, ease: EASE_OUT };
const LAG = 0.08;
const INSTANT = { duration: 0 };
const FADE = { duration: 0.2, ease: EASE_OUT };

const DEFAULT_THICKNESS = 42;
const PERSPECTIVE = 1600;
const PULL_DEPTH = 40;
const HOVER_LIFT = 8;
const HOVER_DEPTH = 10;
const HOVER_TIP = 5;
const MAX_TILT = 6;
const SIDE_SHADE = 0.5;
const DRAG_SLOP = 6;
const FLING = 0.22;
const RUBBER = 0.3;

const subscribeNoop = () => () => {};

function useHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  return useHydrated() && reduce;
}

function useHoverCapable() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  return canHover;
}

function capturePointer(element, pointerId) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Implicit capture still applies on touch.
  }
}

function releasePointer(element, pointerId) {
  try {
    if (element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId);
    }
  } catch {
    // Capture already dropped.
  }
}

function readableText(color) {
  const hex = String(color || '').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!hex) return '#ffffff';
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex;
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.55 ? '#1c1917' : '#fafaf9';
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function layoutShelf(books, openIndex, cover, gap, openGap) {
  const slots = [];
  let x = 0;
  books.forEach((book, i) => {
    const open = i === openIndex;
    if (i > 0) x += open || i - 1 === openIndex ? openGap : gap;
    slots.push(x);
    x += open ? cover : (book.thickness ?? DEFAULT_THICKNESS);
  });
  return { slots, width: x };
}

/**
 * 3D Physical Bookshelf (adapted from beui.dev/components/motion/bookshelf).
 * - First click pulls a book off the shelf and turns it 90deg to face the viewer.
 * - Second click on the turned-out cover invokes `onOpenSpread(book.id)` to open
 *   the two-page book spread modal.
 */
export function BeuiBookshelf({
  books = [],
  value,
  defaultValue = null,
  onValueChange,
  onOpenSpread,
  height: propHeight = 300,
  coverRatio = 0.68,
  gap = 4,
  openGap = 16,
  tilt = true,
  sound = true,
  className = '',
}) {
  const reduce = useReducedMotion() ?? false;
  const canHover = useHoverCapable();

  const soundsRef = useRef(null);
  const sounds = useCallback(() => {
    if (!sound) return null;
    soundsRef.current ??= createBookSounds();
    return soundsRef.current;
  }, [sound]);

  useEffect(
    () => () => {
      soundsRef.current?.dispose();
      soundsRef.current = null;
    },
    []
  );

  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const openId = value !== undefined ? value : uncontrolled;
  const openIndex = books.findIndex((b) => b.id === openId);
  const [closingId, setClosingId] = useState(null);

  const setOpen = useCallback(
    (id) => {
      if (id === openId) return;
      setClosingId(openId);
      if (value === undefined) setUncontrolled(id);
      onValueChange?.(id);
      if (id === null) sounds()?.push();
      else sounds()?.pull();
    },
    [openId, value, onValueChange, sounds]
  );

  // Measure frame width so the shelf scales & centers cleanly across all devices
  const frameRef = useRef(null);
  const [frameWidth, setFrameWidth] = useState(0);
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    setFrameWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Responsive height for narrow viewports while preserving desktop proportions
  const height = frameWidth > 0 && frameWidth < 520 ? Math.min(propHeight, 250) : propHeight;
  const cover = Math.round(height * coverRatio);
  const closed = layoutShelf(books, -1, cover, gap, openGap);
  const shelf = layoutShelf(books, openIndex, cover, gap, openGap);

  const fit = frameWidth ? Math.min(1, frameWidth / Math.max(closed.width + 24, 1)) : 1;
  const visible = frameWidth ? frameWidth / fit : shelf.width;
  const canOverflow = frameWidth > 0 && closed.width + cover + 2 * openGap > visible;
  const overflowing = openIndex >= 0 && shelf.width > visible;

  let rowX = -shelf.width / 2;
  if (overflowing) {
    const center = shelf.slots[openIndex] + cover / 2;
    rowX = clamp(-center, visible / 2 - shelf.width, -visible / 2);
  }

  const pan = useMotionValue(0);
  const panMin = overflowing ? visible / 2 - shelf.width - rowX : 0;
  const panMax = overflowing ? -visible / 2 - rowX : 0;
  const panRange = useRef({ min: panMin, max: panMax, fit });
  panRange.current = { min: panMin, max: panMax, fit };

  useEffect(() => {
    void openId;
    if (pan.get() === 0) return;
    const controls = animate(pan, 0, reduce ? INSTANT : TURN);
    return () => controls.stop();
  }, [openId, pan, reduce]);

  const drag = useRef(null);
  const swallowClick = useRef(false);

  const onPointerDown = (e) => {
    swallowClick.current = false;
    sounds()?.prepare();
    if (!overflowing) return;
    pan.stop();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      pan: pan.get(),
      dragging: false,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
    };
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.dragging) {
      if (Math.abs(dx) < DRAG_SLOP || Math.abs(dx) < Math.abs(e.clientY - d.y)) {
        return;
      }
      d.dragging = true;
      capturePointer(e.currentTarget, e.pointerId);
    }
    const { min, max, fit: scale } = panRange.current;
    const raw = d.pan + dx / scale;
    const over = raw > max ? raw - max : raw < min ? raw - min : 0;
    pan.set(raw - over + over * RUBBER);
    const now = performance.now();
    const dt = now - d.lastT;
    if (dt > 0) d.vx = ((e.clientX - d.lastX) / dt) * 1000;
    d.lastX = e.clientX;
    d.lastT = now;
  };

  const onPointerUp = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.dragging) return;
    releasePointer(e.currentTarget, e.pointerId);
    swallowClick.current = true;
    const { min, max, fit: scale } = panRange.current;
    const target = clamp(pan.get() + (d.vx * FLING) / scale, min, max);
    if (reduce) pan.set(target);
    else animate(pan, target, TURN);
  };

  const onWheel = (e) => {
    if (!overflowing || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    pan.stop();
    const { min, max, fit: scale } = panRange.current;
    pan.set(clamp(pan.get() - e.deltaX / scale, min, max));
  };

  const buttonsRef = useRef([]);
  const onKeyDown = (e) => {
    const index = buttonsRef.current.indexOf(e.target);
    if (index < 0) return;
    let next = index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = index + 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = index - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = books.length - 1;
    else if (e.key === 'Escape' && openId !== null) {
      e.preventDefault();
      setOpen(null);
      return;
    } else return;

    e.preventDefault();
    next = clamp(next, 0, books.length - 1);
    buttonsRef.current[next]?.focus();
    if (openId !== null) setOpen(books[next].id);
  };

  const [hoverId, setHoverId] = useState(null);
  const slide = reduce ? INSTANT : { ...TURN, delay: openIndex >= 0 ? LAG : 0 };

  return (
    <div
      ref={frameRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onClick={(e) => {
        // Clicking empty shelf space pushes the turned-out book back in
        if (e.target === e.currentTarget && openId !== null) {
          setOpen(null);
        }
      }}
      onClickCapture={(e) => {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      className={`beui-shelf-frame ${canOverflow ? 'has-overflow-mask' : ''} ${className}`}
      style={{ height: (height + 64) * fit }}
    >
      <div
        className="beui-shelf-stage"
        style={{
          width: 0,
          height,
          marginTop: -height / 2,
          transform: `scale(${fit})`,
        }}
      >
        <ul
          aria-label="Bookshelf"
          onKeyDown={onKeyDown}
          className="beui-shelf-list"
          style={{
            height,
            perspective: PERSPECTIVE,
            perspectiveOrigin: '0 50%',
          }}
        >
          {
            /* Books animate smoothly when switching All / Featured / Non-Featured */
          }
          <AnimatePresence initial={false}>
            {books.map((book, i) => (
              <BeuiBook
                key={book.id}
                index={i}
                book={book}
                name={book.author ? `${book.title} by ${book.author}` : book.title}
                x={rowX + shelf.slots[i]}
                slide={slide}
                pan={pan}
                open={i === openIndex}
                closing={book.id === closingId}
                hovered={canHover && hoverId === book.id}
                tilt={tilt && canHover}
                reduce={reduce}
                height={height}
                cover={cover}
                buttonRef={(el) => {
                  buttonsRef.current[i] = el;
                }}
                onToggle={() => {
                  if (i === openIndex) {
                    if (onOpenSpread) {
                      onOpenSpread(book.id);
                    } else {
                      setOpen(null);
                    }
                  } else {
                    setOpen(book.id);
                  }
                }}
                onHover={(over) => {
                  setHoverId((id) => (over ? book.id : id === book.id ? null : id));
                  if (over && i !== openIndex) sounds()?.tap();
                }}
                onSettled={() => setClosingId((id) => (id === book.id ? null : id))}
              />
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}

function BeuiBook({
  index = 0,
  book,
  name,
  x,
  slide,
  pan,
  open,
  closing,
  hovered,
  tilt,
  reduce,
  height,
  cover,
  buttonRef,
  onToggle,
  onHover,
  onSettled,
}) {
  const hideShades = useHydratedReducedMotion();
  const thickness = book.thickness ?? DEFAULT_THICKNESS;
  const text = book.textColor ?? readableText(book.color);
  const turned = open && !reduce;
  const lifted = hovered && !open && !reduce;
  const turn = (cover - thickness) / 2;

  const angle = useMotionValue(turned ? -90 : 0);
  const coverShade = useTransform(angle, [-90, 0], [0, SIDE_SHADE]);
  const spineShade = useTransform(angle, [-90, 0], [SIDE_SHADE, 0]);

  const frontZ = useTransform(angle, (a) => (a < -45 ? 3 : 1));
  const backZ = useTransform(angle, (a) => (a < -45 ? 2 : 1));
  const zIndex = reduce ? (open ? 3 : 1) : open ? frontZ : closing ? backZ : 1;

  const tiltX = useSpring(0, SPRING_MOUSE);
  const tiltY = useSpring(0, SPRING_MOUSE);
  const canTilt = tilt && turned;

  useEffect(() => {
    if (canTilt) return;
    tiltX.set(0);
    tiltY.set(0);
  }, [canTilt, tiltX, tiltY]);

  const onPointerMove = (e) => {
    if (!canTilt || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    tiltY.set((px - 0.5) * 2 * MAX_TILT);
    tiltX.set((0.5 - py) * 2 * MAX_TILT);
  };

  const enterDelay = reduce ? 0 : Math.min(index * 0.035, 0.28);
  const dropSpring = reduce
    ? INSTANT
    : { type: 'spring', stiffness: 270, damping: 21, mass: 0.85, delay: enterDelay };

  return (
    <motion.li
      className="beui-book-item"
      style={{ width: thickness, height, zIndex }}
      initial={reduce ? { x, opacity: 1 } : { x, y: -85, opacity: 0, rotateZ: -2.5 }}
      animate={{ x, y: 0, opacity: 1, rotateZ: 0 }}
      exit={
        reduce
          ? { opacity: 0, transition: { duration: 0.01 } }
          : {
              opacity: 0,
              y: 34,
              scale: 0.92,
              transition: { duration: 0.22, ease: EASE_OUT },
            }
      }
      transition={{
        x: slide,
        y: dropSpring,
        rotateZ: dropSpring,
        opacity: reduce ? INSTANT : { duration: 0.26, delay: enterDelay, ease: EASE_OUT },
      }}
    >
      <motion.span className="beui-book-pan" style={{ x: pan }}>
        <span aria-hidden="true" className="beui-book-scene">
          {/* Pull off shelf / hover lift */}
          <motion.span
            className="beui-book-pull"
            style={{
              width: thickness,
              height,
              transformOrigin: '50% 100% 0',
            }}
            initial={false}
            animate={{
              y: lifted ? -HOVER_LIFT : 0,
              z: turned ? PULL_DEPTH : lifted ? HOVER_DEPTH : 0,
              rotateX: lifted ? -HOVER_TIP : 0,
            }}
            transition={reduce ? INSTANT : { ...PULL, delay: closing && !open ? LAG : 0 }}
            onAnimationComplete={() => {
              if (closing && !open) onSettled();
            }}
          >
            <BeuiShadow open={open} cover={cover} height={height} reduce={reduce} />

            {/* Cursor tilt */}
            <motion.span
              className="beui-book-tilt"
              style={{
                width: thickness,
                height,
                rotateX: tiltX,
                rotateY: tiltY,
                transformOrigin: `${cover / 2}px 50% 0`,
              }}
            >
              {/* Turn 90deg from spine to cover */}
              <motion.span
                className="beui-book-turn"
                style={{
                  width: thickness,
                  height,
                  transformOrigin: `${thickness / 2}px 50% ${-cover / 2}px`,
                }}
                initial={false}
                animate={{
                  x: turned ? turn : 0,
                  z: turned ? turn : 0,
                  rotateY: turned ? -90 : 0,
                }}
                transition={reduce ? INSTANT : { ...TURN, delay: open ? LAG : 0 }}
                onUpdate={(latest) => {
                  const val = Number.parseFloat(String(latest.rotateY));
                  if (!Number.isNaN(val)) angle.set(val);
                }}
              >
                <BeuiSpine
                  book={book}
                  text={text}
                  thickness={thickness}
                  height={height}
                  hidden={open && reduce}
                  shade={hideShades ? null : spineShade}
                />
                <BeuiCover
                  book={book}
                  text={text}
                  thickness={thickness}
                  width={cover}
                  height={height}
                  reduce={reduce}
                  open={open}
                  shade={hideShades ? null : coverShade}
                />
              </motion.span>
            </motion.span>
          </motion.span>
        </span>

        <button
          ref={buttonRef}
          type="button"
          aria-label={open ? `Open ${book.title}` : name}
          aria-pressed={open}
          title={open ? `Click to read "${book.title}"` : `Inspect "${book.title}"`}
          onClick={onToggle}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') onHover(true);
          }}
          onPointerLeave={() => {
            onHover(false);
            tiltX.set(0);
            tiltY.set(0);
          }}
          onPointerMove={onPointerMove}
          className="beui-book-hit"
          style={{ width: open ? cover : thickness, height }}
        />
      </motion.span>
    </motion.li>
  );
}

function BeuiShadow({ open, cover, height, reduce }) {
  return (
    <motion.span
      className="beui-book-shadow"
      style={{ top: height - 12, width: cover, height: 28, z: -2 }}
      initial={false}
      animate={{ opacity: open ? 1 : 0, scaleX: open || reduce ? 1 : 0.6 }}
      transition={reduce ? FADE : PULL}
    />
  );
}

function BeuiShade({ opacity }) {
  if (!opacity) return null;
  return <motion.span className="beui-book-shade" style={{ opacity }} />;
}

function BeuiSpine({ book, text, thickness, height, hidden, shade }) {
  return (
    <motion.span
      className="beui-book-spine"
      style={{ width: thickness, height, backgroundColor: book.color, color: text }}
      initial={false}
      animate={{ opacity: hidden ? 0 : 1 }}
      transition={FADE}
    >
      <span className="beui-spine-cloth" />
      <span className="beui-spine-band beui-spine-band-top" />
      <span className="beui-spine-band beui-spine-band-top-inner" />
      <span className="beui-spine-band beui-spine-band-bottom" />
      <span className="beui-spine-band beui-spine-band-bottom-inner" />
      <span className="beui-spine-corners" aria-hidden="true">
        <span className="sc tl" />
        <span className="sc tr" />
        <span className="sc bl" />
        <span className="sc br" />
      </span>
      <span className="beui-spine-title-wrap">
        <span className="beui-spine-title">{book.title}</span>
      </span>
      {book.number ? <span className="beui-spine-num">{book.number}</span> : null}
      <BeuiShade opacity={shade} />
    </motion.span>
  );
}

function BeuiCover({ book, text, thickness, width, height, reduce, open, shade }) {
  const flat = useHydratedReducedMotion();
  return (
    <motion.span
      className="beui-book-cover"
      style={{
        width,
        height,
        backgroundColor: book.color,
        color: text,
        transformOrigin: '0 50%',
        transform: flat ? 'none' : `translateX(${thickness}px) rotateY(90deg)`,
      }}
      initial={false}
      animate={{ opacity: reduce && !open ? 0 : 1 }}
      transition={FADE}
    >
      {book.coverImage ? (
        <img src={book.coverImage} alt="" draggable={false} className="beui-cover-img" />
      ) : (
        <>
          <span className="beui-cover-border" aria-hidden="true">
            <span className="beui-cover-corner tl" />
            <span className="beui-cover-corner tr" />
            <span className="beui-cover-corner bl" />
            <span className="beui-cover-corner br" />
          </span>
          <div className="beui-cover-top">
            {book.number ? <span className="beui-cover-num">{book.number}</span> : null}
            <span className="beui-cover-title">{book.title}</span>
          </div>
          <div className="beui-cover-bottom">
            <span className="beui-cover-rule" aria-hidden="true" />
            {book.subtitle ? <span className="beui-cover-subtitle">{book.subtitle}</span> : null}
          </div>
        </>
      )}
      <span className="beui-cover-hinge" />
      <BeuiShade opacity={shade} />
    </motion.span>
  );
}
