import type { Request, Response } from 'express';
import { getStore } from '../db/store.ts';

export function getDashboardStats(_req: Request, res: Response): void {
  const store = getStore();

  const activeOrders = store.orders.filter((o) => o.status !== 'Cancelled');
  const totalOrders = store.orders.length;
  const totalCustomers = store.users.filter((u) => u.role === 'customer').length;
  const totalFoodItems = store.foods.length;
  const totalRevenue =
    Math.round(activeOrders.reduce((sum, o) => sum + o.total, 0) * 100) / 100;

  const publishedReviews = store.reviews.filter((r) => r.status === 'published');
  const averageFoodRating =
    publishedReviews.length > 0
      ? Math.round(
          (publishedReviews.reduce((sum, r) => sum + r.rating, 0) / publishedReviews.length) * 10,
        ) / 10
      : 0;

  const recentOrders = [...store.orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const recentReviews = [...store.reviews]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Daily orders over the last 7 days
  const dailyOrders: { label: string; orders: number; revenue: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayKey = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayOrders = activeOrders.filter((o) => o.createdAt.slice(0, 10) === dayKey);
    dailyOrders.push({
      label,
      orders: dayOrders.length,
      revenue: Math.round(dayOrders.reduce((s, o) => s + o.total, 0) * 100) / 100,
    });
  }

  // Monthly revenue over the last 6 months
  const monthlyRevenue: { label: string; revenue: number; orders: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthPrefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    const monthOrders = activeOrders.filter((o) => o.createdAt.slice(0, 7) === monthPrefix);
    monthlyRevenue.push({
      label,
      revenue: Math.round(monthOrders.reduce((s, o) => s + o.total, 0) * 100) / 100,
      orders: monthOrders.length,
    });
  }

  // Popular food breakdown by units sold
  const foodSalesMap = new Map<string, { name: string; quantity: number; revenue: number }>();
  for (const order of activeOrders) {
    for (const item of order.items) {
      const current = foodSalesMap.get(item.foodId) || {
        name: item.name,
        quantity: 0,
        revenue: 0,
      };
      current.quantity += item.quantity;
      current.revenue = Math.round((current.revenue + item.price * item.quantity) * 100) / 100;
      foodSalesMap.set(item.foodId, current);
    }
  }
  const popularFoods = Array.from(foodSalesMap.values())
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
    .slice(0, 5);

  // Customer rating distribution (5 down to 1 stars)
  const ratingDistribution = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: publishedReviews.filter((r) => r.rating === stars).length,
  }));

  // Low-stock alerts ONLY for items where stock is configured
  const lowStockItems = store.foods
    .filter((f) => {
      if (f.stockQuantity === null || f.stockQuantity === undefined) return false;
      const threshold = f.lowStockThreshold ?? 5;
      return f.stockQuantity <= threshold;
    })
    .sort((a, b) => (a.stockQuantity ?? 0) - (b.stockQuantity ?? 0));

  res.json({
    metrics: {
      totalOrders,
      totalCustomers,
      totalFoodItems,
      totalRevenue,
      averageFoodRating,
      totalReviews: publishedReviews.length,
    },
    lowStockItems,
    recentOrders,
    recentReviews,
    charts: {
      dailyOrders,
      monthlyRevenue,
      popularFoods,
      ratingDistribution,
    },
  });
}

export function listCustomers(_req: Request, res: Response): void {
  const store = getStore();
  const customers = store.users
    .filter((u) => u.role === 'customer')
    .map((u) => {
      const userOrders = store.orders.filter((o) => o.userId === u.id);
      const activeUserOrders = userOrders.filter((o) => o.status !== 'Cancelled');
      const totalSpent =
        Math.round(activeUserOrders.reduce((sum, o) => sum + o.total, 0) * 100) / 100;
      const latestOrder = [...userOrders].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )[0];

      return {
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        createdAt: u.createdAt,
        orderCount: userOrders.length,
        totalSpent,
        lastOrderAt: latestOrder?.createdAt || null,
        registeredAccount: Boolean(u.passwordHash),
      };
    })
    .sort((a, b) => b.totalSpent - a.totalSpent || b.orderCount - a.orderCount);

  res.json({ customers });
}
