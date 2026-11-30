import React from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default function AdminAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-[#FAF6F0] text-[#1E120D]">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0 md:pl-56">
        {/* Top spacer for mobile toggle header in AdminSidebar */}
        <div className="h-14 md:hidden" />
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
