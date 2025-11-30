
"use client";
import "./globals.css";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/contexts/AuthContext";
import { FinancialDataProvider } from "@/contexts/FinancialDataContext";
import SignInPage from "./signin/page";
import { Loader2 } from "lucide-react";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { FirebaseProvider } from "@/firebase";
import { AppSidebar } from "@/components/AppSidebar";
import { AppHeader } from "@/components/AppHeader";
import { Toaster } from "@/components/ui/toaster";
import { useAuth } from "@/contexts/AuthContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

function AppContent({ children }: { children: React.ReactNode }) {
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

  return (
      <div className="flex h-screen overflow-hidden">
          <AppSidebar />
          <main className="flex-1 md:pl-64 flex flex-col overflow-y-auto h-full relative">
              <AppHeader />
              <div className="p-4 md:p-6 lg:p-8">
                 {children}
              </div>
          </main>
      </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased h-screen overflow-hidden bg-[#020817]`}>
        <FirebaseClientProvider>
            <FirebaseProvider>
              <AuthProvider>
                <FinancialDataProvider>
                  <AppContent>{children}</AppContent>
                  <Toaster />
                </FinancialDataProvider>
              </AuthProvider>
            </FirebaseProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
