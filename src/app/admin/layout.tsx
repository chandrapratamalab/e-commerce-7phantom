import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { adminGetStats } from "@/lib/data";

export const metadata: Metadata = {
  title: "Admin Ops Desk — 7PHANTOM",
  description: "Operations control plane for 7PHANTOM crypto marketplace.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const stats = await adminGetStats();

  return (
    <div className="flex min-h-screen bg-background">
      <Suspense
        fallback={
          <aside className="hidden sticky top-0 h-screen w-64 border-r border-sidebar-border bg-sidebar lg:block" />
        }
      >
        <AdminSidebar stats={stats} />
      </Suspense>
      <div className="flex flex-1 flex-col min-w-0 overflow-x-hidden">
        <Suspense
          fallback={
            <header className="h-16 border-b border-border bg-sidebar" />
          }
        >
          <AdminTopbar stats={stats} />
        </Suspense>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-2xl bg-card" />
            }
          >
            <AdminGuard>{children}</AdminGuard>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
