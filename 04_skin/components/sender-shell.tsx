"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const quickLinks = [
  { href: "/", label: "Storefront" },
  { href: "/track", label: "Recovery" },
  { href: "/redeem", label: "POS" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SenderShell({
  title,
  description,
  eyebrow,
  children,
}: {
  title: string;
  description: string;
  eyebrow: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <header className="rounded-[30px] border border-slate-200/90 bg-white/95 px-5 py-5 shadow-soft backdrop-blur sm:px-7 sm:py-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link href="/" className="inline-flex items-center gap-2 text-lg font-black tracking-tight text-slate-900">
                <span>KithLy</span>
                <span className="h-2.5 w-2.5 rounded-full bg-brand-orange" />
              </Link>

              <nav className="flex items-center gap-2 overflow-x-auto">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold transition",
                      isActive(pathname, link.href)
                        ? "bg-slate-900 text-white"
                        : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr,220px] lg:items-end">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-slate-400">{eyebrow}</p>
                <div className="space-y-2">
                  <h1 className="max-w-3xl text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                    {title}
                  </h1>
                  <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                    {description}
                  </p>
                </div>
              </div>

              <div className="rounded-[24px] border border-orange-100 bg-orange-50/70 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-orange">
                  Mobile First
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Clean white surfaces, high-contrast type, and one decisive action color keep every step fast and trustworthy.
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mt-4 flex-1 rounded-[32px] border border-slate-200/90 bg-white p-4 shadow-soft sm:mt-6 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
