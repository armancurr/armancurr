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
export const viewport: Viewport = { themeColor: "#ffffff" };

/** Marks every picture that has arrived, from the first moment on: before the rest of the site is there to do it. */
const ARRIVED = `document.documentElement.dataset.js="";document.addEventListener("load",function(e){if(e.target.tagName=="IMG")e.target.dataset.in=""},true)`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: ARRIVED }} />
        {children}
      </body>
    </html>
  );
}
