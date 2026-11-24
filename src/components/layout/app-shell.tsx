"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BarChart3,
  Building2,
  CarFront,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Settings,
  Users,
  UserCog,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { logoutAction } from "@/app/actions/auth";
import type { Role } from "@/lib/types";
import { initials } from "@/lib/format";

const navigation = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard, roles: ["ADMIN", "MANAGER", "SALESPERSON"] },
  { label: "Inventory", href: "/vehicles", icon: CarFront, roles: ["ADMIN", "MANAGER", "SALESPERSON"] },
  { label: "Customers", href: "/customers", icon: Users, roles: ["ADMIN", "MANAGER", "SALESPERSON"] },
  { label: "Sales", href: "/sales", icon: CircleDollarSign, roles: ["ADMIN", "MANAGER", "SALESPERSON"] },
  { label: "Expenses", href: "/expenses", icon: ReceiptText, roles: ["ADMIN", "MANAGER", "SALESPERSON"] },
  { label: "Reports", href: "/reports", icon: BarChart3, roles: ["ADMIN", "MANAGER", "SALESPERSON"] },
  { label: "Employees", href: "/employees", icon: UserCog, roles: ["ADMIN", "MANAGER"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["ADMIN", "MANAGER"] },
] as const;

export function AppShell({
  user,
  businessName,
  children,
}: {
  user: { name: string; email: string; role: Role };
  businessName: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const visible = navigation.filter((item) => (item.roles as readonly string[]).includes(user.role));

  const navList = (
    <ul className="space-y-1">
      {visible.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-500/15 text-white inset-ring-1 inset-ring-indigo-400/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="min-h-screen bg-background">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {mobileOpen ? (
        <button
          type="button"
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-block-0 inset-inline-start-0 z-50 flex w-[17rem] flex-col bg-sidebar text-sidebar-foreground transition-transform lg:visible lg:translate-x-0",
          mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500 text-white">
            <CarFront className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">AutoDesk ERP</p>
            <p className="truncate text-xs text-slate-400">{businessName}</p>
          </div>
          <button
            type="button"
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-3 px-3 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-slate-500">
            Workspace
          </p>
          {navList}
        </nav>

        <div className="border-t border-white/10 p-3">
          <div className="mb-2 flex items-center gap-3 rounded-lg px-2 py-2">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-500/20 text-xs font-semibold text-indigo-200">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{user.name}</p>
              <p className="truncate text-xs text-slate-400">{user.role.toLowerCase()}</p>
            </div>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-[17rem]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            className="rounded-md p-2 text-muted-foreground hover:bg-muted lg:hidden"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2 text-sm font-medium">
            <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="truncate">{businessName}</span>
          </div>
          <span className="ms-auto hidden text-xs text-muted-foreground sm:block">
            {user.email}
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
            {initials(user.name)}
          </span>
        </header>
        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
