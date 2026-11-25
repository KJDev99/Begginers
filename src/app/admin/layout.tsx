import type { Metadata } from "next";

import { AdminShell } from "./_components/AdminShell";

export const metadata: Metadata = {
  title: "Admin",
  // Admin bo'limi qidiruv tizimlariga tushmasligi kerak.
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
