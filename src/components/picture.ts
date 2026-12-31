import type { Strip } from "@/frames";

export const PHONE = "(max-width: 700px)";
export const WIDE = "(min-width: 701px)";

/** Projects side by side on the wall. */
export const ROW = 3;

/** How large a page is shown: on the wall, in its project, or at full size. */
export type Stage = "wall" | "project" | "full";
export type Part = "landing" | "screen";
export type Kind = "phone" | "wide";

/** The width a page gets (globals.css), so the browser can take the smallest picture that is still sharp. */
const WIDTH = {
  phone: { wall: "33.34vw - 11px", landing: "60vw - 17px", screen: "40vw - 11px", full: "100vw - 24px" },
  wide: { wall: "33.34vw - 19px", landing: "60vw - 29px", screen: "40vw - 19px", full: "100vw - 40px" },
};
export const sizes = (kind: Kind, part: Part, stage: Stage, thin = false) =>
  `calc((${WIDTH[kind][stage === "project" ? part : stage]})${thin ? " * 0.45" : ""})`;

export const srcSet = ({ base, widths }: Strip, slice: number, type: "avif" | "webp") =>
  widths.map((w) => `${base}.${slice}.${w}.${type} ${w}w`).join(", ");
export const slices = ({ h, tile }: Strip) => Math.ceil(h / tile);
