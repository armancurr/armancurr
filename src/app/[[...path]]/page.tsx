import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PHONE, sizes, srcSet, WIDE, type Part, type Stage } from "@/components/picture";
import { Wall } from "@/components/wall";
import { pieces, type Frame } from "@/frames";
import { me } from "@/me";

type Props = { params: Promise<{ path?: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => [
  { path: [] },
  ...pieces().flatMap((p) => [{ path: [p.slug] }, ...[p.landing, ...p.screens].map((s) => ({ path: [p.slug, s.id] }))]),
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).path?.[0];
  const p = pieces().find((x) => x.slug === slug);
  return p ? { title: `${p.name}, ${me.title}`.toLowerCase(), description: p.line.replaceAll("\n", " ").toLowerCase() } : {};
}

export default async function Page({ params }: Props) {
  const { path = [] } = await params;
  const all = pieces();
  if (path[0] && !all.some((p) => p.slug === path[0])) notFound();

  // What is on the first screen, asked for in the first lines of the page instead of after styles and layout.
  const open = all.find((p) => p.slug === path[0]);
  const app = open?.screens.find((s) => s.id === path[1]);
  const first: { frame: Frame; part: Part; stage: Stage; slice: number }[] = !open
    ? [0, 1].flatMap((slice) => all.map((p) => ({ frame: p.landing, part: "landing" as const, stage: "wall" as const, slice })))
    : app
      ? [{ frame: app, part: "screen", stage: "full", slice: 0 }]
      : path[1]
        ? [{ frame: open.landing, part: "landing", stage: "full", slice: 0 }]
        : [
            { frame: open.landing, part: "landing", stage: "project", slice: 0 },
            { frame: open.screens[0], part: "screen", stage: "project", slice: 0 },
          ];

  return (
    <>
      {first.flatMap(({ frame, part, stage, slice }) =>
        (["wide", "phone"] as const).map((kind) => (
          <link
            key={`${frame[kind].base}.${slice}`}
            rel="preload"
            as="image"
            type="image/avif"
            media={kind === "phone" ? PHONE : WIDE}
            imageSrcSet={srcSet(frame[kind], slice, "avif")}
            imageSizes={sizes(kind, part, stage)}
            // On a phone the second slice is on the first screen too.
            fetchPriority={slice && kind === "wide" ? "auto" : "high"}
          />
        )),
      )}
      <Wall pieces={all} start={path} />
    </>
  );
}
