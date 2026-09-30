"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/login");
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className={className || "gap-1.5 text-slate-600 hover:text-red-600"}
      onClick={handleSignOut}
    >
      <LogOut className="w-4 h-4" />
      Sign Out
    </Button>
  );
}
