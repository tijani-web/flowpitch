// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono", 
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FlowPitch — Build Your Product Roadmap Together",
  description: "Create beautiful public roadmaps, collect feature ideas, and let your community vote. Transform user feedback into actionable product plans with collaborative roadmap planning.",
  keywords: [
    "product roadmap",
    "feature voting",
    "roadmap planning",
    "product management",
    "community feedback",
    "public roadmap",
    "feature requests",
    "product development",
    "collaborative planning",
    "SaaS roadmap",
    "roadmap sharing",
    "product prioritization",
    "user feedback",
    "roadmap tool",
    "product planning"
  ],
  icons: {
    icon: "/Icon.png",
    apple: "/Icon.png",
  },
  authors: [{ name: "FlowPitch Team" }],
  creator: "FlowPitch",
  publisher: "FlowPitch",
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html 
      lang="en" 
      className={`${geistSans.variable} ${geistMono.variable} dark`} 
      suppressHydrationWarning
    >
      <body className="antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}