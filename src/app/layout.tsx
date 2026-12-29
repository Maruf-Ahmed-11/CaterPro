import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CaterProAssistant from "@/components/CaterProAssistant";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CaterPro | Catering Service Management Platform",
  description:
    "Discover curated catering packages, manage event bookings, and coordinate culinary services on one unified platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <Suspense
          fallback={
            <header className="sticky top-0 z-50 h-16 w-full border-b border-border/80 bg-background/85 backdrop-blur-xl" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="flex-grow">{children}</main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        <CaterProAssistant />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#141038",
              color: "#EEF0F6",
              border: "1px solid #2A235A",
              boxShadow: "0 14px 36px -10px rgba(12, 10, 36, 0.65)",
            },
            success: {
              iconTheme: {
                primary: "#8FA866",
                secondary: "#0C0A24",
              },
            },
            error: {
              iconTheme: {
                primary: "#9463FF",
                secondary: "#0C0A24",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
