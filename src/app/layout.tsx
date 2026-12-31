import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Devanagari } from "next/font/google";
import type { ReactNode } from "react";
import { me } from "@/me";
import "./globals.css";

const plex = IBM_Plex_Sans_Devanagari({ variable: "--plex", weight: ["400", "500"], subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(me.site),
  title: me.name,
  description: me.about,
};
export const viewport: Viewport = { themeColor: "#dfe0e1" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={plex.variable}>
      <body>{children}</body>
    </html>
  );
}
