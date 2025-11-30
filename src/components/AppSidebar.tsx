
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  Landmark,
  Wallet,
  BrainCircuit,
  Calculator,
  FileText,
  HeartPulse,
  AreaChart,
  BookOpen,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/assets", label: "Assets", icon: Home },
  { href: "/liabilities", label: "Liabilities", icon: Landmark },
  { href: "/cashflow", label: "Cash Flow", icon: Wallet },
  { href: "/breakdown", label: "Calculation Breakdown", icon: FileText },
  { href: "/trends", label: "Trends", icon: AreaChart },
  { href: "/health", label: "Financial Health", icon: HeartPulse },
  { href: "/report", label: "Financial Report", icon: BookOpen },
  { href: "/advisor", label: "AI Advisor", icon: BrainCircuit },
  { href: "/calculator", label: "Currency Calculator", icon: Calculator },
];

interface AppSidebarProps {
  isSidebarOpen: boolean;
}

export function AppSidebar({ isSidebarOpen }: AppSidebarProps) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  
  if (loading || !user) {
    return null;
  }

  return (
    <aside className={cn(
        "fixed top-0 left-0 h-full bg-background border-r z-50 transition-all duration-300",
        isSidebarOpen ? 'w-64' : 'w-20'
    )}>
        <div className="flex items-center gap-2 p-4 h-16 border-b">
             <div className="bg-primary p-2 rounded-lg">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6 text-primary-foreground"
                >
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                    <path d="M2 17l10 5 10-5"></path>
                    <path d="M2 12l10 5 10-5"></path>
                </svg>
            </div>
          {isSidebarOpen && <h1 className="text-lg font-semibold tracking-tight">Wealth Navigator</h1>}
        </div>
        <nav className="p-2">
            <ul className="space-y-2">
                <TooltipProvider>
                    {navItems.map((item) => (
                        <li key={item.href}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link
                                      href={item.href}
                                      className={cn(
                                        "flex items-center gap-4 h-12 px-4 rounded-lg transition-colors",
                                        pathname === item.href
                                          ? "bg-secondary text-foreground"
                                          : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                                        !isSidebarOpen && "justify-center"
                                      )}
                                    >
                                      <item.icon className="h-5 w-5 shrink-0" />
                                      <span className={cn(!isSidebarOpen && "hidden")}>{item.label}</span>
                                    </Link>
                                </TooltipTrigger>
                                {!isSidebarOpen && <TooltipContent side="right">{item.label}</TooltipContent>}
                            </Tooltip>
                        </li>
                    ))}
                </TooltipProvider>
            </ul>
        </nav>
    </aside>
  );
}
