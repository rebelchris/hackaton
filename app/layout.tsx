import type { Metadata } from "next";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { CommandPaletteProvider } from "@/components/command-palette";
import { getTopTags } from "@/lib/tags";

export const metadata: Metadata = {
  title: "Dev Time Machine — Explore the evolution of developer trends",
  description:
    "See how technologies rise, fall, and reshape the industry. Powered by daily.dev.",
  openGraph: {
    title: "Dev Time Machine",
    description:
      "See how technologies rise, fall, and reshape the industry. Powered by daily.dev.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dev Time Machine",
    description:
      "See how technologies rise, fall, and reshape the industry. Powered by daily.dev.",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tags = await getTopTags();
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://rsms.me/" />
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css" />
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <CommandPaletteProvider tags={tags}>
          <div className="relative">
            <div className="pointer-events-none fixed inset-0 z-0 bg-radial-fade" />
            <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.18] bg-grid [background-size:48px_48px] mask-fade-b" />
            <SiteNav />
            <main className="relative z-10">{children}</main>
          </div>
        </CommandPaletteProvider>
      </body>
    </html>
  );
}
