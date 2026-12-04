import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "AI Growth Platform",
  description: "AI-powered business growth operating system",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
