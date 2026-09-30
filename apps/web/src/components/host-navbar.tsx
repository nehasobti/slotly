"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";

const navItems = [
  { label: "Today", href: "/dashboard" },
  { label: "Services", href: "/dashboard/services" },
  { label: "Staff & Hours", href: "/dashboard/staff" },
  { label: "Calendar & Slots", href: "/dashboard/calendar" },
  { label: "Earnings", href: "/dashboard/earnings" },
  { label: "Analytics", href: "/dashboard/analytics" },
  { label: "Settings", href: "/dashboard/settings" },
];

export function HostNavbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#EBEBEB]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-full bg-[#FF385C] flex items-center justify-center text-white font-extrabold text-lg">
              S
            </div>
            <span className="font-extrabold text-xl tracking-tight text-[#FF385C]">
              slotly
            </span>
          </Link>

          {/* Host navigation tabs */}
          <nav className="hidden md:flex items-center gap-1 font-semibold text-xs text-[#222222]">
            {navItems.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2.5 rounded-full transition-colors ${
                    isActive
                      ? "bg-[#F7F7F7] font-bold text-[#222222] shadow-xs"
                      : "text-[#717171] hover:text-[#222222] hover:bg-[#F7F7F7]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-semibold text-[#222222] hover:bg-[#F7F7F7] px-3.5 py-2 rounded-full transition-colors hidden sm:inline-block"
          >
            Switch to Customer Mode
          </Link>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
