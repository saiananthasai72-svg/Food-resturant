import { Heart, Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import type { AppRoute } from '../types';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenWishlist: () => void;
}

export function Navbar({ currentRoute, onNavigate, onOpenWishlist }: NavbarProps) {
  const { isAuthenticated, isManager, user } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const { wishlistCount } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: { label: string; route: AppRoute }[] = [
    { label: 'Home', route: 'home' },
    { label: 'Menu', route: 'menu' },
    { label: 'About', route: 'about' },
    { label: 'Reviews', route: 'reviews' },
    { label: 'Contact', route: 'contact' },
  ];

  const handleNav = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#E4DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-2xl font-bold tracking-tight text-[#0F281E] hover:text-[#1E4A38] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6973F] rounded"
        >
          FoodieHub
        </button>

        {/* Zone 2: 5 Clean Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const active = currentRoute === link.route;
            return (
              <button
                key={link.route}
                type="button"
                onClick={() => handleNav(link.route)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6973F] rounded ${
                  active
                    ? 'text-[#0F281E] font-semibold'
                    : 'text-[#4A5A52] hover:text-[#0F281E]'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#C6973F]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Account / Manager, Saved Wishlist & Primary Cart Action */}
        <div className="flex items-center gap-3.5 shrink-0">
          <div className="hidden md:flex items-center gap-4 text-sm font-medium">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => handleNav(isManager ? 'manager-dashboard' : 'account')}
                className="inline-flex items-center gap-1.5 text-[#0F281E] hover:text-[#B58428] transition-colors whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-4 h-4 text-[#C6973F]" />
                <span className="max-w-[120px] truncate">
                  {isManager ? 'Manager Portal' : user?.fullName.split(' ')[0]}
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="text-[#4A5A52] hover:text-[#0F281E] transition-colors whitespace-nowrap shrink-0"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('signup')}
                  className="text-[#4A5A52] hover:text-[#0F281E] transition-colors whitespace-nowrap shrink-0"
                >
                  Signup
                </button>
              </>
            )}

            {!isManager && (
              <button
                type="button"
                onClick={() => handleNav('manager-login')}
                className="text-xs text-[#6B7971] hover:text-[#0F281E] transition-colors whitespace-nowrap shrink-0"
              >
                Manager
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenWishlist();
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4CBB8] text-[#0F281E] text-sm font-medium hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6973F]"
            aria-label={`Open wishlist with ${wishlistCount} saved dishes`}
          >
            <Heart
              className={`w-4 h-4 ${
                wishlistCount > 0 ? 'fill-[#C6973F] text-[#C6973F]' : 'text-[#4A5A52]'
              }`}
            />
            <span className="font-mono-tabular text-xs font-semibold">({wishlistCount})</span>
          </button>

          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-medium hover:bg-[#193F30] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6973F]"
            aria-label={`Open shopping cart with ${itemCount} items`}
          >
            <ShoppingBag className="w-4 h-4 text-[#C6973F]" />
            <span>Cart</span>
            <span className="font-mono-tabular text-xs font-semibold text-[#C6973F]">
              ({itemCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-[#0F281E] hover:bg-[#EFE9DC] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E4DDD0] bg-[#FAF8F3] px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => (
              <button
                key={link.route}
                type="button"
                onClick={() => handleNav(link.route)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  currentRoute === link.route
                    ? 'bg-[#0F281E] text-[#FAF8F3]'
                    : 'text-[#2D3E35] hover:bg-[#EFE9DC]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="pt-3 border-t border-[#E4DDD0] flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenWishlist();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4CBB8] text-[#0F281E] text-sm font-medium"
            >
              <Heart className="w-4 h-4 text-[#C6973F]" />
              <span>Wishlist ({wishlistCount})</span>
            </button>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => handleNav(isManager ? 'manager-dashboard' : 'account')}
                className="px-3 py-2 rounded-lg bg-[#EFE9DC] text-[#0F281E] text-sm font-medium"
              >
                {isManager ? 'Manager Dashboard' : 'My Account & Orders'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="px-3 py-2 rounded-lg border border-[#D4CBB8] text-[#0F281E] text-sm font-medium"
                >
                  Customer Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('signup')}
                  className="px-3 py-2 rounded-lg bg-[#C6973F] text-[#0F281E] text-sm font-semibold"
                >
                  Create Account
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => handleNav('manager-login')}
              className="px-3 py-2 rounded-lg text-xs font-medium text-[#5A6B62] hover:text-[#0F281E]"
            >
              Manager Portal
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
