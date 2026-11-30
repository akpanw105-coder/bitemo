"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  LayoutDashboard,
  UtensilsCrossed,
  CalendarDays,
  ShoppingBag,
  Settings,
  LogOut,
  Menu,
  X,
  ChefHat,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/meals", label: "Food Management", icon: UtensilsCrossed },
  { href: "/admin/menu", label: "Daily Menu", icon: CalendarDays },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (item: { href: string; exact?: boolean }) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const handleLogout = async () => {
    setLoggingOut(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const NavContent = () => (
    <nav className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-espresso-soft">
        <Link href="/admin" className="flex items-center gap-2.5 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#3C2217] border border-[#FE7952]/30 p-1 shadow-sm shrink-0 transition-transform duration-150 group-hover:scale-105">
            <img
              src="/brand/symbol-light.svg"
              alt="BITEMO Symbol"
              className="h-full w-full object-contain"
            />
          </span>
          <div>
            <div className="font-headline text-base font-bold text-white">BITEMO</div>
            <div className="font-label text-xs text-on-espresso-soft">Kitchen Portal</div>
          </div>
        </Link>
      </div>

      {/* Nav Links */}
      <div className="flex-1 px-3 py-4 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-light-primary text-light-on-primary"
                  : "text-on-espresso hover:bg-espresso-soft"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-espresso-soft">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-on-espresso-soft hover:bg-espresso-soft transition-colors mb-1"
        >
          <ChefHat className="w-4 h-4 shrink-0" />
          View Customer Site
        </Link>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-on-espresso-soft hover:bg-espresso-soft transition-colors disabled:opacity-60"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {loggingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-56 shrink-0 bg-espresso flex-col h-full fixed left-0 top-0 z-20">
        <NavContent />
      </aside>

      {/* Mobile Header Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 bg-espresso text-on-espresso px-4 py-3 flex items-center justify-between border-b border-espresso-soft">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#3C2217] border border-[#FE7952]/30 p-1 shadow-sm shrink-0">
            <img
              src="/brand/symbol-light.svg"
              alt="BITEMO Symbol"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="font-headline text-base font-bold text-white">BITEMO Kitchen Admin</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1 rounded text-on-espresso hover:bg-espresso-soft"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-20 flex">
          <div className="w-56 bg-espresso h-full pt-14">
            <NavContent />
          </div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}
    </>
  );
}
