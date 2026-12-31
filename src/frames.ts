import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Theme } from "./components/first";
import { projects, type Project } from "./projects";

/** One page as pictures: slices of `tile` pixels, each in several widths. */
export type Strip = { base: string; w: number; h: number; bg: string; tile: number; widths: number[] };
/** A frozen page: as a computer sees it, and as a phone does. `src` is the page itself, for full size on a computer. */
export type Side = { src: string; wide: Strip; phone: Strip };
/** A site with one look has the same side twice. */
export type Frame = { id: string; label: string } & Record<Theme, Side>;
export type Piece = Omit<Project, "screens"> & { landing: Frame; screens: Frame[] };

type Size = { w: number; h: number; bg: string };
type Pictures = { v: string; h: number; tile: number; widths: number[] };

const FRAMES = join(process.cwd(), "public/frames");

/** Joins the project list with what the freezer and the slicer wrote down. Runs at build time. */
export function pieces(): Piece[] {
  return projects.map(({ screens, ...p }) => {
    // public/frames/<slug>-light and <slug>-dark, or just <slug> for a site with one look.
    const read = (dir: string) => {
      const json = (file: string) => JSON.parse(readFileSync(join(FRAMES, dir, file), "utf8"));
      const sizes: Record<string, Size> = json("frames.json");
      const pictures: Record<string, Pictures> = json("pictures.json");
      const strip = (name: string): Strip => {
        const { v, ...rest } = pictures[name];
        return { base: `/frames/${dir}/i/${name}.${v}`, w: sizes[name].w, bg: sizes[name].bg, ...rest };
      };
      return (id: string): Side => ({ src: `/frames/${dir}/${id}.html`, wide: strip(id), phone: strip(`${id}-m`) });
    };
    const only = existsSync(join(FRAMES, p.slug)) ? read(p.slug) : null;
    const light = only ?? read(`${p.slug}-light`);
    const dark = only ?? read(`${p.slug}-dark`);
    const frame = (id: string, label: string): Frame => ({ id, label, light: light(id), dark: dark(id) });
    return { ...p, landing: frame("landing", "Landing page"), screens: screens.map((s) => frame(s.id, s.label)) };
  });
}
