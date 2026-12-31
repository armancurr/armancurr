"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Frame } from "@/frames";
import { handOver } from "./glide";

const PHONE = "(max-width: 700px)";
/** How much of a page a preview shows, in the page's own pixels. Pages that fill the window are captured at this height. */
const SCREEN = { wide: 1140, phone: 844 };

/**
 * One frozen page, scaled to whatever width it is given. The page inside is real HTML laid out at its own size,
 * so the browser draws it again at every scale and it never blurs.
 */
export function Pane({
  id,
  frame,
  live,
  crop = false,
  show = true,
  eager = false,
  onKey,
  children,
}: {
  id: string;
  frame: Frame;
  /** At full size the page answers to the pointer. */
  live: boolean;
  /** Only the top, so every preview is the same size. */
  crop?: boolean;
  show?: boolean;
  eager?: boolean;
  onKey: (e: KeyboardEvent) => void;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLIFrameElement>(null);
  const [phone, setPhone] = useState<boolean | null>(null);
  const [seen, setSeen] = useState(false);
  const near = seen || eager;

  // Once loaded, a page stays, so it can leave the screen in one piece and be there at once next time.
  useEffect(() => {
    if (eager) setSeen(true);
  }, [eager]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const m = matchMedia(PHONE);
    const set = () => setPhone(m.matches);
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || near || !show) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: "150% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near, show]);

  const full = phone ? frame.phone : frame.wide;
  const size = crop ? { w: full.w, h: phone ? SCREEN.phone : SCREEN.wide } : full;
  const src = phone === null || !near ? undefined : phone ? frame.phoneSrc : frame.src;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--s", String(el.clientWidth / size.w));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size.w]);

  // Shown once its text, layout and styles are in. Waiting for "load" would wait for the last picture too.
  useEffect(() => {
    if (!src) return;
    setReady(false);
    let raf = 0;
    const look = () => {
      const doc = page.current?.contentDocument;
      const here = doc && doc.location.pathname === src && doc.readyState !== "loading";
      const styled = here && [...doc.querySelectorAll<HTMLLinkElement>("link[rel=stylesheet]")].every((l) => l.sheet);
      if (styled) setReady(true);
      else raf = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(raf);
  }, [src]);

  // Escape, the arrows and the wheel still work inside the page.
  useEffect(() => {
    const w = ready ? page.current?.contentWindow : null;
    if (!live || !w) return;
    w.addEventListener("keydown", onKey);
    w.addEventListener("wheel", handOver, { passive: false });
    return () => {
      w.removeEventListener("keydown", onKey);
      w.removeEventListener("wheel", handOver);
    };
  }, [live, ready, onKey]);

  return (
    <div
      ref={box}
      id={id}
      className="pane"
      data-flip
      data-ready={ready ? "" : undefined}
      data-live={live ? "" : undefined}
      style={
        {
          "--wide": `${frame.wide.w} / ${crop ? SCREEN.wide : frame.wide.h}`,
          "--phone": `${frame.phone.w} / ${crop ? SCREEN.phone : frame.phone.h}`,
          "--bg": frame.wide.bg,
        } as CSSProperties
      }
    >
      {src && (
        <iframe
          ref={page}
          key={src}
          src={src}
          title={frame.label}
          tabIndex={-1}
          aria-hidden="true"
          scrolling="no"
          style={{ width: size.w, height: size.h }}
          onLoad={() => setReady(true)}
        />
      )}
      {children}
    </div>
  );
}
