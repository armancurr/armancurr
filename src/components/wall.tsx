"use client";

import { IconArrowDownRight, IconArrowLeft, IconArrowUp, IconArrowUpRight, IconMoonFilled, IconSunFilled } from "@tabler/icons-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { Piece } from "@/frames";
import { Logo } from "@/logo";
import { me } from "@/me";
import { look, play, stop, type Look } from "./flip";
import { glide, jump, rise, settle } from "./glide";
import { scarce, slow } from "./net";
import { Pane } from "./pane";
import { swap } from "./theme";

/** What is open: nothing, a project, or one side of a project at full width. */
type At = { slug?: string; frame?: string };
const read = (path: string[]): At => ({ slug: path[0], frame: path[1] });
const href = ({ slug, frame }: At) => `/${[slug, frame].filter(Boolean).join("/")}`;

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** A point on a frame that should stay under the pointer while everything around it changes size. */
type Anchor = { id: string; at: number; y: number };

/** What is in the middle of the screen, to keep looking at it from further away. */
const middle = (): Anchor | "top" => {
  const y = innerHeight / 2;
  const panes = [...document.querySelectorAll<HTMLElement>("[data-live]")].map((el) => ({ el, box: el.getBoundingClientRect() }));
  const hit = panes.find(({ box }) => box.top <= y && box.bottom >= y);
  return hit && scrollY > 200 ? { id: hit.el.id, at: (y - hit.box.top) / hit.box.height, y } : "top";
};

/** The pictures of one theme that are on the screen now: the one that shows, or the other one underneath it. */
const inView = (under: boolean) =>
  [...document.querySelectorAll<HTMLElement>(`.slices${under ? "[data-under]" : ":not([data-under])"}`)]
    .filter((s) => s.checkVisibility?.({ visibilityProperty: true }) ?? true)
    .flatMap((s) => [...s.querySelectorAll("img")])
    .filter((img) => {
      const { top, bottom } = img.getBoundingClientRect();
      return top < innerHeight && bottom > 0;
    });

/** Text with its line breaks chosen by hand. Narrow screens ignore them and wrap as usual. */
const lines = (text: string) =>
  text.split("\n").map((line) => (
    <span key={line} className="line">
      {line}{" "}
    </span>
  ));

/** How large it is on a phone, so that its lines fill the width. */
const fit = (size: number) => ({ "--fit": size }) as CSSProperties;

