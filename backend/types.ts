export type UserRole = 'customer' | 'manager';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface SafeUser {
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
  createdAt: string;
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

export type OrderStatus =
  | 'Placed'
  | 'Preparing'
  | 'Ready'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

export interface OrderItem {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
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

export interface CartRecord {
  userId: string;
  items: { foodId: string; quantity: number }[];
  updatedAt: string;
}

export interface WishlistRecord {
  userId: string;
  foodIds: string[];
  updatedAt: string;
}

export interface DatabaseStore {
  users: User[];
  categories: Category[];
  foods: FoodItem[];
  orders: Order[];
  reviews: Review[];
  contactMessages: ContactMessage[];
  carts: CartRecord[];
  coupons: Coupon[];
  wishlists: WishlistRecord[];
}
