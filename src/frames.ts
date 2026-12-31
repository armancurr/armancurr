import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { projects, type Project } from "./projects";

export type Size = { w: number; h: number; bg: string };
/** A frozen page: as a computer sees it, and as a phone does. */
export type Frame = { id: string; label: string; src: string; wide: Size; phone: Size; phoneSrc: string };
export type Piece = Omit<Project, "screens"> & { landing: Frame; screens: Frame[] };

/** Joins the project list with the sizes the freezer wrote down. Runs at build time. */
export function pieces(): Piece[] {
  return projects.flatMap(({ screens, ...p }) => {
    const file = join(process.cwd(), "public/frames", p.slug, "frames.json");
    if (!existsSync(file)) return [];
    const sizes = JSON.parse(readFileSync(file, "utf8")) as Record<string, Size>;
    const frame = (id: string, label: string): Frame[] => {
      const wide = sizes[id];
      if (!wide) return [];
      const phone = sizes[`${id}-m`];
      const src = `/frames/${p.slug}/${id}.html`;
      return [{ id, label, src, wide, phone: phone ?? wide, phoneSrc: phone ? `/frames/${p.slug}/${id}-m.html` : src }];
    };
    const [landing] = frame("landing", "Landing page");
    return landing ? [{ ...p, landing, screens: screens.flatMap((s) => frame(s.id, s.label)) }] : [];
  });
}
