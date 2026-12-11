import {
  AlertTriangle,
  Check,
  Edit3,
  Eye,
  EyeOff,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DishImage } from '../components/DishImage';
import { ManagerCharts } from '../components/ManagerCharts';
import { StarRating } from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import {
  buildDemoDashboard,
  getDemoWorkspace,
  saveDemoWorkspace,
  updateDemoOrderStatus,
} from '../services/demoManagerStore';
import type {
  AppRoute,
  Category,
  ContactMessage,
  CustomerSummary,
  FoodItem,
  ManagerDashboardData,
  Order,
  OrderStatus,
  Review,
} from '../types';

interface ManagerDashboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

type TabKey =
  | 'overview'
  | 'menu'
  | 'categories'
  | 'orders'
  | 'reviews'
  | 'customers'
  | 'messages';

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'Placed',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

const GALLERY_PRESETS = [
  { label: 'Hero Spread', url: '/src/assets/images/hero_foodiehub_dining_1796997685075.jpg' },
  { label: 'Artisan Pizza', url: '/src/assets/images/dish_artisan_pizza_1796997685296.jpg' },
  { label: 'Wagyu Burger', url: '/src/assets/images/dish_gourmet_burger_1796997686313.jpg' },
  { label: 'Royal Biryani & Curry', url: '/src/assets/images/dish_royal_biryani_1796997687738.jpg' },
  { label: 'Dessert & Mocktail', url: '/src/assets/images/dish_dessert_drink_1796997686675.jpg' },
];

