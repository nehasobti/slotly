import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, ArrowLeft } from "lucide-react";

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
              <Building2 className="w-5 h-5" />
            </div>
            <CardTitle className="text-xl">Business Onboarding Wizard</CardTitle>
            <CardDescription>
              Complete your business profile, connect your payout accounts, and set your opening
              hours.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
              Week 1 foundation active: Better Auth organization linking enabled. Full wizard steps
              (category, geolocation pin, and services) load in Week 2.
            </div>
            <Link href="/dashboard">
              <Button className="w-full">Proceed to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
