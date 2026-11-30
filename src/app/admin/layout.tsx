import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BITEMO — Kitchen Admin Portal",
  description: "Admin dashboard for managing BITEMO meals, orders, and settings.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full flex-1 flex flex-col bg-light-surface-container-low text-light-on-surface antialiased">
      {children}
    </div>
  );
}
