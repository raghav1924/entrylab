import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EntryLab — Apple Liquid Glass @starting-style & interpolate-size Studio",
  description:
    "Interactive TypeScript studio for native CSS @starting-style, transition-behavior: allow-discrete, and interpolate-size animations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="apple-font min-h-screen antialiased selection:bg-sky-400/30 selection:text-slate-950 dark:selection:text-white">
        {children}
      </body>
    </html>
  );
}
