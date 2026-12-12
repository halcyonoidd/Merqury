import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { Geist, Geist_Mono } from "next/font/google";

import {
  ThemeProvider,
  type AppearanceTheme,
} from "@/components/theme/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "MERQURY",
    template: "%s | MERQURY",
  },
  description:
    "A smarter way to understand, manage, and plan your finances.",
  applicationName: "MERQURY",
};

async function ThemeBoundary({ children }: { children: ReactNode }) {
  await io();
  const value = (await cookies()).get("finora_appearance_theme")?.value;
  const initialTheme: AppearanceTheme =
    value === "dark" || value === "light" || value === "system"
      ? value
      : "system";

  return <ThemeProvider initialTheme={initialTheme}>{children}</ThemeProvider>;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <Suspense fallback={<ThemeProvider initialTheme="system">{children}</ThemeProvider>}>
          <ThemeBoundary>{children}</ThemeBoundary>
        </Suspense>
      </body>
    </html>
  );
}
