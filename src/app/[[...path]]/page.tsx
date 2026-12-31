import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Wall } from "@/components/wall";
import { pieces } from "@/frames";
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
  return <Wall pieces={all} start={path} />;
}
