import type {
  Category,
  ContactMessage,
  CustomerSummary,
  FoodItem,
  ManagerDashboardData,
  Order,
  OrderStatus,
  Review,
  User,
} from '../types';

const DEMO_ACCOUNT_KEY = 'foodiehub_demo_manager_account';
const DEMO_SESSION_KEY = 'foodiehub_demo_manager_session';
const DEMO_WORKSPACE_KEY = 'foodiehub_demo_manager_workspace';

interface DemoStoredAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  createdAt: string;
}

interface DemoWorkspaceState {
  categories: Category[];
  foods: FoodItem[];
  orders: Order[];
  reviews: Review[];
  customers: CustomerSummary[];
  messages: ContactMessage[];
}

function createInitialDemoWorkspace(): DemoWorkspaceState {
  const now = new Date().toISOString();
  const categories: Category[] = [
    { id: 'cat-starters', name: 'Starters', slug: 'starters', description: 'Crisp small plates and hearth-roasted bites.', displayOrder: 1 },
    { id: 'cat-pizza', name: 'Pizza', slug: 'pizza', description: '72-hour fermented sourdough pies.', displayOrder: 2 },
    { id: 'cat-burgers', name: 'Burgers', slug: 'burgers', description: 'Dry-aged Wagyu patties on brioche.', displayOrder: 3 },
    { id: 'cat-biryani', name: 'Biryani', slug: 'biryani', description: 'Copper-pot saffron basmati biryani.', displayOrder: 4 },
    { id: 'cat-indian', name: 'Indian Food', slug: 'indian-food', description: 'Velvety spice-roasted curries and naan.', displayOrder: 5 },
    { id: 'cat-desserts', name: 'Desserts', slug: 'desserts', description: 'Artisanal chocolate fondants and gelato.', displayOrder: 6 },
    { id: 'cat-drinks', name: 'Drinks', slug: 'drinks', description: 'Botanical infusions and craft coolers.', displayOrder: 7 },
  ];

  const foods: FoodItem[] = [
    {
      id: 'food-burrata-margherita',
      name: 'Truffle Burrata Margherita',
      description: 'San Marzano tomatoes, creamy Pugliese burrata, torn sweet basil, and Tuscan olive oil on blistered sourdough.',
      price: 21.0,
      categoryId: 'cat-pizza',
      categoryName: 'Pizza',
      image: '/src/assets/images/dish_artisan_pizza_1796997685296.jpg',
      isPopular: true,
      isSpecialOffer: true,
      discountPercent: 15,
      isAvailable: true,
      prepTimeMinutes: 18,
      dietaryTag: 'Vegetarian',
      stockQuantity: 4,
      lowStockThreshold: 6,
      avgRating: 5.0,
      reviewCount: 1,
      createdAt: now,
    },
    {
      id: 'food-wagyu-smash',
      name: 'Double Wagyu Brioche Burger',
      description: 'Twin seared Wagyu patties, 18-month aged cheddar, caramelized onions, and rosemary truffle fries.',
      price: 23.0,
      categoryId: 'cat-burgers',
      categoryName: 'Burgers',
      image: '/src/assets/images/dish_gourmet_burger_1796997686313.jpg',
      isPopular: true,
      isSpecialOffer: false,
      discountPercent: 0,
      isAvailable: true,
      prepTimeMinutes: 16,
      dietaryTag: 'Chef Signature',
      stockQuantity: 3,
      lowStockThreshold: 5,
      avgRating: 5.0,
      reviewCount: 1,
      createdAt: now,
    },
    {
      id: 'food-hyderabadi-biryani',
      name: 'Royal Saffron Chicken Dum Biryani',
      description: 'Aged basmati steamed under pastry with saffron milk, caramelized shallots, mint, and heritage spices.',
      price: 24.0,
      categoryId: 'cat-biryani',
      categoryName: 'Biryani',
      image: '/src/assets/images/dish_royal_biryani_1796997687738.jpg',
      isPopular: true,
      isSpecialOffer: true,
      discountPercent: 15,
      isAvailable: true,
      prepTimeMinutes: 25,
      dietaryTag: 'Gluten Free',
      stockQuantity: 12,
      lowStockThreshold: 5,
      avgRating: 5.0,
      reviewCount: 1,
      createdAt: now,
    },
    {
      id: 'food-molten-gold-fondant',
      name: '24k Gold Molten Dark Chocolate Fondant',
      description: 'Warm 70% Valrhona cake with edible gold leaf, crushed raspberries, and Madagascar vanilla gelato.',
      price: 14.0,
      categoryId: 'cat-desserts',
      categoryName: 'Desserts',
      image: '/src/assets/images/dish_dessert_drink_1796997686675.jpg',
      isPopular: true,
      isSpecialOffer: false,
      discountPercent: 0,
      isAvailable: true,
      prepTimeMinutes: 14,
      dietaryTag: 'Vegetarian',
      stockQuantity: null,
      lowStockThreshold: null,
      avgRating: 5.0,
      reviewCount: 1,
      createdAt: now,
    },
  ];

  const orders: Order[] = [
    {
      id: 'demo-ord-1',
      orderNumber: 'FH-1046',
      userId: 'demo-cust-1',
      customerName: 'Claire Moreau',
      customerEmail: 'claire.moreau@example.com',
      customerPhone: '+1 (415) 555-0194',
      deliveryAddress: '880 Sutter Street, Floor 5, San Francisco, CA',
      deliveryNotes: 'Call upon arrival.',
      items: [
        { foodId: 'food-hyderabadi-biryani', name: 'Royal Saffron Chicken Dum Biryani', price: 24.0, quantity: 1, image: '/src/assets/images/dish_royal_biryani_1796997687738.jpg' },
        { foodId: 'food-molten-gold-fondant', name: '24k Gold Molten Dark Chocolate Fondant', price: 14.0, quantity: 2, image: '/src/assets/images/dish_dessert_drink_1796997686675.jpg' },
      ],
      subtotal: 52.0,
      deliveryFee: 0,
      total: 52.0,
      paymentMethod: 'Cash on Delivery',
      status: 'Preparing',
      statusHistory: [{ status: 'Preparing', timestamp: now }],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-ord-2',
      orderNumber: 'FH-1045',
      userId: 'demo-cust-2',
      customerName: 'Arjun Mehta',
      customerEmail: 'arjun.mehta@example.com',
      customerPhone: '+1 (415) 555-0188',
      deliveryAddress: '215 Valencia Street, Apt 302, San Francisco, CA',
      deliveryNotes: '',
      items: [
        { foodId: 'food-wagyu-smash', name: 'Double Wagyu Brioche Burger', price: 23.0, quantity: 1, image: '/src/assets/images/dish_gourmet_burger_1796997686313.jpg' },
        { foodId: 'food-burrata-margherita', name: 'Truffle Burrata Margherita', price: 21.0, quantity: 1, image: '/src/assets/images/dish_artisan_pizza_1796997685296.jpg' },
      ],
      subtotal: 44.0,
      deliveryFee: 4.99,
      total: 48.99,
      paymentMethod: 'Cash on Delivery',
      status: 'Delivered',
      statusHistory: [{ status: 'Delivered', timestamp: now }],
      createdAt: now,
      updatedAt: now,
    },
  ];

  const reviews: Review[] = [
    {
      id: 'demo-rev-1',
      foodId: 'food-hyderabadi-biryani',
      foodName: 'Royal Saffron Chicken Dum Biryani',
      orderId: 'demo-ord-1',
      userId: 'demo-cust-2',
      customerName: 'Arjun Mehta',
      rating: 5,
      comment: 'The copper handi arrived piping hot and fragrant with real saffron and crispy shallots.',
      status: 'published',
      createdAt: now,
    },
    {
      id: 'demo-rev-2',
      foodId: 'food-burrata-margherita',
      foodName: 'Truffle Burrata Margherita',
      orderId: 'demo-ord-2',
      userId: 'demo-cust-1',
      customerName: 'Elena Vance',
      rating: 5,
      comment: 'Wood-fired crust has an airy blistered char and creamy burrata.',
      status: 'published',
      createdAt: now,
    },
  ];

  const customers: CustomerSummary[] = [
    {
      id: 'demo-cust-1',
      fullName: 'Claire Moreau',
      email: 'claire.moreau@example.com',
      phone: '+1 (415) 555-0194',
      createdAt: now,
      orderCount: 1,
      totalSpent: 52.0,
      lastOrderAt: now,
      registeredAccount: true,
    },
    {
      id: 'demo-cust-2',
      fullName: 'Arjun Mehta',
      email: 'arjun.mehta@example.com',
      phone: '+1 (415) 555-0188',
      createdAt: now,
      orderCount: 1,
      totalSpent: 48.99,
      lastOrderAt: now,
      registeredAccount: true,
    },
  ];

  const messages: ContactMessage[] = [
    {
      id: 'demo-msg-1',
      name: 'Marcus Sterling',
      email: 'm.sterling@example.com',
      phone: '+1 (415) 555-0130',
      subject: 'Private Anniversary Dining Inquiry',
      message: 'Looking to reserve a private table for 10 guests next Friday evening.',
      status: 'new',
      createdAt: now,
    },
  ];

  return { categories, foods, orders, reviews, customers, messages };
}

