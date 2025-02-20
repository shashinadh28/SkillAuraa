"use client";

import { Sidebar } from '@/components/layouts/Sidebar';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading } = useAuthRedirect();

  // if (loading) {
  //   return <div>Loading...</div>;
  // }

  return <Sidebar>{children}</Sidebar>;
}