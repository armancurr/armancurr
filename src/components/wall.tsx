"use client";

import { IconArrowRight, IconArrowUp, IconArrowUpRight, IconX } from "@tabler/icons-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { Piece } from "@/frames";
import { me } from "@/me";
import { Pane } from "./pane";

/** What is open: nothing, a project, or one side of a project at full width. */
type At = { slug?: string; frame?: string };
const read = (path: string[]): At => ({ slug: path[0], frame: path[1] });
const href = ({ slug, frame }: At) => `/${[slug, frame].filter(Boolean).join("/")}`;

const MOVE_MS = 700;
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** A point on a frame that should stay under the pointer while everything around it changes size. */
type Anchor = { id: string; at: number; y: number };

export function Wall({ pieces, start }: { pieces: Piece[]; start: string[] }) {
  const [at, setAt] = useState<At>(() => read(start));
  const [moving, setMoving] = useState(false);
  // The strips unroll once, and only for somebody who arrives on the home page.
  const [arriving, setArriving] = useState(!start.length);
  const wall = useRef<HTMLDivElement>(null);
  const anchor = useRef<Anchor | "top" | null>(null);
  const spot = pieces.findIndex((p) => p.slug === at.slug);
  const open = pieces[spot];
  const next = open && pieces[(spot + 1) % pieces.length];

  useEffect(() => {
    const t = setTimeout(() => setArriving(false), 2200);
    return () => clearTimeout(t);
  }, []);

  const go = useCallback((to: At, hold: Anchor | "top" = "top", push = true) => {
    setArriving(false);
    anchor.current = hold;
    setMoving(true);
    setAt(to);
    if (push) history.pushState(null, "", href(to));
  }, []);

  useEffect(() => {
    const back = () => go(read(location.pathname.split("/").filter(Boolean)), "top", false);
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, [go]);

  // While the columns change width, hold the pressed point still, or glide to the top.
  useIsoLayout(() => {
    const goal = anchor.current;
    anchor.current = null;
    if (!goal) return;
    const from = scrollY;
    const t0 = performance.now();
    const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : MOVE_MS;
    let raf = 0;
    const step = () => {
      const k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1;
      if (goal === "top") scrollTo({ top: from * (1 - k) ** 3, behavior: "instant" });
      else {
        const box = document.getElementById(goal.id)?.getBoundingClientRect();
        if (box) scrollBy({ top: box.top + box.height * goal.at - goal.y, behavior: "instant" });
      }
      if (k < 1) raf = requestAnimationFrame(step);
      else setMoving(false);
    };
    step();
    return () => cancelAnimationFrame(raf);
  }, [at]);

  // Shorter columns travel slower, so all of them end together.
  useIsoLayout(() => {
    const el = wall.current;
    if (!el) return;
    const measure = () => {
      for (const row of [el, ...el.querySelectorAll<HTMLElement>(".project")]) {
        const cols = [...row.querySelectorAll<HTMLElement>(":scope > [data-col]")];
        const tall = cols.map((c) => (c.firstElementChild as HTMLElement).offsetHeight);
        const most = Math.max(...tall);
        cols.forEach((c, i) => c.style.setProperty("--slack", `${most - tall[i]}px`));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    for (const c of el.querySelectorAll("[data-col] > :first-child")) ro.observe(c);
    return () => ro.disconnect();
  }, [at]);

  const up = useCallback(() => {
    if (at.frame) {
      // Keep looking at the same spot, just from further away.
      const y = innerHeight / 2;
      const panes = [...document.querySelectorAll<HTMLElement>("[data-live]")].map((el) => ({ el, box: el.getBoundingClientRect() }));
      const hit = panes.find(({ box }) => box.top <= y && box.bottom >= y);
      go({ slug: at.slug }, hit && scrollY > 200 ? { id: hit.el.id, at: (y - hit.box.top) / hit.box.height, y } : "top");
    } else if (at.slug) go({});
  }, [at, go]);

  const key = useCallback(
    (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") return up();
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (step && spot >= 0) go({ slug: pieces[(spot + step + pieces.length) % pieces.length].slug });
    },
    [go, pieces, spot, up],
  );
  useEffect(() => {
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [key]);

  /** Links stay links: a new tab still works. */
  const press = (to: At, id?: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const box = id ? document.getElementById(id)?.getBoundingClientRect() : null;
    // From the keyboard there is no point to hold, so hold the top edge.
    const y = e.clientY || (box ? Math.max(box.top, 80) : 0);
    go(to, box ? { id: id!, at: (y - box.top) / box.height, y } : "top");
  };

  const side = at.frame ? (at.frame === "landing" ? "landing" : "screens") : "both";

  const social = me.links.map(({ label, href, Icon }) => (
    <a key={label} className="flat" href={href} target="_blank" rel="noopener" aria-label={label} title={label}>
      <Icon size={20} aria-hidden="true" />
    </a>
  ));

  return (
    <main data-open={open ? "" : undefined} data-moving={moving ? "" : undefined} data-arriving={arriving ? "" : undefined}>
      <header className="bar">
        {open ? (
          <>
            <nav className="switch" aria-label="Projects" style={{ "--n": pieces.length, "--at": spot } as CSSProperties}>
              {pieces.map((p) => (
                <a key={p.slug} href={href({ slug: p.slug })} aria-current={p === open ? "page" : undefined} onClick={press({ slug: p.slug })}>
                  {p.name}
                </a>
              ))}
            </nav>
            <button type="button" className="pill icon" onClick={up} aria-label={at.frame ? "Back to the project" : "Close"}>
              <IconX size={18} stroke={2} aria-hidden="true" />
            </button>
          </>
        ) : (
          <nav className="row" aria-label="Links">
            {social}
          </nav>
        )}
      </header>

      <div className="say" key={open?.slug ?? "home"}>
        <h1>{open ? open.line : me.about}</h1>
        {open && (
          <a className="pill" href={open.url} target="_blank" rel="noopener">
            {open.url.replace(/^https:\/\/(www\.)?/, "")}
            <IconArrowUpRight size={16} stroke={2} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="wall" ref={wall}>
        {pieces.map((p, i) => {
          const is = p === open;
          const landing = `${p.slug}-landing`;
          const big = is && side === "landing";
          const to = is ? { slug: p.slug, frame: "landing" } : { slug: p.slug };
          return (
            <section
              key={p.slug}
              className="project"
              data-col
              data-is={open ? (is ? "open" : "shut") : "home"}
              data-side={side}
              inert={!!open && !is}
              style={{ "--i": i } as CSSProperties}
            >
              <div className="col" data-col data-part="landing" inert={is && side === "screens"}>
                <div className="stack">
                  <h2 className="tag">
                    <span>{p.name}</span>
                    <small>{p.short}</small>
                  </h2>
                  <Pane id={landing} frame={p.landing} live={big} onKey={key} eager>
                    {!big && (
                      <a
                        className="hit"
                        href={href(to)}
                        onClick={press(to, is ? landing : undefined)}
                        aria-label={is ? `${p.name}, landing page at full size` : `Open ${p.name}: ${p.short}`}
                      />
                    )}
                  </Pane>
                </div>
              </div>
              <div className="col" data-col data-part="screens" inert={!is || side === "landing"}>
                <div className="stack">
                  {p.screens.map((s) => {
                    const id = `${p.slug}-${s.id}`;
                    const large = is && side === "screens";
                    const at = { slug: p.slug, frame: s.id };
                    return (
                      <Pane key={s.id} id={id} frame={s} live={large} onKey={key} show={is} crop>
                        {!large && <a className="hit" href={href(at)} onClick={press(at, id)} aria-label={`${p.name}, ${s.label}, larger`} />}
                      </Pane>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {next ? (
        <a key={next.slug} className="next" href={href({ slug: next.slug })} onClick={press({ slug: next.slug })}>
          <span className="big">
            next, {next.name}
            <IconArrowRight aria-hidden="true" />
          </span>
          <span className="peek">
            <Pane id="next-peek" frame={next.landing} live={false} onKey={key} />
          </span>
        </a>
      ) : (
        <footer className="end">
          <p className="big">{me.ending}</p>
          <div className="row">
            {social}
            <button type="button" className="flat" onClick={() => scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to the top">
              <IconArrowUp size={20} stroke={2} aria-hidden="true" />
            </button>
          </div>
        </footer>
      )}
    </main>
  );
}
