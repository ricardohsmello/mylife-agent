import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyLife Agent",
  description: "Less to remember. More time to live.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
