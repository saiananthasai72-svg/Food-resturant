import { ShoppingBag } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { FoodReviewsModal } from './components/FoodReviewsModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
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
  const [activeReviewFood, setActiveReviewFood] = useState<FoodItem | null>(null);
  const { addItem, lastAddedName, openDrawer } = useCart();

  const navigate = useCallback(
    (next: AppRoute) => {
      if (route === 'checkout' && (next === 'login' || next === 'signup')) {
        setPostAuthRoute('checkout');
      } else if (next !== 'login' && next !== 'signup') {
        setPostAuthRoute('menu');
      }
      setRoute(next);
      window.location.hash = next === 'home' ? '' : `#/${next}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route],
  );

  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#14281E]">
      <Navbar currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage onNavigate={navigate} onViewReviews={setActiveReviewFood} />
        )}
        {route === 'menu' && <MenuPage onViewReviews={setActiveReviewFood} />}
        {route === 'about' && <AboutPage onNavigate={navigate} />}
        {route === 'reviews' && <ReviewsPage onNavigate={navigate} />}
        {route === 'contact' && <ContactPage />}
        {route === 'login' && (
          <CustomerLoginPage onNavigate={navigate} redirectAfter={postAuthRoute} />
        )}
        {route === 'signup' && (
          <CustomerSignupPage onNavigate={navigate} redirectAfter={postAuthRoute} />
        )}
        {route === 'account' && <AccountPage onNavigate={navigate} />}
        {route === 'checkout' && <CheckoutPage onNavigate={navigate} />}
        {route === 'manager-login' && <ManagerLoginPage onNavigate={navigate} />}
        {route === 'manager-dashboard' && <ManagerDashboardPage onNavigate={navigate} />}
      </main>

      {route !== 'manager-dashboard' && <Footer onNavigate={navigate} />}

      <CartDrawer onNavigate={navigate} />

      <FoodReviewsModal
        food={activeReviewFood}
        onClose={() => setActiveReviewFood(null)}
        onAddToCart={(item) => addItem(item)}
      />

      {/* Non-intrusive Add-to-Cart Toast */}
      {lastAddedName && (
        <div className="fixed bottom-5 right-5 z-40 bg-[#0F281E] text-[#FAF8F3] px-4 py-3 rounded-xl shadow-xl border border-[#285641] flex items-center gap-3 text-sm">
          <ShoppingBag className="w-4 h-4 text-[#C6973F] shrink-0" />
          <span className="max-w-[220px] truncate">
            Added <strong>{lastAddedName}</strong>
          </span>
          <button
            type="button"
            onClick={openDrawer}
            className="text-xs font-semibold text-[#C6973F] hover:underline whitespace-nowrap shrink-0"
          >
            View Cart
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <FoodieHubShell />
      </CartProvider>
    </AuthProvider>
  );
}
