import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Twiggy Genie — Safe AI Food Ordering",
  description:
    "Chat with Twiggy Genie for safe, allergen-checked food ordering with server-enforced guardrails, explicit confirmation, and live 3D tracking.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="lamp-glass-bg min-h-screen font-sans antialiased">
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-[#FF9F1C] focus:px-4 focus:py-3 focus:font-bold focus:text-[#2A1300]"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main-content">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
