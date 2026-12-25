'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Languages,
  Image as ImageIcon,
  MessageSquare,
  ShoppingCart,
  FileText,
  Settings,
  UserCircle,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Sprout,
  Boxes,
  IndianRupee,
  Warehouse,
  FileSpreadsheet,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ToastProvider } from '@/components/ui/toast';
import { Badge } from '@/components/ui/badge';

interface AdminShellProps {
  userEmail: string | null;
  userName: string | null;
  role: string;
  children: React.ReactNode;
}

const navGroups = [
  {
    label: 'Overview',
    items: [
      { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { href: '/admin/products', label: 'Products', icon: Package },
      { href: '/admin/variants', label: 'Variants & Packs', icon: Boxes },
      { href: '/admin/pricing', label: 'Pricing', icon: IndianRupee },
      { href: '/admin/categories', label: 'Categories', icon: FolderTree },
      { href: '/admin/translations', label: 'Translations', icon: Languages },
      { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
    ],
  },
  {
    label: 'Operations',
    items: [
      { href: '/admin/inventory', label: 'Inventory', icon: Warehouse },
      { href: '/admin/reports', label: 'Import / Reports', icon: FileSpreadsheet },
      { href: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
      { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
    ],
  },
  {
    label: 'Website',
    items: [
      { href: '/admin/content', label: 'Site Content', icon: FileText },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
      { href: '/admin/profile', label: 'Profile', icon: UserCircle },
    ],
  },
];

function getBreadcrumb(pathname: string): string {
  const clean = pathname.replace(/^\/admin\/?/, '');
  if (!clean || clean === 'dashboard') return 'Dashboard';
  return clean
    .split('/')
    .map((seg) => seg.replace(/-/g, ' '))
    .map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
    .join(' / ');
}

export default function AdminShell({
  userEmail,
  userName,
  role,
  children,
}: AdminShellProps) {
  const pathname = usePathname() || '/admin/dashboard';
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-sage-200 px-4">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-2.5 overflow-hidden"
          onClick={() => isMobile && setMobileOpen(false)}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-forest-800 text-earth-200">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </span>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-forest-950">
                New Senthil
              </p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-earth-700">
                Admin Console
              </p>
            </div>
          )}
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-muted hover:bg-sage-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Nav Links */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              {(!collapsed || isMobile) && (
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {group.label}
                </p>
              )}
              <ul className="space-y-1">
                {group.items.map(({ href, label, icon: Icon }) => {
                  const active =
                    pathname === href ||
                    (href !== '/admin/dashboard' && pathname.startsWith(`${href}/`));
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => isMobile && setMobileOpen(false)}
                        title={collapsed && !isMobile ? label : undefined}
                        className={cn(
                          'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                          active
                            ? 'bg-forest-800 text-white shadow-sm'
                            : 'text-ink/80 hover:bg-forest-50 hover:text-forest-900',
                          collapsed && !isMobile && 'justify-center px-2',
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {/* Bottom Controls */}
      <div className="border-t border-sage-200 p-3 space-y-2">
        <Link
          href="/en"
          target="_blank"
          className={cn(
            'flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-sage-100 hover:text-forest-900',
            collapsed && !isMobile && 'justify-center px-2',
          )}
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>View Public Site</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50',
            collapsed && !isMobile && 'justify-center px-2',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>{signingOut ? 'Signing out…' : 'Sign Out'}</span>}
        </button>

        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex w-full items-center justify-center rounded-xl border border-sage-200 py-1.5 text-muted hover:bg-sage-50 hover:text-forest-900"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-sage-50">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            'hidden shrink-0 border-r border-sage-200 bg-white transition-all duration-200 lg:block',
            collapsed ? 'w-[72px]' : 'w-64',
          )}
        >
          <div className="sticky top-0 h-[100dvh]">
            <SidebarContent />
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 flex bg-forest-950/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <aside
              className="h-full w-72 bg-white shadow-elevated"
              onClick={(e) => e.stopPropagation()}
            >
              <SidebarContent isMobile />
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Navigation Bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-sage-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg border border-sage-200 p-2 text-forest-900 hover:bg-sage-50 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted">Admin</p>
                <p className="truncate font-display text-sm font-bold text-forest-950 sm:text-base">
                  {getBreadcrumb(pathname)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge variant="default" className="hidden capitalize sm:inline-flex">
                {role}
              </Badge>
              <Link
                href="/admin/profile"
                className="flex items-center gap-2 rounded-xl border border-sage-200 bg-sage-50 px-3 py-1.5 text-xs font-semibold text-forest-950 hover:bg-forest-50"
              >
                <UserCircle className="h-4 w-4 text-forest-700" aria-hidden="true" />
                <span className="max-w-[140px] truncate">{userName || userEmail || 'Admin'}</span>
              </Link>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1600px] flex-1 p-3.5 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
