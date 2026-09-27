"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ArrowRight, HeartHandshake, Menu } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navLinks, siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

function NavLink({
  href,
  label,
  onNavigate,
}: {
  href: string;
  label: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isActive =
    href === "/"
      ? pathname === "/"
      : href.startsWith("/#")
        ? false
        : pathname === href;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "relative px-3 py-1.5 text-xs font-semibold transition-all duration-200 hover:text-primary",
        isActive
          ? "text-primary font-bold after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5 after:bg-primary after:rounded-full"
          : "text-muted-foreground"
      )}
    >
      {label}
    </Link>
  );
}

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-bold tracking-tight transition-transform active:scale-95"
          aria-label={`${siteConfig.name} home`}
        >
          <div className="relative flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-600 via-teal-500 to-emerald-400 text-white shadow-md shadow-sky-500/20 group-hover:shadow-lg group-hover:shadow-sky-500/30 transition-all duration-300">
            <Activity className="size-5 transition-transform group-hover:scale-110" aria-hidden="true" />
            <span className="absolute -top-0.5 -right-0.5 flex size-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500"></span>
            </span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-foreground">
                {siteConfig.name}
              </span>
              <span className="hidden rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary sm:inline-block">
                v2.4
              </span>
            </div>
            <span className="hidden text-[10px] font-medium text-muted-foreground tracking-wide -mt-1 sm:inline-block">
              Healthcare Cloud
            </span>
          </div>
        </Link>

        {/* Center Desktop Navigation Links */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-border/50 bg-muted/40 px-3 py-1 backdrop-blur-md md:flex"
          aria-label="Primary navigation"
        >
          {navLinks.map((link) => (
            <NavLink key={link.href} href={link.href} label={link.label} />
          ))}
        </nav>

        {/* Right CTA Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login?tab=patient"
            className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 transition-all hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            <HeartHandshake className="size-3.5" />
            <span>Patient Portal</span>
          </Link>

          <Button variant="ghost" size="sm" asChild>
            <Link href="/login?tab=staff">Staff Log in</Link>
          </Button>

          <Button
            size="sm"
            className="group relative overflow-hidden bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 font-semibold text-white shadow-md shadow-sky-600/20 hover:shadow-lg hover:shadow-sky-600/30 transition-all rounded-lg"
            asChild
          >
            <Link href="/signup">
              <span className="flex items-center gap-1.5">
                <span>Get started</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </Button>
        </div>

        {/* Mobile Navigation Drawer */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full max-w-xs p-6">
            <SheetHeader className="border-b pb-4 text-left">
              <SheetTitle className="flex items-center gap-2 text-lg font-bold">
                <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Activity className="size-4" />
                </div>
                <span>{siteConfig.name}</span>
              </SheetTitle>
            </SheetHeader>

            <nav className="mt-6 flex flex-col gap-3" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span>{link.label}</span>
                  <ArrowRight className="size-4 opacity-50" />
                </Link>
              ))}

              <div className="mt-4 pt-4 border-t border-border/60 flex flex-col gap-2.5">
                <Link
                  href="/login?tab=patient"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  <HeartHandshake className="size-4" />
                  <span>Patient Portal Sign In</span>
                </Link>

                <Button
                  variant="outline"
                  className="w-full justify-center"
                  onClick={() => setIsOpen(false)}
                  asChild
                >
                  <Link href="/login?tab=staff">Staff Log in</Link>
                </Button>

                <Button
                  className="w-full justify-center bg-gradient-to-r from-sky-600 to-teal-600 text-white shadow-sm"
                  onClick={() => setIsOpen(false)}
                  asChild
                >
                  <Link href="/signup">Start free trial</Link>
                </Button>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