export function Wall({ pieces, start }: { pieces: Piece[]; start: string[] }) {
  const [at, setAt] = useState<At>(() => read(start));
  // Each page rises once, as soon as its first picture is there.
  const [arriving, setArriving] = useState(true);
  const wall = useRef<HTMLDivElement>(null);
  const move = useRef<{ before: Look; hold: Anchor | "top"; way: number } | null>(null);
  // What is not on screen yet waits until everything on it is there: first the rest of the wall, and with a good
  // connection the app pages too.
  const [idle, setIdle] = useState<"no" | "wall" | "all">("no");
  const [roomy, setRoomy] = useState(false);
  // Both themes' pictures are there from the moment somebody reaches for the switch until the new ones have come in.
  const [both, setBoth] = useState(false);
  const spot = pieces.findIndex((p) => p.slug === at.slug);
  const open = pieces[spot];
  const next = open && pieces[(spot + 1) % pieces.length];

  useEffect(glide, []);
  // On a computer the app pages are ready before a project is opened. A phone gets them when it opens one.
  useEffect(() => setRoomy(matchMedia("(min-width: 701px)").matches), []);

  useEffect(() => {
    const t = setTimeout(() => setArriving(false), 6000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let t = 0;
    const wait = () => {
      t = window.setTimeout(() => setIdle(scarce() ? "no" : slow() ? "wall" : "all"), 1200);
    };
    if (document.readyState === "complete") wait();
    else addEventListener("load", wait, { once: true });
    return () => {
      removeEventListener("load", wait);
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!both) return;
    const t = setInterval(() => {
      if (!document.querySelector(".switch:hover") && inView(false).every((img) => img.complete)) setBoth(false);
    }, 1500);
    return () => clearInterval(t);
  }, [both]);

  /** Waits a moment for the other pictures, so the page and everything on it change together. */
  const flick = () => {
    setBoth(true);
    requestAnimationFrame(async () => {
      const ready = inView(true).map((img) => img.decode().catch(() => {}));
      await Promise.race([Promise.all(ready), new Promise((done) => setTimeout(done, 600))]);
      swap();
    });
  };

  const go = useCallback(
    (to: At, hold: Anchor | "top" = "top", push = true) => {
      const before = look();
      settle(700);
      const from = pieces.findIndex((p) => p.slug === at.slug);
      const way = pieces.findIndex((p) => p.slug === to.slug) - from;
      // What peeks up at the end of a project is the next one, so it grows into it.
      const peek = before.get("next-peek");
      if (peek && way && peek.y < innerHeight && pieces[(from + 1) % pieces.length].slug === to.slug) before.set(`${to.slug}-landing`, peek);
      move.current = { before, hold, way: peek && from === pieces.length - 1 && way < -1 ? 1 : Math.sign(way) || 1 };
      setArriving(false);
      setAt(to);
      if (push) history.pushState(null, "", href(to));
    },
    [at.slug, pieces],
  );

  useEffect(() => {
    history.scrollRestoration = "manual";
    const back = () => {
      const to = read(location.pathname.split("/").filter(Boolean));
      go(to, at.frame && to.slug === at.slug && !to.frame ? middle() : "top", false);
    };
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, [at, go]);

  // Shorter columns travel slower, so all of them end together.
  useIsoLayout(() => {
    const el = wall.current;
    if (!el) return;
    const measure = () => {
      for (const row of el.querySelectorAll<HTMLElement>(".lanes, .project")) {
        const cols = [...row.querySelectorAll<HTMLElement>(":scope > [data-col]")];
        const tall = cols.map((c) => (c.firstElementChild as HTMLElement).offsetHeight);
        const most = Math.max(...tall);
        cols.forEach((c, i) => {
          c.style.setProperty("--slack", `${most - tall[i]}px`);
          c.style.setProperty("--tall", `${tall[i]}px`);
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    for (const c of el.querySelectorAll("[data-col] > :first-child")) ro.observe(c);
    return () => ro.disconnect();
  }, [at]);

  // The new layout is in place. Go to the right spot in it, then let every page travel there from where it was.
  useIsoLayout(() => {
    const el = wall.current;
    const m = move.current;
    move.current = null;
    if (!m || !el) return;
    stop();
    // The columns' own travel is worked out here, because the browser only updates it with the next frame.
    el.dataset.still = "";
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const travels = !calm && CSS.supports("animation-timeline", "view()");
    const lanes = el.firstElementChild as HTMLElement;
    const top = lanes.getBoundingClientRect().top + scrollY;
    const range = lanes.offsetHeight - innerHeight;
    /** How far a page's column travels while the wall goes by. */
    const slack = (x: Element) => {
      const col = travels && range > 0 ? x.closest<HTMLElement>('.lane[data-is="home"], [data-is="open"][data-side="both"] > .col') : null;
      return col ? Number.parseFloat(col.style.getPropertyValue("--slack")) || 0 : 0;
    };
    const shift = (x: Element) => slack(x) * Math.min(1, Math.max(0, (scrollY - top) / range));
    const held = m.hold === "top" ? null : document.getElementById(m.hold.id);
    if (m.hold === "top" || !held) jump(0);
    else {
      const box = held.getBoundingClientRect();
      const goal = box.top + scrollY + box.height * m.hold.at - m.hold.y;
      const s = slack(held) / range || 0;
      const inside = (goal - s * top) / (1 - s);
      jump(inside < top ? goal : inside > top + range ? goal + s * range : inside);
    }
    if (!calm) play(m.before, shift, m.way);
    delete el.dataset.still;
  }, [at]);

  const up = useCallback(() => {
    if (at.frame) go({ slug: at.slug }, middle());
    else if (at.slug) go({});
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

  const leave = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    up();
  };

  const home = (e: MouseEvent<HTMLAnchorElement>) => {
    if (open) return press({})(e);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    rise();
  };

  const lanes = pieces.filter((p) => !p.under).map((top) => [top, ...pieces.filter((p) => p.under === top.slug)]);
  const side = at.frame ? (at.frame === "landing" ? "landing" : "screens") : "both";

  const social = me.links.map(({ label, href, Icon }) => (
    <a key={label} className="flat" href={href} target="_blank" rel="noopener" aria-label={label} title={label}>
      <Icon size={20} aria-hidden="true" />
    </a>
  ));

  const toggle = (
    <button
      type="button"
      className="flat switch"
      onPointerEnter={() => setBoth(true)}
      onFocus={() => setBoth(true)}
      onClick={flick}
      aria-label="Dark or light"
      title="dark or light"
    >
      <IconMoonFilled size={20} aria-hidden="true" data-for="light" />
      <IconSunFilled size={20} aria-hidden="true" data-for="dark" />
    </button>
  );

  return (
    <main data-open={open ? "" : undefined} data-arriving={arriving ? "" : undefined}>
      <header className="bar">
        <a className="logo" href="/" onClick={home} aria-label="All projects">
          <Logo />
        </a>
        {open ? (
          <div key={open.slug} className="row">
            {open.url && (
              <a className="pill" href={open.url} target="_blank" rel="noopener">
                {open.url.replace(/^https:\/\/(www\.)?/, "")}
                <IconArrowUpRight size={16} stroke={2} aria-hidden="true" />
              </a>
            )}
            {toggle}
          </div>
        ) : (
          <nav className="row" aria-label="Links">
            {social}
            {toggle}
          </nav>
        )}
      </header>

      <div className="say" key={open?.slug ?? "home"}>
        <h1 style={fit(open ? open.fit : me.fit.about)}>{lines(open ? open.line : me.about)}</h1>
        {open && (
          <a className="back" href={href(at.frame ? { slug: at.slug } : {})} onClick={leave} aria-label={at.frame ? `Back to ${open.name}` : "All projects"}>
            <IconArrowLeft size={20} stroke={2} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="wall" ref={wall}>
        <div className="lanes">
          {lanes.map((lane, i) => (
            <div
              key={lane[0].slug}
              className="lane"
              data-col
              data-is={open ? (lane.includes(open) ? "open" : "shut") : "home"}
              style={{ "--i": i } as CSSProperties}
            >
              <div className="pile">
                {lane.map((p) => {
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
                    >
                      <div className="col" data-col data-part="landing" inert={is && side === "screens"}>
                        <div className="stack">
                          <h2 className="tag" id={`${p.slug}-tag`} data-flip>
                            <span>{p.name}</span>
                            <small>{p.short}</small>
                          </h2>
                          <Pane
                            id={landing}
                            frame={p.landing}
                            part="landing"
                            stage={big ? "full" : is ? "project" : "wall"}
                            live={big}
                            load={is ? "near" : idle !== "no" ? "now" : open ? "no" : "near"}
                            both={both}
                            onKey={key}
                          >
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
                              <Pane
                                key={s.id}
                                id={id}
                                frame={s}
                                part="screen"
                                stage={large ? "full" : "project"}
                                live={large}
                                load={is ? "near" : idle === "all" && roomy ? "now" : "no"}
                                both={both}
                                onKey={key}
                              >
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
            </div>
          ))}
        </div>
      </div>

      {next ? (
        <a key={next.slug} className="next" href={href({ slug: next.slug })} onClick={press({ slug: next.slug })}>
          <span className="big">
            next, {next.name}
            <IconArrowDownRight aria-hidden="true" />
          </span>
          <span className="peek" style={{ "--light": next.landing.light.wide.bg, "--dark": next.landing.dark.wide.bg } as CSSProperties}>
            <Pane id="next-peek" frame={next.landing} part="landing" stage="full" live={false} both={both} onKey={key} />
          </span>
        </a>
      ) : (
        <footer className="end">
          <p className="big" style={fit(me.fit.ending)}>
            {lines(me.ending)}
          </p>
          <div className="row">
            {social}
            <button type="button" className="flat" onClick={rise} aria-label="Back to the top">
              <IconArrowUp size={20} stroke={2} aria-hidden="true" />
            </button>
          </div>
        </footer>
      )}
    </main>
  );
}
