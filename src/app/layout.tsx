import type { Metadata } from "next";
import { Big_Shoulders_Stencil, Martian_Mono, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const stencil = Big_Shoulders_Stencil({
  variable: "--font-stencil",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const grotesk = Schibsted_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
});

const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Manifest · What did they ship?",
  description:
    "Merged and opened pull requests for any GitHub organization or repository, over time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fontVariables = `${stencil.variable} ${grotesk.variable} ${martian.variable}`;

  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
