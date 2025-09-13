import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import ConditionalLayout from "@/components/layout/conditional-layout";
import InternshipNotificationService from "@/components/notifications/internship-notification-service";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Smart Allocation - Intelligent PM Internship Matching",
  description: "Revolutionary AI-powered platform for matching students with perfect PM internship opportunities through intelligent algorithms and comprehensive analytics.",
  keywords: ["AI", "internship", "matching", "PM", "product management", "allocation", "smart"],
  authors: [{ name: "AI Smart Allocation Team" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <ConditionalLayout>
            {children}
          </ConditionalLayout>
          <InternshipNotificationService />
        </Providers>
      </body>
    </html>
  );
}
