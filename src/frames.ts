import { readFileSync } from "node:fs";
import { join } from "node:path";
import { projects, type Project } from "./projects";

/** One page as pictures: slices of `tile` pixels, each in several widths. `tiny` is the whole page in a few pixels. */
export type Strip = { base: string; w: number; h: number; bg: string; tile: number; widths: number[]; tiny: string };
/** A frozen page: as a computer sees it, and as a phone does. `src` is the page itself, for full size on a computer. */
export type Frame = { id: string; label: string; src: string; wide: Strip; phone: Strip };
export type Piece = Omit<Project, "screens"> & { landing: Frame; screens: Frame[] };

type Size = { w: number; h: number; bg: string };
type Pictures = { v: string; h: number; tile: number; widths: number[]; tiny: string };

/** Joins the project list with what the freezer and the slicer wrote down. Runs at build time. */
export function pieces(): Piece[] {
  return projects.map(({ screens, ...p }) => {
    const read = (file: string) => JSON.parse(readFileSync(join(process.cwd(), "public/frames", p.slug, file), "utf8"));
    const sizes: Record<string, Size> = read("frames.json");
    const pictures: Record<string, Pictures> = read("pictures.json");
    const strip = (name: string): Strip => {
      const { v, ...rest } = pictures[name];
      return { base: `/frames/${p.slug}/i/${name}.${v}`, w: sizes[name].w, bg: sizes[name].bg, ...rest };
    };
    const frame = (id: string, label: string): Frame => ({
      id,
      label,
      src: `/frames/${p.slug}/${id}.html`,
      wide: strip(id),
      phone: strip(`${id}-m`),
    });
    return { ...p, landing: frame("landing", "Landing page"), screens: screens.map((s) => frame(s.id, s.label)) };
  });
}
