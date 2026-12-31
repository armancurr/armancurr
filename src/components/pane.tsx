"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import type { Frame, Strip } from "@/frames";
import type { Theme } from "./first";
import { handOver } from "./glide";
import { scarce, slow } from "./net";
import { PHONE, sizes, slices, srcSet, type Kind, type Part, type Stage } from "./picture";
import { theme, watchTheme } from "./theme";

const ORDER: Stage[] = ["wall", "project", "full"];

/** A computer: room, a mouse, and the memory for a real page. */
const DESK = "(min-width: 701px) and (pointer: fine)";
/** A move, and a little rest after it. */
const REST = 650;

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
  both = false,
  onKey,
  children,
}: {
  id: string;
  frame: Frame;
  part: Part;
  stage: Stage;
  /** At full size on a computer the page itself comes in over its picture, and answers to the pointer. */
  live: boolean;
  /** "no": only its colour. "near": when it comes close to the screen. "now": all of it, last in line. */
  load?: "no" | "near" | "now";
  /** The other theme's pictures are there as well, underneath: the visitor is about to change it, or just did. */
  both?: boolean;
  onKey: (e: KeyboardEvent) => void;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  // Until the browser says which it is there are both, and the stylesheet shows one. Pictures that are not shown never load.
  const phone = useSyncExternalStore<boolean | null>(watchPhone, () => matchMedia(PHONE).matches, () => null);
  const now = useSyncExternalStore<Theme | null>(watchTheme, theme, () => null);
  const single = frame.light === frame.dark;
  const themes: Theme[] = single ? ["light"] : now && !both ? [now] : ["light", "dark"];
  const side = frame[now ?? "light"];

  // A page that shrinks keeps its large pictures until it has arrived.
  const [kept, setKept] = useState(stage);
  if (ORDER.indexOf(stage) > ORDER.indexOf(kept)) setKept(stage);
  useEffect(() => {
    const t = setTimeout(() => setKept(stage), REST * 1.5);
    return () => clearTimeout(t);
  }, [stage]);

  // What has been asked for stays, so a page can leave the screen in one piece.
  const [asked, setAsked] = useState(load);
  if (load !== asked && load !== "no") setAsked(load);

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
          "--wide": `${side.wide.w} / ${side.wide.h}`,
          "--phone": `${side.phone.w} / ${side.phone.h}`,
          "--light": frame.light.wide.bg,
          "--dark": frame.dark.wide.bg,
        } as CSSProperties
      }
    >
      {themes.flatMap((t) =>
        (["wide", "phone"] as const).map((kind) => {
          const strip = frame[t][kind];
          return (
            (phone === null || phone === (kind === "phone")) && (
              <Slices
                key={strip.base}
                kind={kind}
                theme={single ? undefined : t}
                under={!!now && t !== now && !single}
                strip={strip}
                load={asked}
                sizes={sizes(kind, part, kept, thin)}
              />
            )
          );
        }),
      )}
      {real && !phone && (live || stage === "project") && <Page key={side.src} src={side.src} label={frame.label} strip={side.wide} live={live} onKey={onKey} />}
      {children}
    </div>
  );
}

/** The page as a stack of pictures. Each fades in once it is there (layout.tsx, globals.css). */
function Slices({
  kind,
  theme,
  under,
  strip,
  load,
  sizes,
}: {
  kind: Kind;
  theme?: Theme;
  under: boolean;
  strip: Strip;
  load: "no" | "near" | "now";
  sizes: string;
}) {
  const { base, h, tile, widths } = strip;
  return (
    <div className="slices" data-for={kind} data-theme={theme} data-under={under ? "" : undefined} aria-hidden="true">
      {load !== "no" &&
        Array.from({ length: slices(strip) }, (_, i) => (
          <picture key={i}>
            <source type="image/avif" srcSet={srcSet(strip, i, "avif")} sizes={sizes} />
            <img
              alt=""
              loading={load === "now" && !under ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={load === "now" ? "low" : "auto"}
              draggable={false}
              sizes={sizes}
              srcSet={srcSet(strip, i, "webp")}
              src={`${base}.${i}.${widths[0]}.webp`}
              // Half a pixel over the next one, so no line shows between two slices.
              style={{ top: `${((i * tile) / h) * 100}%`, height: `calc(${(Math.min(tile, h - i * tile) / h) * 100}% + 0.5px)` }}
              // It may be marked as loaded before React gets here.
              suppressHydrationWarning
            />
          </picture>
        ))}
    </div>
  );
}

/** The page itself: real HTML laid out at its own size and scaled, so it is sharp at any width. */
function Page({ src, label, strip, live, onKey }: { src: string; label: string; strip: Strip; live: boolean; onKey: (e: KeyboardEvent) => void }) {
  const page = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const { w, h } = strip;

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
      src={src}
      title={label}
      tabIndex={-1}
      aria-hidden="true"
      scrolling="no"
      data-ready={ready ? "" : undefined}
      style={{ width: w, height: h }}
      onLoad={() => setReady(true)}
    />
  );
}
