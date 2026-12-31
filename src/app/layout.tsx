import type { Metadata, Viewport } from "next";
import { Funnel_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { me } from "@/me";
import "./globals.css";

const sans = Funnel_Sans({ variable: "--sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(me.site),
  title: me.title,
  description: me.about.replaceAll("\n", " "),
};
export const viewport: Viewport = { themeColor: "#dfe0e1" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
