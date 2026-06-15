import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "ReddiLead — Find high-intent customers on Reddit with AI",
  description:
    "Discover pain points, buying signals and high-intent opportunities from Reddit in minutes. Built for SaaS founders, agencies, freelancers and marketers.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "ReddiLead — Find customers on Reddit before your competitors",
    description:
      "AI-powered Reddit lead discovery. Search → Analyze → Score → Save.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background font-sans">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