export function ManagerDashboardPage({ onNavigate }: ManagerDashboardPageProps) {
  const { isManager, isDemoManagerMode, user, logout } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState('');

  const [dashboard, setDashboard] = useState<ManagerDashboardData | null>(null);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  // Food Create / Edit Modal
  const [foodModalOpen, setFoodModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [foodForm, setFoodForm] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    image: GALLERY_PRESETS[0].url,
    prepTimeMinutes: '18',
    dietaryTag: 'Chef Signature',
    isPopular: false,
    isSpecialOffer: false,
    discountPercent: '0',
    isAvailable: true,
    stockQuantity: '',
    lowStockThreshold: '5',
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingFood, setSavingFood] = useState(false);

  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  const loadAll = useCallback(async () => {
    if (!isManager) return;
    setLoading(true);
    setBannerError('');

    if (isDemoManagerMode) {
      const ws = getDemoWorkspace();
      setDashboard(buildDemoDashboard(ws));
      setFoods(ws.foods);
      setCategories(
        ws.categories.map((c) => ({
          ...c,
          itemCount: ws.foods.filter((f) => f.categoryId === c.id).length,
        })),
      );
      setOrders(ws.orders);
      setReviews(ws.reviews);
      setCustomers(ws.customers);
      setMessages(ws.messages);
      setLoading(false);
      return;
    }

    try {
      const [dashRes, foodsRes, catRes, ordRes, revRes, custRes, msgRes] = await Promise.all([
        apiRequest<ManagerDashboardData>('/manager/dashboard'),
        apiRequest<{ foods: FoodItem[] }>('/foods?includeUnavailable=true&sort=newest'),
        apiRequest<{ categories: Category[] }>('/categories'),
        apiRequest<{ orders: Order[] }>('/orders'),
        apiRequest<{ reviews: Review[] }>('/reviews?includeHidden=true&sort=newest'),
        apiRequest<{ customers: CustomerSummary[] }>('/manager/customers'),
        apiRequest<{ messages: ContactMessage[] }>('/contact'),
      ]);
      setDashboard(dashRes);
      setFoods(foodsRes.foods);
      setCategories(catRes.categories);
      setOrders(ordRes.orders);
      setReviews(revRes.reviews);
      setCustomers(custRes.customers);
      setMessages(msgRes.messages);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [isManager, isDemoManagerMode]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!foodModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFoodModalOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [foodModalOpen]);

  if (!isManager) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#0F281E]">
          Manager Access Required
        </h1>
        <p className="text-sm text-[#5A6B62]">
          This dashboard is restricted to authenticated FoodieHub managers.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('manager-login')}
          className="px-6 py-3 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold"
        >
          Go to Manager Sign In
        </button>
      </div>
    );
  }

  const openAddFood = () => {
    setEditingFood(null);
    setFoodForm({
      name: '',
      description: '',
      price: '',
      categoryId: categories[0]?.id || '',
      image: GALLERY_PRESETS[0].url,
      prepTimeMinutes: '18',
      dietaryTag: 'Chef Signature',
      isPopular: false,
      isSpecialOffer: false,
      discountPercent: '0',
      isAvailable: true,
      stockQuantity: '',
      lowStockThreshold: '5',
    });
    setFoodModalOpen(true);
  };

  const openEditFood = (food: FoodItem) => {
    setEditingFood(food);
    setFoodForm({
      name: food.name,
      description: food.description,
      price: String(food.price),
      categoryId: food.categoryId,
      image: food.image,
      prepTimeMinutes: String(food.prepTimeMinutes),
      dietaryTag: food.dietaryTag,
      isPopular: food.isPopular,
      isSpecialOffer: food.isSpecialOffer,
      discountPercent: String(food.discountPercent),
      isAvailable: food.isAvailable,
      stockQuantity:
        typeof food.stockQuantity === 'number' ? String(food.stockQuantity) : '',
      lowStockThreshold:
        typeof food.lowStockThreshold === 'number' ? String(food.lowStockThreshold) : '5',
    });
    setFoodModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setBannerError('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      if (isDemoManagerMode) {
        setFoodForm((prev) => ({ ...prev, image: dataUrl }));
      } else {
        const res = await apiRequest<{ imageUrl: string }>('/foods/upload-image', {
          method: 'POST',
          body: JSON.stringify({ dataUrl }),
        });
        setFoodForm((prev) => ({ ...prev, image: res.imageUrl }));
      }
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveFood = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFood(true);
    setBannerError('');
    try {
      const stockTrimmed = foodForm.stockQuantity.trim();
      const thresholdTrimmed = foodForm.lowStockThreshold.trim();
      const stockQuantity = stockTrimmed === '' ? null : Math.max(0, Math.floor(Number(stockTrimmed)));
      const lowStockThreshold =
        stockQuantity === null
          ? null
          : thresholdTrimmed === ''
            ? 5
            : Math.max(0, Math.floor(Number(thresholdTrimmed)));

      if (stockTrimmed !== '' && !Number.isFinite(Number(stockTrimmed))) {
        throw new Error('Stock quantity must be a valid whole number.');
      }

      const payload = {
        name: foodForm.name.trim(),
        description: foodForm.description.trim(),
        price: Number(foodForm.price),
        categoryId: foodForm.categoryId,
        image: foodForm.image,
        prepTimeMinutes: Number(foodForm.prepTimeMinutes) || 18,
        dietaryTag: foodForm.dietaryTag.trim() || 'Chef Signature',
        isPopular: foodForm.isPopular,
        isSpecialOffer: foodForm.isSpecialOffer,
        discountPercent: foodForm.isSpecialOffer ? Number(foodForm.discountPercent) || 0 : 0,
        isAvailable: foodForm.isAvailable,
        stockQuantity,
        lowStockThreshold,
      };

      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        const cat = ws.categories.find((c) => c.id === payload.categoryId);
        if (editingFood) {
          const target = ws.foods.find((f) => f.id === editingFood.id);
          if (target) {
            Object.assign(target, payload, { categoryName: cat?.name || target.categoryName });
          }
        } else {
          ws.foods.unshift({
            ...payload,
            id: `demo-food-${Date.now()}`,
            categoryName: cat?.name || 'Specials',
            avgRating: 0,
            reviewCount: 0,
            createdAt: new Date().toISOString(),
          });
        }
        saveDemoWorkspace(ws);
      } else if (editingFood) {
        await apiRequest(`/foods/${editingFood.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/foods', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setFoodModalOpen(false);
      showToast(editingFood ? `Updated "${payload.name}".` : `Added "${payload.name}" to the menu.`, {
        type: 'success',
      });
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save dish.';
      setBannerError(msg);
      showToast(msg, { type: 'error' });
    } finally {
      setSavingFood(false);
    }
  };

  const handleToggleAvailability = async (food: FoodItem) => {
    setBannerError('');
    const nextAvailable = !food.isAvailable;
    try {
      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        const target = ws.foods.find((f) => f.id === food.id);
        if (target) target.isAvailable = nextAvailable;
        saveDemoWorkspace(ws);
      } else {
        await apiRequest(`/foods/${food.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ isAvailable: nextAvailable }),
        });
      }
      showToast(
        `${food.name} marked ${nextAvailable ? 'available' : 'unavailable'}.`,
        { type: 'info' },
      );
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not update availability.';
      setBannerError(msg);
      showToast(msg, { type: 'error' });
    }
  };

  const handleDeleteFood = async (id: string) => {
    setBannerError('');
    try {
      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        ws.foods = ws.foods.filter((f) => f.id !== id);
        saveDemoWorkspace(ws);
      } else {
        await apiRequest(`/foods/${id}`, { method: 'DELETE' });
      }
      showToast('Menu dish deleted.', { type: 'info' });
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not delete dish.';
      setBannerError(msg);
      showToast(msg, { type: 'error' });
    }
  };

  const handleQuickPriceUpdate = async (food: FoodItem, newPriceStr: string) => {
    const val = Number(newPriceStr);
    if (!Number.isFinite(val) || val <= 0 || val === food.price) return;
    try {
      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        const target = ws.foods.find((f) => f.id === food.id);
        if (target) target.price = Math.round(val * 100) / 100;
        saveDemoWorkspace(ws);
      } else {
        await apiRequest(`/foods/${food.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ price: val }),
        });
      }
      showToast(`Updated price for ${food.name}.`, { type: 'success' });
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not update price.');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerError('');
    try {
      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        if (editingCat) {
          const target = ws.categories.find((c) => c.id === editingCat.id);
          if (target) {
            target.name = catName.trim();
            target.description = catDesc.trim();
          }
          setEditingCat(null);
        } else {
          ws.categories.push({
            id: `demo-cat-${Date.now()}`,
            name: catName.trim(),
            slug: catName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: catDesc.trim(),
            displayOrder: ws.categories.length + 1,
          });
        }
        saveDemoWorkspace(ws);
      } else if (editingCat) {
        await apiRequest(`/categories/${editingCat.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ name: catName, description: catDesc }),
        });
        setEditingCat(null);
      } else {
        await apiRequest('/categories', {
          method: 'POST',
          body: JSON.stringify({ name: catName, description: catDesc }),
        });
      }
      setCatName('');
      setCatDesc('');
      showToast(editingCat ? 'Category updated.' : 'Category created.', { type: 'success' });
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to save category.');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setBannerError('');
    try {
      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        if (ws.foods.some((f) => f.categoryId === id)) {
          throw new Error('Move or delete dishes in this category first.');
        }
        ws.categories = ws.categories.filter((c) => c.id !== id);
        saveDemoWorkspace(ws);
      } else {
        await apiRequest(`/categories/${id}`, { method: 'DELETE' });
      }
      showToast('Category deleted.', { type: 'info' });
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not delete category.');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setBannerError('');
    try {
      if (isDemoManagerMode) {
        updateDemoOrderStatus(orderId, status);
      } else {
        await apiRequest(`/orders/${orderId}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        });
      }
      showToast(`Order status updated to ${status}.`, { type: 'success' });
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Failed to update order status.');
    }
  };

  const handleModerateReview = async (review: Review) => {
    const nextStatus = review.status === 'published' ? 'hidden' : 'published';
    try {
      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        const target = ws.reviews.find((r) => r.id === review.id);
        if (target) target.status = nextStatus;
        saveDemoWorkspace(ws);
      } else {
        await apiRequest(`/reviews/${review.id}/moderate`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        });
      }
      showToast(`Review marked ${nextStatus}.`, { type: 'info' });
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not update review.');
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        ws.reviews = ws.reviews.filter((r) => r.id !== id);
        saveDemoWorkspace(ws);
      } else {
        await apiRequest(`/reviews/${id}`, { method: 'DELETE' });
      }
      showToast('Review deleted.', { type: 'info' });
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not delete review.');
    }
  };

  const handleToggleMessageStatus = async (msg: ContactMessage) => {
    const next = msg.status === 'new' ? 'resolved' : 'new';
    try {
      if (isDemoManagerMode) {
        const ws = getDemoWorkspace();
        const target = ws.messages.find((m) => m.id === msg.id);
        if (target) target.status = next;
        saveDemoWorkspace(ws);
      } else {
        await apiRequest(`/contact/${msg.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: next }),
        });
      }
      showToast(`Inquiry marked ${next}.`, { type: 'info' });
      await loadAll();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Could not update message.');
    }
  };

  const navTabs: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'menu', label: 'Menu & Prices', icon: ShoppingBag },
    { key: 'categories', label: 'Categories', icon: FolderOpen },
    { key: 'orders', label: 'Orders', icon: Package },
    { key: 'reviews', label: 'Reviews', icon: Star },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'messages', label: 'Messages', icon: Mail },
  ];

  const filteredOrders =
    orderStatusFilter === 'All'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF8F3] flex flex-col lg:flex-row">
      {/* Manager Sidebar */}
      <aside className="lg:w-64 bg-[#0F281E] text-[#FAF8F3] border-b lg:border-b-0 lg:border-r border-[#1E4434] p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="pb-4 border-b border-[#1E4434]">
            <p className="text-xs font-semibold text-[#C6973F]">
              {isDemoManagerMode ? 'Demo-Only Mode · localStorage' : 'Kitchen Control'}
            </p>
            <h1 className="font-display text-xl font-bold mt-0.5">Manager Portal</h1>
            <p className="text-xs text-[#A3B3AA] truncate mt-1">{user?.fullName}</p>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#C6973F] text-[#0F281E] font-semibold'
                      : 'text-[#D7E0DA] hover:bg-[#163829]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-[#1E4434]">
          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate('home');
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#D7E0DA] hover:bg-[#163829] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-5 sm:p-8 max-w-6xl space-y-6 overflow-x-hidden">
        {bannerError && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 flex items-center justify-between"
          >
            <span>{bannerError}</span>
            <button type="button" onClick={() => setBannerError('')} aria-label="Dismiss error">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading && !dashboard ? (
          <div className="py-16 text-center text-sm text-[#5A6B62]">
            Loading real-time kitchen metrics...
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && dashboard && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F281E]">
                      Kitchen Performance Overview
                    </h2>
                    <p className="text-xs text-[#6B7971] mt-1">
                      Live operational statistics computed directly from FoodieHub records.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddFood}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30]"
                  >
                    <Plus className="w-4 h-4 text-[#C6973F]" />
                    <span>Add Dish</span>
                  </button>
                </div>

                {/* 5 KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-white rounded-xl border border-[#E4DDD0] p-5">
                    <p className="text-xs text-[#6B7971]">Total Orders</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#0F281E] mt-1">
                      {dashboard.metrics.totalOrders}
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-[#E4DDD0] p-5">
                    <p className="text-xs text-[#6B7971]">Total Customers</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#0F281E] mt-1">
                      {dashboard.metrics.totalCustomers}
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-[#E4DDD0] p-5">
                    <p className="text-xs text-[#6B7971]">Total Food Items</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#0F281E] mt-1">
                      {dashboard.metrics.totalFoodItems}
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-[#E4DDD0] p-5">
                    <p className="text-xs text-[#6B7971]">Total Revenue</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#163829] mt-1">
                      ${dashboard.metrics.totalRevenue.toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-[#E4DDD0] p-5">
                    <p className="text-xs text-[#6B7971]">Avg Food Rating</p>
                    <p className="font-mono-tabular text-2xl font-bold text-[#B58428] mt-1">
                      {dashboard.metrics.averageFoodRating > 0
                        ? `${dashboard.metrics.averageFoodRating.toFixed(1)} ★`
                        : '—'}
                    </p>
                  </div>
                </div>

                {/* Low-Stock Alerts (Configured Stock Items Only) */}
                {dashboard.lowStockItems && dashboard.lowStockItems.length > 0 && (
                  <div className="bg-[#FFF9ED] rounded-xl border border-[#E7C98A] p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <AlertTriangle className="w-5 h-5 text-[#9A6B12] shrink-0" />
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#0F281E]">
                            Low-Stock Kitchen Alerts ({dashboard.lowStockItems.length})
                          </h3>
                          <p className="text-xs text-[#6B5422]">
                            Shown only for dishes with inventory tracking enabled that have reached their alert threshold.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('menu')}
                        className="text-xs font-semibold text-[#0F281E] hover:text-[#B58428] underline underline-offset-2"
                      >
                        Manage Stock in Menu
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {dashboard.lowStockItems.map((item) => {
                        const matchedFood = foods.find((f) => f.id === item.id);
                        return (
                          <div
                            key={item.id}
                            className="bg-white rounded-lg border border-[#E4DDD0] p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#0F281E] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs font-mono-tabular text-[#8E5D08] mt-0.5">
                                {item.stockQuantity === 0
                                  ? 'Out of stock'
                                  : `${item.stockQuantity} left`}{' '}
                                · Alert ≤ {item.lowStockThreshold ?? 5}
                              </p>
                            </div>
                            {matchedFood && (
                              <button
                                type="button"
                                onClick={() => openEditFood(matchedFood)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-xs font-semibold hover:bg-[#193F30] shrink-0"
                              >
                                Restock
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4 Analytics Charts */}
                <ManagerCharts
                  dailyOrders={dashboard.charts.dailyOrders}
                  monthlyRevenue={dashboard.charts.monthlyRevenue}
                  popularFoods={dashboard.charts.popularFoods}
                  ratingDistribution={dashboard.charts.ratingDistribution}
                />

                {/* Recent Orders & Recent Reviews */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-[#0F281E]">Recent Orders</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="text-xs font-semibold text-[#B58428] hover:underline"
                      >
                        Manage All
                      </button>
                    </div>
                    <div className="divide-y divide-[#EFE9DC]">
                      {dashboard.recentOrders.map((ord) => (
                        <div key={ord.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                          <div>
                            <p className="font-mono-tabular font-semibold text-[#0F281E]">
                              {ord.orderNumber} · {ord.customerName}
                            </p>
                            <p className="text-xs text-[#6B7971]">
                              {ord.items.length} item{ord.items.length > 1 ? 's' : ''} · {ord.status}
                            </p>
                          </div>
                          <span className="font-mono-tabular font-semibold text-[#0F281E]">
                            ${ord.total.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-[#0F281E]">Recent Reviews</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('reviews')}
                        className="text-xs font-semibold text-[#B58428] hover:underline"
                      >
                        Moderate
                      </button>
                    </div>
                    <div className="divide-y divide-[#EFE9DC]">
                      {dashboard.recentReviews.map((rev) => (
                        <div key={rev.id} className="py-3 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0F281E]">
                              {rev.customerName} · {rev.foodName}
                            </span>
                            <StarRating rating={rev.rating} size="sm" />
                          </div>
                          <p className="text-xs text-[#4A5A52] line-clamp-2">{rev.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MENU & PRICES TAB */}
            {activeTab === 'menu' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#0F281E]">
                      Menu & Price Management
                    </h2>
                    <p className="text-xs text-[#6B7971]">
                      Add dishes, upload custom photography, adjust prices, or toggle seasonal offers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddFood}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30]"
                  >
                    <Plus className="w-4 h-4 text-[#C6973F]" />
                    <span>Add New Dish</span>
                  </button>
                </div>

                {dashboard?.lowStockItems && dashboard.lowStockItems.length > 0 && (
                  <div className="bg-[#FFF9ED] rounded-xl border border-[#E7C98A] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-sm text-[#0F281E]">
                      <AlertTriangle className="w-4 h-4 text-[#9A6B12] shrink-0" />
                      <span>
                        <strong>{dashboard.lowStockItems.length}</strong> tracked{' '}
                        {dashboard.lowStockItems.length === 1 ? 'dish is' : 'dishes are'} running low:{' '}
                        <span className="text-[#6B5422]">
                          {dashboard.lowStockItems
                            .map((i) => `${i.name} (${i.stockQuantity})`)
                            .join(', ')}
                        </span>
                      </span>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-xl border border-[#E4DDD0] overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F4EFE6] text-xs font-semibold text-[#2E4237] border-b border-[#E4DDD0]">
                      <tr>
                        <th className="px-4 py-3">Dish</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Price ($)</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">Rating</th>
                        <th className="px-4 py-3">Availability</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DC]">
                      {foods.map((food) => {
                        const hasStock = typeof food.stockQuantity === 'number';
                        const threshold =
                          typeof food.lowStockThreshold === 'number' ? food.lowStockThreshold : 5;
                        const isLowStock = hasStock && (food.stockQuantity as number) <= threshold;
                        return (
                          <tr key={food.id} className="hover:bg-[#FAF8F3]/60">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <DishImage
                                  src={food.image}
                                  alt={food.name}
                                  className="w-11 h-11 rounded-lg object-cover shrink-0 border border-[#E4DDD0]"
                                />
                                <div>
                                  <p className="font-semibold text-[#0F281E]">{food.name}</p>
                                  <p className="text-xs text-[#6B7971]">
                                    {food.isPopular ? 'Popular' : 'Standard'}
                                    {food.isSpecialOffer ? ` · Offer (-${food.discountPercent}%)` : ''}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-[#4A5A52]">{food.categoryName}</td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                step="0.50"
                                min="1"
                                defaultValue={food.price}
                                onBlur={(e) => handleQuickPriceUpdate(food, e.target.value)}
                                className="w-24 px-2.5 py-1 rounded border border-[#D4CBB8] font-mono-tabular text-xs font-semibold text-[#0F281E] bg-[#FAF8F3]"
                                aria-label={`Price for ${food.name}`}
                              />
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {hasStock ? (
                                <span
                                  className={`font-mono-tabular font-semibold ${
                                    food.stockQuantity === 0
                                      ? 'text-red-700'
                                      : isLowStock
                                        ? 'text-[#9A6B12]'
                                        : 'text-[#163829]'
                                  }`}
                                >
                                  {food.stockQuantity} left · ≤{threshold}
                                </span>
                              ) : (
                                <span className="text-[#8A948E]">Unconfigured</span>
                              )}
                            </td>
                            <td className="px-4 py-3 font-mono-tabular text-xs text-[#0F281E]">
                              {food.avgRating > 0 ? `${food.avgRating.toFixed(1)} (${food.reviewCount})` : '—'}
                            </td>
                            <td className="px-4 py-3 text-xs font-medium">
                              <button
                                type="button"
                                onClick={() => handleToggleAvailability(food)}
                                aria-pressed={food.isAvailable}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors ${
                                  food.isAvailable
                                    ? 'bg-[#E9F2EC] border-[#C8DEC9] text-[#163829] hover:bg-[#DCEBDF]'
                                    : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
                                }`}
                              >
                                <span>{food.isAvailable ? 'Available' : 'Unavailable'}</span>
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openEditFood(food)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium text-[#0F281E] hover:bg-[#EFE9DC] mr-1"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteFood(food.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CATEGORIES TAB */}
            {activeTab === 'categories' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveCategory}
                  className="lg:col-span-4 bg-white rounded-xl border border-[#E4DDD0] p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold text-[#0F281E]">
                    {editingCat ? `Edit "${editingCat.name}"` : 'Add Category'}
                  </h2>
                  <div>
                    <label htmlFor="cat-name" className="block text-xs font-semibold text-[#2E4237] mb-1">
                      Category Name
                    </label>
                    <input
                      id="cat-name"
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Wood-Fired Bowls"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cat-desc" className="block text-xs font-semibold text-[#2E4237] mb-1">
                      Description
                    </label>
                    <textarea
                      id="cat-desc"
                      rows={3}
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      placeholder="Brief culinary note..."
                      className="w-full px-3.5 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm text-[#0F281E]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 px-4 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30]"
                    >
                      {editingCat ? 'Update Category' : 'Create Category'}
                    </button>
                    {editingCat && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCat(null);
                          setCatName('');
                          setCatDesc('');
                        }}
                        className="px-3 py-2.5 rounded-lg border border-[#D4CBB8] text-sm"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="lg:col-span-8 bg-white rounded-xl border border-[#E4DDD0] divide-y divide-[#EFE9DC]">
                  {categories.map((cat) => (
                    <div key={cat.id} className="p-5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-display text-lg font-bold text-[#0F281E]">
                          {cat.name}{' '}
                          <span className="font-mono-tabular text-xs font-normal text-[#6B7971]">
                            · {cat.itemCount ?? 0} dishes
                          </span>
                        </p>
                        <p className="text-xs text-[#5A6B62] mt-0.5">{cat.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCat(cat);
                            setCatName(cat.name);
                            setCatDesc(cat.description);
                          }}
                          className="px-3 py-1.5 rounded border border-[#D4CBB8] text-xs font-medium text-[#0F281E] hover:bg-[#F4EFE6]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="px-3 py-1.5 rounded border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold text-[#0F281E]">
                    Order Queue & Status Controls
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {['All', ...ORDER_STATUS_OPTIONS].map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setOrderStatusFilter(status)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          orderStatusFilter === status
                            ? 'bg-[#0F281E] text-[#FAF8F3]'
                            : 'bg-white border border-[#E4DDD0] text-[#4A5A52] hover:bg-[#F4EFE6]'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-xl border border-[#E4DDD0] p-10 text-center text-sm text-[#5A6B62]">
                      No orders match the "{orderStatusFilter}" filter right now.
                    </div>
                  ) : (
                    filteredOrders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white rounded-xl border border-[#E4DDD0] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-mono-tabular font-bold text-[#0F281E]">
                              {order.orderNumber}
                            </span>
                            <span className="text-[#6B7971]">·</span>
                            <span className="font-semibold text-[#0F281E]">{order.customerName}</span>
                            <span className="text-xs text-[#6B7971]">({order.customerPhone})</span>
                          </div>
                          <p className="text-xs text-[#4A5A52]">
                            {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                          </p>
                          <p className="text-xs text-[#6B7971]">
                            Address: {order.deliveryAddress}
                            {order.couponCode ? ` · Promo ${order.couponCode}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right">
                            <p className="font-mono-tabular text-base font-bold text-[#0F281E]">
                              ${order.total.toFixed(2)}
                            </p>
                            <p className="text-[11px] text-[#6B7971]">{order.paymentMethod}</p>
                          </div>

                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            aria-label={`Update status for order ${order.orderNumber}`}
                            className="px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-xs font-semibold text-[#0F281E] focus:outline-none focus:ring-2 focus:ring-[#C6973F]"
                          >
                            {ORDER_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl font-bold text-[#0F281E]">
                  Customer Ratings & Moderation
                </h2>
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white rounded-xl border border-[#E4DDD0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-semibold text-[#0F281E]">{rev.customerName}</span>
                          <span className="text-[#6B7971]">·</span>
                          <span className="text-[#4A5A52]">{rev.foodName}</span>
                          <span className="text-[#6B7971]">·</span>
                          <span
                            className={`text-xs font-semibold ${
                              rev.status === 'published' ? 'text-[#163829]' : 'text-amber-700'
                            }`}
                          >
                            {rev.status === 'published' ? 'Published' : 'Hidden'}
                          </span>
                        </div>
                        <StarRating rating={rev.rating} size="sm" />
                        <p className="text-sm text-[#2E4237]">{rev.comment}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleModerateReview(rev)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4CBB8] text-xs font-medium text-[#0F281E] hover:bg-[#F4EFE6]"
                        >
                          {rev.status === 'published' ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Publish</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CUSTOMERS TAB */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl font-bold text-[#0F281E]">
                  Customer Directory
                </h2>
                <div className="bg-white rounded-xl border border-[#E4DDD0] overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F4EFE6] text-xs font-semibold text-[#2E4237] border-b border-[#E4DDD0]">
                      <tr>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3 text-right">Orders</th>
                        <th className="px-4 py-3 text-right">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DC]">
                      {customers.map((cust) => (
                        <tr key={cust.id} className="hover:bg-[#FAF8F3]/60">
                          <td className="px-4 py-3 font-semibold text-[#0F281E]">
                            {cust.fullName}
                          </td>
                          <td className="px-4 py-3 text-[#4A5A52]">{cust.email}</td>
                          <td className="px-4 py-3 font-mono-tabular text-xs text-[#4A5A52]">
                            {cust.phone}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-[#0F281E]">
                            {cust.orderCount}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-[#163829]">
                            ${cust.totalSpent.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MESSAGES TAB */}
            {activeTab === 'messages' && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl font-bold text-[#0F281E]">
                  Contact Form Inquiries
                </h2>
                <div className="space-y-4">
                  {messages.length === 0 ? (
                    <p className="text-sm text-[#5A6B62]">No contact inquiries yet.</p>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className="bg-white rounded-xl border border-[#E4DDD0] p-5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-[#0F281E]">{msg.subject}</h3>
                            <p className="text-xs text-[#6B7971]">
                              {msg.name} · {msg.email} {msg.phone ? `· ${msg.phone}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleMessageStatus(msg)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              msg.status === 'resolved'
                                ? 'bg-[#E9F2EC] text-[#163829]'
                                : 'bg-[#F8F0DF] text-[#7B5814]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{msg.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}</span>
                          </button>
                        </div>
                        <p className="text-sm text-[#2E4237] leading-relaxed">{msg.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Add / Edit Food Modal */}
      {foodModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="food-modal-title"
        >
          <div
            className="fixed inset-0 bg-[#0F281E]/60 backdrop-blur-xs"
            onClick={() => setFoodModalOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSaveFood}
            className="relative z-10 w-full max-w-xl bg-[#FAF8F3] rounded-2xl border border-[#E4DDD0] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E4DDD0]">
              <h3 id="food-modal-title" className="font-display text-2xl font-bold text-[#0F281E]">
                {editingFood ? `Edit ${editingFood.name}` : 'Add New Menu Dish'}
              </h3>
              <button
                type="button"
                onClick={() => setFoodModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#EFE9DC]"
                aria-label="Close dish modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#2E4237] mb-1">
                  Dish Name
                </label>
                <input
                  type="text"
                  required
                  value={foodForm.name}
                  onChange={(e) => setFoodForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#D4CBB8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E4237] mb-1">
                  Category
                </label>
                <select
                  value={foodForm.categoryId}
                  onChange={(e) => setFoodForm((f) => ({ ...f, categoryId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#D4CBB8] text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2E4237] mb-1">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={foodForm.description}
                onChange={(e) => setFoodForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#D4CBB8] text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#2E4237] mb-1">
                  Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  required
                  value={foodForm.price}
                  onChange={(e) => setFoodForm((f) => ({ ...f, price: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#D4CBB8] text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E4237] mb-1">
                  Prep (mins)
                </label>
                <input
                  type="number"
                  min="5"
                  max="120"
                  value={foodForm.prepTimeMinutes}
                  onChange={(e) =>
                    setFoodForm((f) => ({ ...f, prepTimeMinutes: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#D4CBB8] text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2E4237] mb-1">
                  Tag
                </label>
                <input
                  type="text"
                  value={foodForm.dietaryTag}
                  onChange={(e) => setFoodForm((f) => ({ ...f, dietaryTag: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#D4CBB8] text-sm"
                />
              </div>
            </div>

            {/* Optional Stock & Low-Stock Threshold */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white rounded-xl border border-[#E4DDD0] p-3.5">
              <div>
                <label htmlFor="dish-stock" className="block text-xs font-semibold text-[#2E4237] mb-1">
                  Stock Quantity (Optional)
                </label>
                <input
                  id="dish-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={foodForm.stockQuantity}
                  onChange={(e) => setFoodForm((f) => ({ ...f, stockQuantity: e.target.value }))}
                  placeholder="Leave blank if untracked"
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label htmlFor="dish-threshold" className="block text-xs font-semibold text-[#2E4237] mb-1">
                  Low-Stock Alert Threshold
                </label>
                <input
                  id="dish-threshold"
                  type="number"
                  min="0"
                  step="1"
                  disabled={foodForm.stockQuantity.trim() === ''}
                  value={foodForm.lowStockThreshold}
                  onChange={(e) =>
                    setFoodForm((f) => ({ ...f, lowStockThreshold: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#D4CBB8] text-sm font-mono-tabular disabled:opacity-50"
                />
              </div>
              <p className="sm:col-span-2 text-[11px] text-[#6B7971]">
                Low-stock alerts only appear for dishes with a configured stock quantity.
              </p>
            </div>

            {/* Image Upload & Presets */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#2E4237]">
                Dish Image (Upload or Select Gallery)
              </label>
              <div className="flex items-center gap-3">
                <DishImage
                  src={foodForm.image}
                  alt="Preview"
                  className="w-16 h-12 rounded-lg object-cover border border-[#D4CBB8] shrink-0"
                />
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#D4CBB8] text-xs font-semibold text-[#0F281E] cursor-pointer hover:bg-[#F4EFE6]">
                  <Upload className="w-3.5 h-3.5 text-[#C6973F]" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Image File'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <select
                  value={
                    GALLERY_PRESETS.some((p) => p.url === foodForm.image)
                      ? foodForm.image
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      setFoodForm((f) => ({ ...f, image: e.target.value }));
                    }
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#D4CBB8] text-xs"
                >
                  <option value="">Or pick studio photo...</option>
                  {GALLERY_PRESETS.map((p) => (
                    <option key={p.url} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
              <label className="flex items-center gap-2 font-medium text-[#0F281E]">
                <input
                  type="checkbox"
                  checked={foodForm.isAvailable}
                  onChange={(e) =>
                    setFoodForm((f) => ({ ...f, isAvailable: e.target.checked }))
                  }
                />
                Available
              </label>
              <label className="flex items-center gap-2 font-medium text-[#0F281E]">
                <input
                  type="checkbox"
                  checked={foodForm.isPopular}
                  onChange={(e) =>
                    setFoodForm((f) => ({ ...f, isPopular: e.target.checked }))
                  }
                />
                Popular Dish
              </label>
              <label className="flex items-center gap-2 font-medium text-[#0F281E]">
                <input
                  type="checkbox"
                  checked={foodForm.isSpecialOffer}
                  onChange={(e) =>
                    setFoodForm((f) => ({ ...f, isSpecialOffer: e.target.checked }))
                  }
                />
                Special Offer
              </label>
              {foodForm.isSpecialOffer && (
                <div className="flex items-center gap-1.5">
                  <span>% Off:</span>
                  <input
                    type="number"
                    min="5"
                    max="70"
                    value={foodForm.discountPercent}
                    onChange={(e) =>
                      setFoodForm((f) => ({ ...f, discountPercent: e.target.value }))
                    }
                    className="w-16 px-2 py-1 rounded bg-white border border-[#D4CBB8] font-mono-tabular"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E4DDD0]">
              <button
                type="button"
                onClick={() => setFoodModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#D4CBB8] text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingFood}
                className="px-5 py-2 rounded-lg bg-[#0F281E] text-[#FAF8F3] text-sm font-semibold hover:bg-[#193F30] disabled:opacity-60"
              >
                {savingFood ? 'Saving...' : editingFood ? 'Save Changes' : 'Create Dish'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
