import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SWITCH40", template: "%s · SWITCH40" },
  description: "Prepare smarter. Interview stronger. Switch better.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0b0f19" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
