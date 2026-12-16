import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EntryLab — CSS @starting-style, allow-discrete & interpolate-size Studio",
  description:
    "Interactive TypeScript studio for designing and auditing native CSS entry/exit transitions and intrinsic auto-height animations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-[#C7F241] selection:text-[#111214]">
        {children}
      </body>
    </html>
  );
}
