export type UserRole = 'customer' | 'manager';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  itemCount?: number;
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  categoryName: string;
  image: string;
  isPopular: boolean;
  isSpecialOffer: boolean;
  discountPercent: number;
  isAvailable: boolean;
  prepTimeMinutes: number;
  dietaryTag: string;
  stockQuantity?: number | null;
  lowStockThreshold?: number | null;
  avgRating: number;
  reviewCount: number;
  createdAt: string;
}

export interface CartItem {
  foodId: string;
  name: string;
  price: number;
  originalPrice: number;
  image: string;
  categoryName: string;
  quantity: number;
}

export type OrderStatus =
  | 'Placed'
  | 'Preparing'
  | 'Ready'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  reviewed?: boolean;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryNotes: string;
  items: OrderItem[];
  subtotal: number;
  couponCode?: string;
  discountAmount?: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'Cash on Delivery';
  status: OrderStatus;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  foodId: string;
  foodName: string;
  orderId: string;
  userId: string;
  customerName: string;
  rating: number;
  comment: string;
  status: 'published' | 'hidden';
  createdAt: string;
}

export interface EligibleReviewItem {
  orderId: string;
  orderNumber: string;
  orderedAt: string;
  orderStatus: string;
  foodId: string;
  foodName: string;
  image: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'resolved';
  createdAt: string;
}

export interface ManagerDashboardData {
  metrics: {
    totalOrders: number;
    totalCustomers: number;
    totalFoodItems: number;
    totalRevenue: number;
    averageFoodRating: number;
    totalReviews: number;
  };
  lowStockItems?: FoodItem[];
  recentOrders: Order[];
  recentReviews: Review[];
  charts: {
    dailyOrders: { label: string; orders: number; revenue: number }[];
    monthlyRevenue: { label: string; revenue: number; orders: number }[];
    popularFoods: { name: string; quantity: number; revenue: number }[];
    ratingDistribution: { stars: number; count: number }[];
  };
}

export interface CustomerSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  registeredAccount: boolean;
}

export type AppRoute =
  | 'home'
  | 'menu'
  | 'about'
  | 'reviews'
  | 'contact'
  | 'login'
  | 'signup'
  | 'account'
  | 'checkout'
  | 'manager-login'
  | 'manager-dashboard';
