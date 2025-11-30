
"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { AppHeader } from "@/components/AppHeader";
import { Toaster } from "@/components/ui/toaster";

export function Providers({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
    return (
      <SidebarProvider>
        <div className="flex h-screen overflow-hidden">
            <div className="hidden md:flex w-64 flex-col fixed inset-y-0 z-50">
                <AppSidebar />
            </div>
            <main className="flex-1 md:pl-64 flex flex-col overflow-y-auto h-full relative">
                <AppHeader />
                <div className="p-4 md:p-6 lg:p-8">
                   {children}
                </div>
            </main>
        </div>
        <Toaster />
      </SidebarProvider>
    );
}

    