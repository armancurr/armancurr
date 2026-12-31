import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { FIRST, GROUND } from "@/components/first";
import { me } from "@/me";
import "./globals.css";

/** Funnel Sans, from Google Fonts. Its letters get exactly the height of a large line, so selected lines do not overlap. */
const sans = localFont({
  src: "./funnel-sans.woff2",
  weight: "300 800",
  variable: "--sans",
  declarations: [
    { prop: "ascent-override", value: "86%" },
    { prop: "descent-override", value: "20%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(me.site),
  title: me.title,
  description: me.about.replaceAll("\n", " "),
};
export const viewport: Viewport = { themeColor: GROUND.light };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: FIRST }} />
        {children}
      </body>
    </html>
  );
}
