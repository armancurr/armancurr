"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import type { Frame, Strip } from "@/frames";
import { handOver } from "./glide";
import { scarce, slow } from "./net";

const PHONE = "(max-width: 700px)";
/** A computer: room, a mouse, and the memory for a real page. */
const DESK = "(min-width: 701px) and (pointer: fine)";
/** A move, and a little rest after it. */
const REST = 650;

/** How large a page is shown: on the wall, in its project, or at full size. */
export type Stage = "wall" | "project" | "full";
const ORDER: Stage[] = ["wall", "project", "full"];

/** The width a page gets (globals.css), so the browser can take the smallest picture that is still sharp. */
const WIDTH = {
  phone: { wall: "25vw - 9px", landing: "60vw - 17px", screen: "40vw - 11px", full: "100vw - 24px" },
  wide: { wall: "25vw - 16px", landing: "60vw - 29px", screen: "40vw - 19px", full: "100vw - 40px" },
};
type Part = "landing" | "screen";
const sizes = (kind: "phone" | "wide", part: Part, stage: Stage, thin: boolean) =>
  `calc((${WIDTH[kind][stage === "project" ? part : stage]})${thin ? " * 0.45" : ""})`;

const watch = (query: string) => (tell: () => void) => {
  const m = matchMedia(query);
  m.addEventListener("change", tell);
  return () => m.removeEventListener("change", tell);
};
const watchPhone = watch(PHONE);

/**
 * One page, as pictures. A page used to be a live document at every size; phones run out of memory for four of those
 * and leave them blank. The browser loads the slices near the screen, in the width it needs, and drops them again.
 */
export function Pane({
  id,
  frame,
  part,
  stage,
  live,
  load = "near",
  onKey,
  children,
}: {
  id: string;
  frame: Frame;
  part: Part;
  stage: Stage;
  /** At full size on a computer the page itself comes in over its picture, and answers to the pointer. */
  live: boolean;
  /** "no": only the few pixels it starts with. "near": when it comes close to the screen. "now": all of it, last in line. */
  load?: "no" | "near" | "now";
  onKey: (e: KeyboardEvent) => void;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  // Until the browser says which it is there are both, and the stylesheet shows one. Pictures that are not shown never load.
  const phone = useSyncExternalStore<boolean | null>(watchPhone, () => matchMedia(PHONE).matches, () => null);

  // A page that shrinks keeps its large pictures until it has arrived.
  const [kept, setKept] = useState(stage);
  if (ORDER.indexOf(stage) > ORDER.indexOf(kept)) setKept(stage);
  useEffect(() => {
    const t = setTimeout(() => setKept(stage), REST * 1.5);
    return () => clearTimeout(t);
  }, [stage]);

  // A page grows with the picture it already has, until a sharper one is in. Without the data for that, it stays with it.
  const first = useRef(stage);
  const [thin, setThin] = useState(false);
  if (!thin && stage !== first.current && scarce()) setThin(true);

  const [real, setReal] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      const el = box.current;
      // Also for a landing page that is shown larger than its largest picture.
      const large = stage === "project" && part === "landing" && !!el && el.clientWidth * devicePixelRatio > 2200;
      setReal((live || large) && matchMedia(DESK).matches && !slow());
    }, REST);
    return () => clearTimeout(t);
  }, [live, stage, part]);

  return (
    <div
      ref={box}
      id={id}
      className="pane"
      data-flip
      data-live={live ? "" : undefined}
      style={
        {
          "--wide": `${frame.wide.w} / ${frame.wide.h}`,
          "--phone": `${frame.phone.w} / ${frame.phone.h}`,
          "--bg": frame.wide.bg,
        } as CSSProperties
      }
    >
      {phone !== true && <Slices kind="wide" strip={frame.wide} load={load} sizes={sizes("wide", part, kept, thin)} />}
      {phone !== false && <Slices kind="phone" strip={frame.phone} load={load} sizes={sizes("phone", part, kept, thin)} />}
      {real && !phone && (live || stage === "project") && <Page frame={frame} live={live} onKey={onKey} />}
      {children}
    </div>
  );
}

function Slices({ kind, strip, load, sizes }: { kind: "wide" | "phone"; strip: Strip; load: "no" | "near" | "now"; sizes: string }) {
  const { base, h, tile, widths, tiny } = strip;
  const set = (i: number, type: string) => widths.map((w) => `${base}.${i}.${w}.${type} ${w}w`).join(", ");
  return (
    <div className="slices" data-for={kind} style={{ backgroundImage: `url(data:image/webp;base64,${tiny})` }} aria-hidden="true">
      {load !== "no" &&
        Array.from({ length: Math.ceil(h / tile) }, (_, i) => (
          <picture key={i}>
            <source type="image/avif" srcSet={set(i, "avif")} sizes={sizes} />
            <img
              alt=""
              loading={load === "now" ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={load === "now" ? "low" : "auto"}
              draggable={false}
              sizes={sizes}
              srcSet={set(i, "webp")}
              src={`${base}.${i}.${widths[0]}.webp`}
              // Half a pixel over the next one, so no line shows between two slices.
              style={{ top: `${((i * tile) / h) * 100}%`, height: `calc(${(Math.min(tile, h - i * tile) / h) * 100}% + 0.5px)` }}
            />
          </picture>
        ))}
    </div>
  );
}

/** The page itself: real HTML laid out at its own size and scaled, so it is sharp at any width. */
function Page({ frame, live, onKey }: { frame: Frame; live: boolean; onKey: (e: KeyboardEvent) => void }) {
  const page = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const { w, h } = frame.wide;

  useEffect(() => {
    const el = page.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => el.style.setProperty("--s", String(box.clientWidth / w));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [w]);

  // Escape, the arrows and the wheel still work inside the page.
  useEffect(() => {
    const inside = ready ? page.current?.contentWindow : null;
    if (!live || !inside) return;
    inside.addEventListener("keydown", onKey);
    inside.addEventListener("wheel", handOver, { passive: false });
    return () => {
      inside.removeEventListener("keydown", onKey);
      inside.removeEventListener("wheel", handOver);
    };
  }, [live, ready, onKey]);

  return (
    <iframe
      ref={page}
      src={frame.src}
      title={frame.label}
      tabIndex={-1}
      aria-hidden="true"
      scrolling="no"
      data-ready={ready ? "" : undefined}
      style={{ width: w, height: h }}
      onLoad={() => setReady(true)}
    />
  );
}
