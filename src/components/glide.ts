import type Lenis from "lenis";

/**
 * The scroll has weight: the wheel sets where to go, and the page eases there. While it moves, neighbouring columns
 * trail it by different amounts and catch up when it stops. Only for a mouse: a phone keeps its own scroll and never
 * loads any of this, and people who ask for less motion get the plain one.
 */

let lenis: Lenis | null = null;
let quietUntil = 0;

/** How far each column trails, side by side. */
const TRAIL = [0.35, 1, 0.55, 1.3];
const MOST = 34;
const COLUMNS = '.lane[data-is="home"], [data-is="open"][data-side="both"] > .col';

let moved: HTMLElement[] = [];
/** Columns back in line, and kept there while pages travel. A shifted column would carry them along. */
export function settle(ms = 0) {
  for (const el of moved) el.style.translate = "";
  moved = [];
  quietUntil = performance.now() + ms;
}

export function glide() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
  let gone = false;
  let end = () => {};
  import("lenis").then(({ default: Weighted }) => {
    if (!gone) end = start(Weighted);
  });
  return () => {
    gone = true;
    end();
  };
}

function start(Weighted: typeof Lenis) {
  const l = new Weighted({ lerp: 0.075, autoRaf: true, smoothKeyboard: true });
  lenis = l;
  let raf = 0;
  let trail = 0;
  const trails = matchMedia("(pointer: fine) and (min-width: 701px)");

  const frame = () => {
    raf = 0;
    if (performance.now() < quietUntil) trail = 0;
    else {
      const goal = l.isScrolling === "smooth" ? Math.max(-MOST, Math.min(MOST, l.velocity * 0.55)) : 0;
      trail += (goal - trail) * 0.12;
      if (Math.abs(trail) < 0.05 && !goal) return settle();
      moved = [...document.querySelectorAll<HTMLElement>(COLUMNS)];
      moved.forEach((el, i) => {
        el.style.translate = `0 ${(trail * TRAIL[i % TRAIL.length]).toFixed(2)}px`;
      });
    }
    if (trail || l.isScrolling === "smooth") raf = requestAnimationFrame(frame);
  };
  const off = l.on("scroll", () => {
    if (!raf && trails.matches && l.isScrolling === "smooth") raf = requestAnimationFrame(frame);
  });

  return () => {
    off();
    cancelAnimationFrame(raf);
    settle();
    l.destroy();
    lenis = null;
  };
}

/** Straight there. The page has just changed height, so Lenis measures it again first. */
export function jump(y: number) {
  if (!lenis) return scrollTo({ top: y, behavior: "instant" });
  lenis.resize();
  lenis.scrollTo(y, { immediate: true, force: true });
}

export function rise() {
  if (lenis) lenis.scrollTo(0, { duration: 1.6, easing: (t) => 1 - (1 - t) ** 4 });
  else scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}

/** A page at full size gets the wheel itself. Unless something in it can scroll, hand the wheel back. */
export function handOver(e: WheelEvent) {
  if (!lenis || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  for (let el = e.target as Element | null; el; el = el.parentElement) {
    if (el === el.ownerDocument.body || el === el.ownerDocument.documentElement) break;
    const room = e.deltaY > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop;
    if (room > 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
  }
  e.preventDefault();
  const { deltaX, deltaY, deltaMode } = e;
  window.dispatchEvent(new WheelEvent("wheel", { deltaX, deltaY, deltaMode, cancelable: true }));
}
