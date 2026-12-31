import type { Metadata, Viewport } from "next";
import { Google_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { me } from "@/me";
import "./globals.css";

// The Text cut: Google Sans Text is this font at its smallest optical size (pinned in globals.css).
const sans = Google_Sans({ variable: "--sans", subsets: ["latin"], axes: ["opsz"] });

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
