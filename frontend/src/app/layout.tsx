import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GENESIS-Ω | Self-Evolving Artificial Civilization Simulator",
  description: "Experimental civilization-scale cognitive architecture simulating autonomous machine intelligence, recursive evolution, and digital governance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased scanlines select-none bg-cyber-bg min-h-screen">
        {children}
      </body>
    </html>
  );
}
