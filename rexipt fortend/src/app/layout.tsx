import type { Metadata } from "next";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import "./globals.css";

/**
 * NOTE: next/font/google (Geist, Geist Mono, Lexend) is used in dev/prod but
 * is unreachable in this sandbox (fonts.googleapis.com is not on the network
 * allowlist), so we fall back to the --font-geist-sans / --font-geist-mono /
 * --font-display CSS variables pointing at system fonts here. Swap back to
 * next/font/google (see globals.css comment) once deployed with normal
 * network access — the token names in globals.css are already wired for it.
 */
const fontVariables =
  "[--font-geist-sans:ui-sans-serif,system-ui,-apple-system,'Segoe_UI',sans-serif] [--font-geist-mono:ui-monospace,'SFMono-Regular',Menlo,monospace] [--font-display:'Lexend',ui-sans-serif,system-ui,sans-serif]";

export const metadata: Metadata = {
  title: "Rexipt Maker — Create. Send. Get Paid. Grow with AI.",
  description:
    "The operating system for running a freelance business: proposals, quotations, invoices, payments and contracts, powered by AI.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fontVariables} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>{children}</QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
