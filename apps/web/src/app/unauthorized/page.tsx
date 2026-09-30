import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ArrowLeft, Building2 } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center space-y-4">
        <div className="h-16 w-16 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Vendor Access Required</h1>
        <p className="text-slate-600 text-sm">
          You are currently signed in with a customer account. The Vendor Dashboard is reserved for
          registered business owners and staff members.
        </p>

        <div className="pt-4 flex flex-col gap-2.5">
          <Link href="/onboarding">
            <Button className="w-full gap-2">
              <Building2 className="w-4 h-4" /> Set Up Business Profile (No New Account Needed)
            </Button>
          </Link>

          <Link href="/">
            <Button variant="outline" className="w-full gap-2">
              <ArrowLeft className="w-4 h-4" /> Return to Customer Marketplace
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
