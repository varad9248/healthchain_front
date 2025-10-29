'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { useIsMounted } from '@/hooks/IsMounted';
import { Skeleton } from '@/components/ui/skeleton';
import { SidebarNav } from '@/components/layout/SidebarNav';

// Loading skeleton while checking auth
function DashboardLoadingSkeleton() {
  return (
    <div className="flex h-screen w-full bg-muted/30">
      {/* Sidebar placeholder */}
      <Skeleton className="hidden md:block h-full w-60" />
      {/* Main content placeholder */}
      <div className="flex flex-1 flex-col">
        <Skeleton className="h-14 w-full" />
        <div className="flex-1 p-6 space-y-4">
          <Skeleton className="w-1/3 h-8" />
          <Skeleton className="w-full h-64" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const router = useRouter();
  const isMounted = useIsMounted();

  useEffect(() => {
    if (isMounted && !isAuthenticated()) {
      router.push('/login');
    }
  }, [isMounted, isAuthenticated, router]);

  if (!isMounted || !isAuthenticated()) {
    return <DashboardLoadingSkeleton />;
  }

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-60 border-r bg-white/90 backdrop-blur-md">
        <SidebarNav />
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-muted/30">
          <div className="rounded-xl bg-white shadow-sm p-4 md:p-6 h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
