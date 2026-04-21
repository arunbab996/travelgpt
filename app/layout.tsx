import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk, Lora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Voyager — Visa Document Assistant",
  description:
    "Generate every supporting document your visa application needs — cover letter, flight itinerary, travel plan — in seconds.",
  keywords: ["visa", "cover letter", "flight itinerary", "visa application", "voyager"],
  openGraph: {
    title: "Voyager — Visa Document Assistant",
    description: "Get your visa. First try.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} ${spaceGrotesk.variable} ${lora.variable} antialiased bg-void text-primary min-h-screen`}
      >
        {children}
      </body>
    </html>
  );
}
