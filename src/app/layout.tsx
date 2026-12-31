import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import { me } from "@/me";
import "./globals.css";

// Newsreader for the large sentences, Inter for everything small. globals.css sets the cut of each.
const serif = Newsreader({ variable: "--serif", subsets: ["latin"], axes: ["opsz"] });
const sans = Inter({ variable: "--sans", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(me.site),
  title: me.title,
  description: me.about,
};
export const viewport: Viewport = { themeColor: "#dfe0e1" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
