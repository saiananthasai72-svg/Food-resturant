import { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { FoodDetailsModal } from './components/FoodDetailsModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { WishlistProvider } from './context/WishlistContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { CustomerLoginPage, CustomerSignupPage } from './pages/AuthPages';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ManagerDashboardPage } from './pages/ManagerDashboardPage';
import { ManagerLoginPage } from './pages/ManagerLoginPage';
import { MenuPage } from './pages/MenuPage';
import { ReviewsPage } from './pages/ReviewsPage';
import type { AppRoute, FoodItem } from './types';

const VALID_ROUTES: AppRoute[] = [
  'home',
  'menu',
  'about',
  'reviews',
  'contact',
  'login',
  'signup',
  'account',
  'checkout',
  'manager-login',
  'manager-dashboard',
];

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as AppRoute;
  return VALID_ROUTES.includes(raw) ? raw : 'home';
}

function FoodieHubShell() {
  const [route, setRoute] = useState<AppRoute>(parseHashRoute);
  const [postAuthRoute, setPostAuthRoute] = useState<AppRoute>('menu');
  const [activeFoodDetail, setActiveFoodDetail] = useState<FoodItem | null>(null);
  const [menuWishlistOnly, setMenuWishlistOnly] = useState(false);
  const [accountTab, setAccountTab] = useState<'orders' | 'wishlist'>('orders');
  const { isAuthenticated, isManager } = useAuth();
  const { addItem } = useCart();

  const navigate = useCallback(
    (next: AppRoute) => {
      if (route === 'checkout' && (next === 'login' || next === 'signup')) {
        setPostAuthRoute('checkout');
      } else if (next !== 'login' && next !== 'signup') {
        setPostAuthRoute('menu');
      }
      if (next !== 'menu') {
        setMenuWishlistOnly(false);
      }
      if (next === 'account') {
        setAccountTab('orders');
      }
      setRoute(next);
      window.location.hash = next === 'home' ? '' : `#/${next}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route],
  );

  const handleOpenWishlist = useCallback(() => {
    if (isAuthenticated && !isManager) {
      setAccountTab('wishlist');
      setRoute('account');
      window.location.hash = '#/account';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setMenuWishlistOnly(true);
    setRoute('menu');
    window.location.hash = '#/menu';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isAuthenticated, isManager]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#14281E]">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        onOpenWishlist={handleOpenWishlist}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage onNavigate={navigate} onViewDetails={setActiveFoodDetail} />
        )}
        {route === 'menu' && (
          <MenuPage
            onViewDetails={setActiveFoodDetail}
            initialWishlistOnly={menuWishlistOnly}
          />
        )}
        {route === 'about' && <AboutPage onNavigate={navigate} />}
        {route === 'reviews' && <ReviewsPage onNavigate={navigate} />}
        {route === 'contact' && <ContactPage />}
        {route === 'login' && (
          <CustomerLoginPage onNavigate={navigate} redirectAfter={postAuthRoute} />
        )}
        {route === 'signup' && (
          <CustomerSignupPage onNavigate={navigate} redirectAfter={postAuthRoute} />
        )}
        {route === 'account' && (
          <AccountPage
            onNavigate={navigate}
            onViewDetails={setActiveFoodDetail}
            initialTab={accountTab}
          />
        )}
        {route === 'checkout' && <CheckoutPage onNavigate={navigate} />}
        {route === 'manager-login' && <ManagerLoginPage onNavigate={navigate} />}
        {route === 'manager-dashboard' && <ManagerDashboardPage onNavigate={navigate} />}
      </main>

      {route !== 'manager-dashboard' && <Footer onNavigate={navigate} />}

      <CartDrawer onNavigate={navigate} />

      <FoodDetailsModal
        food={activeFoodDetail}
        onClose={() => setActiveFoodDetail(null)}
        onAddToCart={(item, qty) => addItem(item, qty)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <FoodieHubShell />
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
