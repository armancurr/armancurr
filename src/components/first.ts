/** Small scripts in the first lines of the page: they run before anything is painted, and before the rest of the site is there. */

export type Theme = "light" | "dark";
export const GROUND: Record<Theme, string> = { light: "#ffffff", dark: "#000000" };

/** The site never opens in the wrong colours: what was picked last time, or else what the visitor's device is set to. */
const COLOURS = `var r=document.documentElement,t;try{t=localStorage.theme}catch(e){}if(t!="light"&&t!="dark")t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";r.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t=="dark"?"${GROUND.dark}":"${GROUND.light}";`;

/** Marks every picture that has arrived. */
const ARRIVED = `r.dataset.js="";document.addEventListener("load",function(e){if(e.target.tagName=="IMG")e.target.dataset.in=""},true);`;

export const FIRST = `(function(){${COLOURS}${ARRIVED}})()`;

/** A picture on the first screen. No theme: it is the same in both. */
export type Early = { theme?: Theme; media: string; set: string; sizes: string; high: boolean };

/** Asks for those pictures ahead of styles and layout, only in the colours and the size this visitor sees. */
export const early = (all: Early[]) =>
  `${JSON.stringify(all)}.forEach(function(p){if(p.theme&&p.theme!=document.documentElement.dataset.theme||!matchMedia(p.media).matches)return;var l=document.createElement("link");l.rel="preload";l.as="image";l.type="image/avif";l.setAttribute("imagesizes",p.sizes);l.setAttribute("imagesrcset",p.set);l.fetchPriority=p.high?"high":"auto";document.head.append(l)})`;
