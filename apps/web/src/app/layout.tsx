import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slotly — Multi-Vendor Booking Marketplace",
  description:
    "Discover local services, book appointments in real time, and pay securely with instant confirmation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-50">
        {children}
      </body>
    </html>
  );
}
