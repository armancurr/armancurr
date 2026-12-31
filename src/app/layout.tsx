import type { Metadata, Viewport } from "next";
import { Stack_Sans_Headline, Stack_Sans_Text } from "next/font/google";
import type { ReactNode } from "react";
import { me } from "@/me";
import "./globals.css";

// Headline for the large sentences, Text for everything small.
const headline = Stack_Sans_Headline({ variable: "--headline", subsets: ["latin"], adjustFontFallback: false });
const text = Stack_Sans_Text({ variable: "--text", subsets: ["latin"], adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(me.site),
  title: me.name,
  description: me.about,
};
export const viewport: Viewport = { themeColor: "#dfe0e1" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${headline.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
