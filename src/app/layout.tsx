import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SessionManager from "@/components/SessionManager";
import { SessionProvider } from "next-auth/react";
import { ToastContainer } from "react-toastify";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { cache } from "react";
import { auth } from "@/lib/auth/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const getSession = cache(async () => {
  return await auth();
});

export const metadata: Metadata = {
  title: "Espoire Consulting - Home",
  description:
    "Espoire Consulting adalah platform konsultasi psikologi online yang menyediakan layanan konsultasi dengan psikolog profesional melalui video call, chat, dan telepon. Kami berkomitmen untuk memberikan dukungan kesehatan mental yang mudah diakses, aman, dan terpercaya bagi semua orang.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SessionProvider>
          <SessionManager>
            <main className="min-h-screen bg-white">
              <ToastContainer />
              <Navbar session={session} />
              {children}
              <Footer />
            </main>
          </SessionManager>
        </SessionProvider>
      </body>
    </html>
  );
}
