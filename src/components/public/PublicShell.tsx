import Link from "next/link";
import { Activity, ArrowRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { publicNavItems } from "@/lib/public-data";
import { DarkModeToggle } from "./DarkModeToggle";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-600 text-white">
              <Activity className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-semibold text-slate-950 dark:text-white">CareFlow</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">Healthcare access</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 lg:flex">
            {publicNavItems.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <DarkModeToggle />
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">
                Join
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button type="button" variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {children}

      <footer className="border-t border-slate-200 bg-slate-950 text-white dark:border-slate-800">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr] lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-500">
                <Activity className="h-5 w-5" />
              </span>
              <p className="font-semibold">CareFlow</p>
            </div>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
              A patient-first healthcare platform for finding doctors, comparing
              specialties, and moving from search to appointment with confidence.
            </p>
          </div>
          <div>
            <p className="font-semibold">Explore</p>
            <div className="mt-3 grid gap-2 text-sm text-slate-300">
              <Link href="/doctors" className="transition-colors hover:text-emerald-300">Doctors</Link>
              <Link href="/specialties" className="transition-colors hover:text-emerald-300">Specialties</Link>
              <Link href="/#blogs" className="transition-colors hover:text-emerald-300">Blogs</Link>
              <Link href="/about" className="transition-colors hover:text-emerald-300">About</Link>
            </div>
          </div>
          <div>
            <p className="font-semibold">Care</p>
            <div className="mt-3 grid gap-2 text-sm text-slate-300">
              <Link href="/appointment" className="transition-colors hover:text-emerald-300">Book appointment</Link>
              <Link href="/#reviews" className="transition-colors hover:text-emerald-300">Reviews</Link>
              <Link href="/contact" className="transition-colors hover:text-emerald-300">Support</Link>
            </div>
          </div>
          <div>
            <p className="font-semibold">Legal</p>
            <div className="mt-3 grid gap-2 text-sm text-slate-300">
              <Link href="/terms-and-conditions" className="transition-colors hover:text-emerald-300">Terms &amp; Conditions</Link>
              <Link href="/privacy-policy" className="transition-colors hover:text-emerald-300">Privacy Policy</Link>
              <Link href="/privacy-settings" className="transition-colors hover:text-emerald-300">Privacy Settings</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
            <p>&copy; {new Date().getFullYear()} CareFlow Health. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/terms-and-conditions" className="transition-colors hover:text-emerald-300">
                Terms &amp; Conditions
              </Link>
              <Link href="/privacy-policy" className="transition-colors hover:text-emerald-300">
                Privacy Policy
              </Link>
              <Link href="/privacy-settings" className="transition-colors hover:text-emerald-300">
                Privacy Settings
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
