import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Maria Cristina Florida — Interactive 3D Portfolio",
  description:
    "A cinematic 3D personal portfolio showcasing Maria Cristina Florida's background, education, experience, projects, certificates, and awards.",
  openGraph: {
    title: "Maria Cristina Florida — Interactive 3D Portfolio",
    description:
      "Explore Maria Cristina Florida's digital story through an immersive 3D portfolio experience.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#05080f",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${inter.variable} ${jetbrains.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#05080f] text-[#f8fafc] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
