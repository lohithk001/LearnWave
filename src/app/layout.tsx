import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "@/frontend/styles/globals.css";
import { Toaster } from "@/frontend/components/ui/sonner";
import { AuthProvider } from "@/frontend/contexts/AuthContext";
import { UIProvider } from "@/frontend/contexts/UIContext";
import { Analytics } from "@vercel/analytics/next";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LearnWave - AI-Powered Academic Platform for VTU Students",
  description: "Empowering VTU Students Through AI-Driven Learning & Collaboration. Centralize all academic resources, streamline communication, and enhance learning through intelligent automation.",
  keywords: ["LearnWave", "VTU", "AI Learning", "Education", "Students", "Mentorship", "Academic Platform"],
  authors: [{ name: "LearnWave Team" }],
  icons: {
    icon: "/icon.png",
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "LearnWave - AI-Powered Academic Platform",
    description: "Empowering VTU Students Through AI-Driven Learning & Collaboration",
    url: "https://learnwave.example.com",
    siteName: "LearnWave",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LearnWave - AI-Powered Academic Platform",
    description: "Empowering VTU Students Through AI-Driven Learning & Collaboration",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      signInUrl="/auth/login"
      signUpUrl="/auth/register"
      signInFallbackRedirectUrl="/auth/post-login"
      signUpFallbackRedirectUrl="/auth/post-login"
      afterSignOutUrl="/"
    >
      <html lang="en" suppressHydrationWarning>
        <body
          suppressHydrationWarning
          className={`${plusJakarta.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground`}
        >
          <AuthProvider>
            <UIProvider>
              {children}
              <Toaster />
              <Analytics />
            </UIProvider>
          </AuthProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
