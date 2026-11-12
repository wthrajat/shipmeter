import type { Metadata } from "next";
import { Hubot_Sans, Mona_Sans } from "next/font/google";

import { SiteFooter } from "@/components/site-footer";
import { THEME_BOOT_SCRIPT } from "@/components/theme/theme-storage";
import "./globals.css";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
});

const hubot = Hubot_Sans({
  variable: "--font-hubot",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Shipmeter",
  description: "Merged and opened pull requests for any GitHub org, person, or repo, over time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${mona.variable} ${hubot.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies a saved light or dark choice before first paint, so there's no flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
