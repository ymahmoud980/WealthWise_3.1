
"use client";
import "./globals.css";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "./providers";
import { useAuth, AuthProvider } from "@/contexts/AuthContext";
import { FinancialDataProvider } from "@/contexts/FinancialDataContext";
import SignInPage from "./signin/page";
import { Loader2 } from "lucide-react";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { FirebaseProvider } from "@/firebase";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#020817] text-white">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <SignInPage />;
  }

  return <Providers>{children}</Providers>;
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${mono.variable} font-sans antialiased h-screen overflow-hidden bg-[#020817]`}>
        <FirebaseClientProvider>
            <FirebaseProvider>
              <AuthProvider>
                <FinancialDataProvider>
                  <AppLayout>{children}</AppLayout>
                </FinancialDataProvider>
              </AuthProvider>
            </FirebaseProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
