"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Search,
  Globe,
  Menu,
  User as UserIcon,
  LogOut,
  Building2,
  Calendar,
  Sparkles,
  Shield,
} from "lucide-react";

export function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { data: organizations } = authClient.useListOrganizations();
  const [menuOpen, setMenuOpen] = useState(false);

  // Auto-activate user's existing organization if present
  useEffect(() => {
    if (
      organizations &&
      organizations.length > 0 &&
      !(session as any)?.session?.activeOrganizationId
    ) {
      authClient.organization.setActive({ organizationId: organizations[0].id });
    }
  }, [organizations, session]);

  const userRole = (session?.user as any)?.role || "customer";
  const hasOrg = Boolean(
    (organizations && organizations.length > 0) ||
      (session as any)?.session?.activeOrganizationId,
  );
  const isVendor = userRole === "vendor" || hasOrg;
  const isAdmin = userRole === "admin";

  async function handleSignOut() {
    await authClient.signOut();
    setMenuOpen(false);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#EBEBEB] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-20 flex items-center justify-between gap-4">
        {/* Left: Brand Logo (Airbnb styled) */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="h-10 w-10 rounded-full bg-[#FF385C] flex items-center justify-center text-white font-extrabold text-xl shadow-sm group-hover:scale-105 transition-transform">
            <svg
              className="w-5 h-5 fill-current"
              viewBox="0 0 32 32"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M16 1c2.008 0 3.463.963 4.751 3.269l.533 1.025c1.954 3.83 6.114 12.302 7.147 14.502 1.488 3.167 1.621 5.92.361 8.274-1.282 2.394-3.69 3.93-6.792 3.93-3.084 0-5.461-1.425-6.842-3.693-.057-.094-.112-.19-.164-.286-.053.096-.108.192-.165.286-1.381 2.268-3.758 3.693-6.842 3.693-3.102 0-5.51-1.536-6.792-3.93-1.26-2.354-1.127-5.107.361-8.274 1.033-2.2 5.193-10.672 7.147-14.502l.533-1.025c1.288-2.306 2.743-3.269 4.751-3.269zm0 3c-1.096 0-1.921.493-2.88 2.208l-.517.994c-1.914 3.751-6.059 12.196-7.065 14.341-1.216 2.589-1.284 4.673-.393 6.336.883 1.65 2.518 2.721 4.855 2.721 2.455 0 4.254-1.294 5.093-3.321.464-1.121 1.258-2.379.907-3.279-.292-.748-1.353-.984-2.529-1.319-2.393-.68-5.321-1.512-5.321-4.681 0-3.376 3.493-6.027 7.85-6.027s7.85 2.651 7.85 6.027c0 3.169-2.928 4.001-5.321 4.681-1.176.335-2.237.571-2.529 1.319-.351.9-.443 2.158.907 3.279.839 2.027 2.638 3.321 5.093 3.321 2.337 0 3.972-1.071 4.855-2.721.891-1.663.823-3.747-.393-6.336-1.006-2.145-5.151-10.59-7.065-14.341l-.517-.994c-.959-1.715-1.784-2.208-2.88-2.208z" />
            </svg>
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-[#FF385C]">
            slotly
          </span>
        </Link>

        {/* Center: Airbnb Iconic Floating Pill Search Bar */}
        <div className="hidden md:flex items-center border border-[#DDDDDD] rounded-full py-2 px-4 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.12),0_6px_16px_rgba(0,0,0,0.08)] transition-all cursor-pointer">
          <button className="text-xs font-semibold text-[#222222] px-3 hover:text-black">
            Any Service
          </button>
          <span className="h-4 w-px bg-[#DDDDDD]" />
          <button className="text-xs font-semibold text-[#222222] px-3 hover:text-black">
            Any Location
          </button>
          <span className="h-4 w-px bg-[#DDDDDD]" />
          <button className="text-xs font-normal text-[#717171] px-3 hover:text-black">
            Available Today
          </button>
          <div className="h-8 w-8 rounded-full bg-[#FF385C] flex items-center justify-center text-white ml-2 shadow-xs hover:bg-[#E00B41] transition-colors">
            <Search className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
        </div>

        {/* Right: Airbnb Style User Menu & Host Switcher */}
        <div className="flex items-center gap-2">
          {/* Host / Vendor Link */}
          {isVendor ? (
            <Link
              href="/dashboard"
              className="hidden sm:inline-block text-xs font-semibold text-[#222222] hover:bg-[#F7F7F7] px-3.5 py-2.5 rounded-full transition-colors"
            >
              Switch to Vendor Mode
            </Link>
          ) : (
            <Link
              href="/onboarding"
              className="hidden sm:inline-block text-xs font-semibold text-[#222222] hover:bg-[#F7F7F7] px-3.5 py-2.5 rounded-full transition-colors"
            >
              Slotly your business
            </Link>
          )}

          {/* User Menu Trigger Pill */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-3 border border-[#DDDDDD] rounded-full p-2 pl-3 hover:shadow-[0_2px_4px_rgba(0,0,0,0.18)] transition-all cursor-pointer"
            >
              <Menu className="w-4 h-4 text-[#222222]" />
              <div className="h-7 w-7 rounded-full bg-[#717171] text-white flex items-center justify-center text-xs font-semibold overflow-hidden">
                {session?.user ? (
                  (session.user.name || session.user.email || "U")[0].toUpperCase()
                ) : (
                  <UserIcon className="w-4 h-4 fill-white" />
                )}
              </div>
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <div className="absolute right-0 top-12 w-64 bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.15)] border border-[#EBEBEB] py-2 z-50 text-sm animate-in fade-in zoom-in-95 duration-100">
                {session?.user ? (
                  <>
                    <div className="px-4 py-2.5 border-b border-[#EBEBEB]">
                      <div className="font-semibold text-[#222222] truncate">
                        {session.user.name || "Customer Account"}
                      </div>
                      <div className="text-xs text-[#717171] truncate">{session.user.email}</div>
                    </div>

                    <Link
                      href="/bookings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-3 hover:bg-[#F7F7F7] font-semibold text-[#222222]"
                    >
                      <Calendar className="w-4 h-4 text-[#FF385C]" /> My Bookings
                    </Link>

                    {isAdmin ? (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-3 hover:bg-[#F7F7F7] font-medium text-[#222222]"
                      >
                        <Shield className="w-4 h-4 text-purple-600" /> Admin Platform
                      </Link>
                    ) : isVendor ? (
                      <Link
                        href="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-3 hover:bg-[#F7F7F7] font-semibold text-[#222222]"
                      >
                        <Building2 className="w-4 h-4 text-[#FF385C]" /> Vendor Dashboard
                      </Link>
                    ) : (
                      <Link
                        href="/onboarding"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-3 hover:bg-[#F7F7F7] font-semibold text-[#222222]"
                      >
                        <Sparkles className="w-4 h-4 text-[#FF385C]" /> List your business
                      </Link>
                    )}

                    <div className="border-t border-[#EBEBEB] my-1" />

                    <button
                      onClick={handleSignOut}
                      className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 hover:bg-[#F7F7F7] text-red-600 font-medium cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-3 hover:bg-[#F7F7F7] font-semibold text-[#222222]"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 hover:bg-[#F7F7F7] text-[#717171]"
                    >
                      Sign up
                    </Link>
                    <div className="border-t border-[#EBEBEB] my-1" />
                    <Link
                      href="/onboarding"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 hover:bg-[#F7F7F7] text-[#222222] font-medium"
                    >
                      Slotly your business
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
