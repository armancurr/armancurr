import type { Metadata, Viewport } from "next";
import { Stack_Sans_Headline } from "next/font/google";
import type { ReactNode } from "react";
import { me } from "@/me";
import "./globals.css";

const sans = Stack_Sans_Headline({ variable: "--sans", subsets: ["latin"], adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(me.site),
  title: me.name,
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
