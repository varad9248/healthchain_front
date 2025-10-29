// components/layout/SidebarNav.tsx
'use client';

import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Home,
  FileText,
  ShieldCheck,
  Users,
  Banknote,
  FileSearch,
  Settings,
  Archive,
  Beaker,
} from 'lucide-react';

// Define link structures
const navLinks = {
  patient: [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/my-ehr', label: 'My EHR', icon: FileText },
    { href: '/access-management', label: 'Access Control', icon: ShieldCheck },
    { href: '/my-claims', label: 'My Claims', icon: Banknote },
    { href: '/research-consent', label: 'Research Consent', icon: Beaker },
    { href: '/audit-history', label: 'Audit History', icon: Archive },
  ],
  doctor: [
    { href: '/dashboard', label: 'Patient List', icon: Users },
  ],
  lab: [
    { href: '/dashboard', label: 'Patient List', icon: Users },
  ],
  diagnostic: [
    { href: '/dashboard', label: 'Patient List', icon: Users },
  ],
  insurance: [
    { href: '/dashboard', label: 'Claimant List', icon: Users },
  ],
  researcher: [
    { href: '/research-tools', label: 'Research Tools', icon: FileSearch },
  ],
  admin: [
    { href: '/admin-query', label: 'Admin Query', icon: Settings },
  ],
};

// ... (rest of the component is the same as before)
export function SidebarNav() {
  const user = useAuthStore((state) => state.user);
  const pathname = usePathname();

  const getLinks = () => {
    switch (user?.role) {
      case 'patient': return navLinks.patient;
      case 'doctor': return navLinks.doctor;
      case 'lab': return navLinks.lab;
      case 'diagnostic': return navLinks.diagnostic;
      case 'insurance': return navLinks.insurance;
      case 'researcher': return navLinks.researcher;
      case 'admin': return navLinks.admin;
      default: return [];
    }
  };
  
  const links = getLinks();

  return (
     <nav className="flex flex-col gap-2 p-4">
      <div className="flex h-14 items-center px-2 lg:h-[60px] lg:px-4">
        {/* ... (Logo) ... */}
      </div>
      <div className="flex-1">
        <nav className="grid items-start gap-1 text-sm font-medium">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                pathname === link.href && 'bg-muted text-primary'
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </nav>
  );
}