export function getDemoManagerAccountExists(): boolean {
  try {
    return Boolean(localStorage.getItem(DEMO_ACCOUNT_KEY));
  } catch {
    return false;
  }
}

export function getDemoManagerSession(): User | null {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    return parsed && parsed.role === 'manager' ? parsed : null;
  } catch {
    return null;
  }
}

export function clearDemoManagerSession(): void {
  try {
    localStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function registerDemoManager(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}): User {
  if (!input.fullName.trim()) {
    throw new Error('Manager full name is required.');
  }
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid manager email address.');
  }
  if (input.password.length < 8) {
    throw new Error('Manager password must be at least 8 characters.');
  }
  if (input.password !== input.confirmPassword) {
    throw new Error('Passwords do not match.');
  }

  const account: DemoStoredAccount = {
    id: `demo-mgr-${Date.now()}`,
    fullName: input.fullName.trim(),
    email,
    phone: input.phone.trim() || '+1 (415) 555-0100',
    password: input.password,
    createdAt: new Date().toISOString(),
  };

  localStorage.setItem(DEMO_ACCOUNT_KEY, JSON.stringify(account));
  const safeUser: User = {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    phone: account.phone,
    role: 'manager',
    createdAt: account.createdAt,
  };
  localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export function loginDemoManager(emailInput: string, passwordInput: string): User {
  const email = emailInput.trim().toLowerCase();
  if (!email || !passwordInput) {
    throw new Error('Please enter both your manager email and password.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }

  const raw = localStorage.getItem(DEMO_ACCOUNT_KEY);
  if (!raw) {
    throw new Error(
      'No demo manager account has been created in this browser yet. Create one first or use Quick Demo Access.',
    );
  }

  const stored = JSON.parse(raw) as DemoStoredAccount;
  if (stored.email.toLowerCase() !== email) {
    throw new Error('No demo manager account matches that email address.');
  }
  if (stored.password !== passwordInput) {
    throw new Error('Incorrect password. Please check your credentials and try again.');
  }

  const safeUser: User = {
    id: stored.id,
    fullName: stored.fullName,
    email: stored.email,
    phone: stored.phone,
    role: 'manager',
    createdAt: stored.createdAt,
  };
  localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export function enterQuickDemoManager(): User {
  const safeUser: User = {
    id: 'demo-mgr-preview',
    fullName: 'Demo Kitchen Manager',
    email: 'demo@foodiehub.local',
    phone: '+1 (415) 555-0100',
    role: 'manager',
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(safeUser));
  return safeUser;
}

function normalizeLegacyDemoStatus(status: string): OrderStatus {
  if (status === 'Pending' || status === 'Confirmed') return 'Placed';
  if (status === 'Out for Delivery') return 'Ready';
  if (
    status === 'Placed' ||
    status === 'Preparing' ||
    status === 'Ready' ||
    status === 'Delivered' ||
    status === 'Cancelled'
  ) {
    return status;
  }
  return 'Placed';
}

export function getDemoWorkspace(): DemoWorkspaceState {
  try {
    const raw = localStorage.getItem(DEMO_WORKSPACE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoWorkspaceState;
      let changed = false;

      if (Array.isArray(parsed.orders)) {
        for (const ord of parsed.orders) {
          const normalized = normalizeLegacyDemoStatus(ord.status);
          if (normalized !== ord.status) {
            ord.status = normalized;
            changed = true;
          }
          if (Array.isArray(ord.statusHistory)) {
            for (const step of ord.statusHistory) {
              const normStep = normalizeLegacyDemoStatus(step.status);
              if (normStep !== step.status) {
                step.status = normStep;
                changed = true;
              }
            }
          }
        }
      }

      if (
        Array.isArray(parsed.foods) &&
        !parsed.foods.some((f) => typeof f.stockQuantity === 'number')
      ) {
        const defaults: Record<string, { stockQuantity: number; lowStockThreshold: number }> = {
          'food-burrata-margherita': { stockQuantity: 4, lowStockThreshold: 6 },
          'food-wagyu-smash': { stockQuantity: 3, lowStockThreshold: 5 },
          'food-hyderabadi-biryani': { stockQuantity: 12, lowStockThreshold: 5 },
        };
        for (const food of parsed.foods) {
          const cfg = defaults[food.id];
          if (cfg) {
            food.stockQuantity = cfg.stockQuantity;
            food.lowStockThreshold = cfg.lowStockThreshold;
            changed = true;
          }
        }
      }

      if (changed) {
        localStorage.setItem(DEMO_WORKSPACE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    }
  } catch {
    // fallback to seed
  }
  const initial = createInitialDemoWorkspace();
  localStorage.setItem(DEMO_WORKSPACE_KEY, JSON.stringify(initial));
  return initial;
}

export function saveDemoWorkspace(state: DemoWorkspaceState): void {
  localStorage.setItem(DEMO_WORKSPACE_KEY, JSON.stringify(state));
}

export function buildDemoDashboard(state: DemoWorkspaceState): ManagerDashboardData {
  const activeOrders = state.orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue =
    Math.round(activeOrders.reduce((s, o) => s + o.total, 0) * 100) / 100;
  const publishedReviews = state.reviews.filter((r) => r.status === 'published');
  const averageFoodRating =
    publishedReviews.length > 0
      ? Math.round(
          (publishedReviews.reduce((s, r) => s + r.rating, 0) / publishedReviews.length) * 10,
        ) / 10
      : 0;

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dailyOrders = days.map((label, idx) => ({
    label,
    orders: idx === 6 ? activeOrders.length : (idx % 3) + 1,
    revenue: idx === 6 ? totalRevenue : ((idx % 3) + 1) * 48,
  }));

  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyRevenue = months.map((label, idx) => ({
    label,
    revenue: idx === 5 ? totalRevenue : 180 + idx * 45,
    orders: idx === 5 ? activeOrders.length : 4 + idx,
  }));

  const salesMap = new Map<string, { name: string; quantity: number; revenue: number }>();
  for (const ord of activeOrders) {
    for (const item of ord.items) {
      const curr = salesMap.get(item.foodId) || { name: item.name, quantity: 0, revenue: 0 };
      curr.quantity += item.quantity;
      curr.revenue = Math.round((curr.revenue + item.price * item.quantity) * 100) / 100;
      salesMap.set(item.foodId, curr);
    }
  }

  const lowStockItems = state.foods
    .filter((f) => typeof f.stockQuantity === 'number')
    .filter((f) => {
      const threshold = typeof f.lowStockThreshold === 'number' ? f.lowStockThreshold : 5;
      return (f.stockQuantity as number) <= threshold;
    })
    .sort((a, b) => (a.stockQuantity as number) - (b.stockQuantity as number));

  return {
    metrics: {
      totalOrders: state.orders.length,
      totalCustomers: state.customers.length,
      totalFoodItems: state.foods.length,
      totalRevenue,
      averageFoodRating,
      totalReviews: publishedReviews.length,
    },
    lowStockItems,
    recentOrders: state.orders.slice(0, 6),
    recentReviews: state.reviews.slice(0, 5),
    charts: {
      dailyOrders,
      monthlyRevenue,
      popularFoods: Array.from(salesMap.values()).slice(0, 5),
      ratingDistribution: [5, 4, 3, 2, 1].map((stars) => ({
        stars,
        count: publishedReviews.filter((r) => r.rating === stars).length,
      })),
    },
  };
}

export function updateDemoOrderStatus(orderId: string, status: OrderStatus): void {
  const ws = getDemoWorkspace();
  const order = ws.orders.find((o) => o.id === orderId);
  if (order) {
    order.status = status;
    order.updatedAt = new Date().toISOString();
    order.statusHistory.push({ status, timestamp: order.updatedAt });
    saveDemoWorkspace(ws);
  }
}
