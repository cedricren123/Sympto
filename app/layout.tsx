import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sympto — Montreal Illness Heatmap",
  description: "Anonymous crowdsourced illness reporting map for Montreal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="m-0 p-0 overflow-hidden h-full">{children}</body>
    </html>
  );
}
