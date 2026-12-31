import { flushSync } from "react-dom";
import { GROUND, type Theme } from "./first";

const watchers = new Set<() => void>();
export const watchTheme = (tell: () => void) => {
  watchers.add(tell);
  return () => void watchers.delete(tell);
};
export const theme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** Changes to the other one, in a single cross-fade where the browser can do that. */
export function swap() {
  const to: Theme = theme() === "dark" ? "light" : "dark";
  const apply = () =>
    flushSync(() => {
      document.documentElement.dataset.theme = to;
      const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (bar) bar.content = GROUND[to];
      for (const tell of watchers) tell();
    });
  try {
    localStorage.theme = to;
  } catch {}
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  // A cross-fade the browser skips still changes the colours.
  document.startViewTransition(apply).ready.catch(() => {});
}
