'use client';

/**
 * Navigation bar component.
 * Floating centered navbar with glassmorphism effect.
 */

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { usePathname } from 'next/navigation';

// Icon components
const LogoIcon = () => (
  <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none">
    <defs>
      <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#a855f7" />
        <stop offset="100%" stopColor="#6366f1" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#logoGrad)" />
    <path d="M10 16L14 20L22 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CartIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const LogoutIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
);

const OrdersIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
  </svg>
);

const CouponIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
  </svg>
);

const AdminIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const HomeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, availableCoupons } = useCart();
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4">
      <nav className="floating-nav">
        <div className="flex items-center gap-1">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mr-2">
            <LogoIcon />
          </Link>

          {/* Navigation links */}
          <NavButton href="/" active={isActive('/')} icon={<HomeIcon />} label="Home" />

          {isAuthenticated && (
            <>
              {/* Cart with badge */}
              <Link
                href="/cart"
                className={`nav-icon-btn relative ${isActive('/cart') ? 'nav-icon-btn-active' : ''}`}
                title="Cart"
              >
                <CartIcon />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-full px-1 shadow-lg shadow-purple-500/30">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </Link>
              <NavButton href="/orders" active={isActive('/orders')} icon={<OrdersIcon />} label="Orders" />
              {/* Coupons with badge */}
              <Link
                href="/discounts"
                className={`nav-icon-btn relative ${isActive('/discounts') ? 'nav-icon-btn-active' : ''}`}
                title="Coupons"
              >
                <CouponIcon />
                {availableCoupons > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full px-1 shadow-lg shadow-green-500/30">
                    {availableCoupons > 99 ? '99+' : availableCoupons}
                  </span>
                )}
              </Link>
            </>
          )}

          {isAdmin && (
            <NavButton href="/admin" active={isActive('/admin')} icon={<AdminIcon />} label="Admin" />
          )}
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-white/20 mx-2" />

        {/* Auth section */}
        <div className="flex items-center gap-1">
          {isAuthenticated ? (
            <>
              <div className="nav-icon-btn bg-gradient-to-br from-purple-500/30 to-indigo-500/30 cursor-default" title={user?.email}>
                <UserIcon />
              </div>
              {isAdmin && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">
                  Admin
                </span>
              )}
              <button
                onClick={logout}
                className="nav-icon-btn hover:bg-red-500/20 hover:text-red-400 hover:border-red-400/30"
                title="Logout"
              >
                <LogoutIcon />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-icon-btn" title="Login">
                <UserIcon />
              </Link>
              <Link href="/register" className="nav-pill-btn" title="Register">
                <span className="text-xs font-medium">Sign Up</span>
              </Link>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}

// Navigation button component
function NavButton({ href, active, icon, label }: { href: string; active: boolean; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className={`nav-icon-btn ${active ? 'nav-icon-btn-active' : ''}`}
      title={label}
    >
      {icon}
    </Link>
  );
}
