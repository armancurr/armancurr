import { spring } from "motion";
import { animate } from "motion/mini";

/**
 * Moves pages between two layouts. The layout itself changes once, in a single frame. Each page is then put back
 * where it was with a transform and let go, so the graphics card does all of the moving and nothing is laid out again.
 */

type Seen = { x: number; y: number; w: number; h: number; opacity: number };
export type Look = Map<string, Seen>;

const MOVE = { type: spring, visualDuration: 0.42, bounce: 0 } as const;
const OUT = { duration: 0.22, ease: [0.3, 0, 0.8, 0.6] as [number, number, number, number] };
const IN = { type: spring, visualDuration: 0.42, bounce: 0, delay: 0.06 } as const;
/** How far a page slides while it fades. */
const SLIDE = 72;

const all = () => [...document.querySelectorAll<HTMLElement>("[data-flip]")];
const shown = (el: HTMLElement) => getComputedStyle(el).visibility !== "hidden";
const onScreen = (s: Seen) => s.y < innerHeight && s.y + s.h > 0 && s.w > 0;
const place = (el: HTMLElement): Seen => {
  const { x, y, width, height } = el.getBoundingClientRect();
  return { x, y, w: width, h: height, opacity: Number(getComputedStyle(el).opacity) };
};

/** Where every page is right now, also halfway through a move. */
export const look = (): Look => new Map(all().filter(shown).map((el) => [el.id, place(el)]));

let running: { stop: () => void }[] = [];
export function stop() {
  for (const r of running) r.stop();
  running = [];
}

function run(el: HTMLElement, to: Parameters<typeof animate>[1], how: Parameters<typeof animate>[2], style: Partial<CSSStyleDeclaration>) {
  const raise = [el, el.closest<HTMLElement>(".col"), el.closest<HTMLElement>(".project"), el.closest<HTMLElement>(".lane")].filter((x) => x !== null);
  Object.assign(el.style, style);
  // A column that travels with the scroll would carry a fixed page along.
  if (style.position) for (const r of raise.slice(1)) r.style.animation = "none";
  if (style.zIndex) for (const r of raise) r.style.zIndex = style.zIndex;
  const motion = animate(el, to, how);
  let done = false;
  const end = () => {
    if (done) return;
    done = true;
    motion.cancel();
    for (const k of ["transform", "opacity", ...Object.keys(style)]) el.style[k as "transform"] = "";
    for (const r of raise) r.style.zIndex = r.style.animation = "";
  };
  running.push({ stop: end });
  motion.finished.then(end, () => {});
}

/**
 * `before` is where things were. `shift` is how far down a page will be once its column has caught up with the scroll.
 * `way` says which side the new project comes from when nothing stays on screen.
 */
export function play(before: Look, shift: (el: HTMLElement) => number, way: number) {
  // The peek at the end only ever turns into something else.
  const items = all().filter((el) => el.id !== "next-peek").map((el) => {
    const now = shown(el) ? place(el) : undefined;
    if (now) now.y += shift(el);
    return { el, was: before.get(el.id), now };
  });
  const stays = items.find(({ was, now }) => was && now && (onScreen(was) || onScreen(now)));
  const side = (s: Seen, middle: Seen | undefined, none: number) =>
    SLIDE * (middle ? Math.sign(s.x + s.w / 2 - middle.x - middle.w / 2) || 1 : none);

  for (const { el, was, now } of items) {
    if (was && now) {
      if (!onScreen(was) && !onScreen(now)) continue;
      const k = now.w ? was.w / now.w : 1;
      const dx = was.x - now.x;
      const dy = was.y - now.y;
      if (Math.abs(dx) + Math.abs(dy) < 0.5 && Math.abs(k - 1) < 0.001) continue;
      run(el, { transform: [`translate(${dx}px, ${dy}px) scale(${k})`, "translate(0px, 0px) scale(1)"] }, MOVE, { transformOrigin: "0 0", zIndex: "2" });
    } else if (now && onScreen(now)) {
      const x = side(now, stays?.now, way);
      run(el, { transform: [`translate(${x}px, 0px)`, "translate(0px, 0px)"], opacity: [0, 1] }, IN, {});
    } else if (was && onScreen(was)) {
      // It has no place any more, so it leaves from where it was.
      const x = side(was, stays?.was, -way);
      run(el, { transform: ["translate(0px, 0px)", `translate(${x}px, 0px)`], opacity: [was.opacity, 0] }, OUT, {
        position: "fixed",
        visibility: "visible",
        left: `${was.x}px`,
        top: `${was.y}px`,
        width: `${was.w}px`,
        height: `${was.h}px`,
      });
    }
  }
}
