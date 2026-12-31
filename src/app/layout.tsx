import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { me } from "@/me";
import "./globals.css";

// Set like Suisse Int’l (globals.css): the text cut at every size, pulled together when it is large.
const sans = Inter({ variable: "--sans", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(me.site),
  title: me.title,
  description: me.about,
};
export const viewport: Viewport = { themeColor: "#dfe0e1" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
