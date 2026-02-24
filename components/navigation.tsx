"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Monitor } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";

export function Navigation() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto px-6">
        <div className="flex h-20 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-3">
              <Monitor className="h-6 w-6 text-foreground" />
              <span className="font-semibold text-lg text-foreground">
                Web Monitor
              </span>
            </Link>
            <div className="flex items-center space-x-6">
              <Link
                href="/"
                className={`text-sm font-medium transition-colors ${isActive("/") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                Home
              </Link>
              <Link
                href="/monitor"
                className={`text-sm font-medium transition-colors ${isActive("/monitor") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                Monitor
              </Link>
              <Link
                href="/status"
                className={`text-sm font-medium transition-colors ${isActive("/status") ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                Status
              </Link>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
