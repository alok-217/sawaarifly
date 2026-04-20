'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { clearToken } from '@/lib/auth';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '📊', exact: true },
  { href: '/dashboard/users', label: 'Users', icon: '👥' },
  { href: '/dashboard/vehicles', label: 'Vehicles', icon: '🚗' },
  { href: '/dashboard/bookings', label: 'Bookings', icon: '📋' },
  { href: '/dashboard/analytics', label: 'Analytics', icon: '📈' },
  { href: '/dashboard/commission', label: 'Commission', icon: '💰' },
  { href: '/dashboard/regions', label: 'Regions', icon: '🗺️' },
  { href: '/dashboard/notifications', label: 'Broadcast', icon: '📣' },
  { href: '#', label: 'Coupons', icon: '🏷️', disabled: true },
  { href: '#', label: 'Settings', icon: '⚙️', disabled: true },
];

interface SidebarProps {
  adminEmail?: string;
}

export default function Sidebar({ adminEmail }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    clearToken();
    router.push('/login');
  };

  const isActive = (href: string, exact?: boolean) => {
    if (href === '#') return false;
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={`flex flex-col flex-shrink-0 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
      style={{ background: '#111D33' }}
    >
      {/* Logo */}
      <div
        className={`flex items-center gap-3 border-b ${
          collapsed ? 'px-3 py-5 justify-center' : 'px-5 py-5'
        }`}
        style={{ borderColor: '#2A4270' }}
      >
        <span className="text-2xl flex-shrink-0">🛵</span>
        {!collapsed && (
          <div>
            <span className="text-white font-black text-base leading-none">SawaariFy</span>
            <div className="text-xs font-semibold mt-0.5" style={{ color: '#E8913A' }}>
              Admin
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 flex flex-col gap-0.5">
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          const disabled = item.disabled;
          return (
            <Link
              key={item.href + item.label}
              href={disabled ? '#' : item.href}
              onClick={disabled ? (e) => e.preventDefault() : undefined}
              className={`flex items-center gap-3 rounded-lg transition-all duration-150 ${
                collapsed ? 'px-3 py-3 justify-center' : 'px-3 py-2.5'
              } ${
                active
                  ? 'bg-sawaarifly-navy text-white font-bold'
                  : disabled
                  ? 'opacity-40 cursor-not-allowed'
                  : 'text-white/60 hover:bg-white/10 font-medium'
              }`}
            >
              <span className="text-base flex-shrink-0">{item.icon}</span>
              {!collapsed && (
                <span className="text-sm truncate">{item.label}</span>
              )}
              {!collapsed && disabled && (
                <span
                  className="ml-auto text-xs px-1.5 py-0.5 rounded font-semibold"
                  style={{ background: '#E8913A22', color: '#E8913A' }}
                >
                  Soon
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: admin info + collapse */}
      <div className="border-t px-2 py-3 flex flex-col gap-2" style={{ borderColor: '#2A4270' }}>
        {!collapsed && adminEmail && (
          <div className="px-3 py-2 rounded-lg" style={{ background: '#1B2D4F' }}>
            <div className="text-xs text-white/40 mb-0.5">Logged in as</div>
            <div className="text-xs text-white font-semibold truncate">{adminEmail}</div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all w-full ${
            collapsed ? 'justify-center' : ''
          }`}
          style={{ color: '#D94452', background: '#D9445210' }}
        >
          <span className="text-base">🚪</span>
          {!collapsed && <span>Logout</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs text-white/30 hover:text-white/60 transition-all w-full"
        >
          <span>{collapsed ? '→' : '←'}</span>
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
