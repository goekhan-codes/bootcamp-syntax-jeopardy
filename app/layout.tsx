import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bootcamp Jeopardy · Syntax Institut Edition",
  description:
    "Ein Jeopardy-Quiz zum Abschluss des Web-Development-Bootcamps am Syntax Institut Berlin.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Verhindert ungewolltes Zoomen bei Touch – gut für Beamer/Tablet-Bedienung
  themeColor: "#060f38",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <head>
        {/*
          Original-Markenschriften von Syntax Institut:
          "Clash Display" (Headings) & "Clash Grotesk" (Body).
          Beide werden kostenlos über die Fontshare-API geladen.
        */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=clash-grotesk@300,400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
