import { Router } from 'express';
import {
  getManagerStatus,
  getMe,
  login,
  managerLogin,
  setupFirstManager,
  signup,
  updateProfile,
} from '../controllers/authController.ts';
import {
  addToCart,
  clearCart,
  getCart,
  mergeCart,
  removeFromCart,
  updateCartItem,
} from '../controllers/cartController.ts';
import {
  listContactMessages,
  submitContactMessage,
  updateContactStatus,
} from '../controllers/contactController.ts';
import {
  createCategory,
  createFood,
  deleteCategory,
  deleteFood,
  getFoodById,
  listCategories,
  listFoods,
  updateCategory,
  updateFood,
  uploadFoodImage,
} from '../controllers/foodController.ts';
import { getDashboardStats, listCustomers } from '../controllers/managerController.ts';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  listAllOrders,
  listCoupons,
  updateOrderStatus,
  validateCoupon,
} from '../controllers/orderController.ts';
import {
  createReview,
  deleteReview,
  getEligibleReviewItems,
  listReviews,
  moderateReview,
} from '../controllers/reviewController.ts';
import {
  getWishlist,
  mergeWishlist,
  toggleWishlistItem,
} from '../controllers/wishlistController.ts';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth.ts';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'foodiehub-api' });
});

// Authentication & Profile
router.post('/auth/signup', signup);
router.post('/auth/login', login);
router.get('/auth/me', authenticate, getMe);
router.patch('/auth/profile', authenticate, updateProfile);

// Manager Auth & First-Run Bootstrap
router.get('/auth/manager/status', getManagerStatus);
router.post('/auth/manager/setup', setupFirstManager);
router.post('/auth/manager/login', managerLogin);

// Categories & Food Menu (Public Read, Manager Write)
router.get('/categories', listCategories);
router.post('/categories', authenticate, requireRole('manager'), createCategory);
router.patch('/categories/:id', authenticate, requireRole('manager'), updateCategory);
router.delete('/categories/:id', authenticate, requireRole('manager'), deleteCategory);

router.get('/foods', listFoods);
router.get('/foods/:id', getFoodById);
router.post('/foods', authenticate, requireRole('manager'), createFood);
router.patch('/foods/:id', authenticate, requireRole('manager'), updateFood);
router.delete('/foods/:id', authenticate, requireRole('manager'), deleteFood);
router.post('/foods/upload-image', authenticate, requireRole('manager'), uploadFoodImage);

// Cart (Authenticated Customer)
router.get('/cart', authenticate, getCart);
router.post('/cart/items', authenticate, addToCart);
router.post('/cart/merge', authenticate, mergeCart);
router.patch('/cart/items/:foodId', authenticate, updateCartItem);
router.delete('/cart/items/:foodId', authenticate, removeFromCart);
router.delete('/cart', authenticate, clearCart);

// Wishlist (Authenticated Customer)
router.get('/wishlist', authenticate, getWishlist);
router.post('/wishlist/merge', authenticate, mergeWishlist);
router.post('/wishlist/:foodId', authenticate, toggleWishlistItem);

// Coupons & Orders
router.get('/coupons', listCoupons);
router.post('/coupons/validate', validateCoupon);
router.post('/orders', authenticate, createOrder);
router.get('/orders/my', authenticate, getMyOrders);
router.get('/orders/:id', authenticate, getOrderById);
router.get('/orders', authenticate, requireRole('manager'), listAllOrders);
router.patch('/orders/:id/status', authenticate, requireRole('manager'), updateOrderStatus);

// Reviews & Ratings
router.get('/reviews', optionalAuthenticate, listReviews);
router.get('/reviews/eligible', authenticate, getEligibleReviewItems);
router.post('/reviews', authenticate, createReview);
router.patch('/reviews/:id/moderate', authenticate, requireRole('manager'), moderateReview);
router.delete('/reviews/:id', authenticate, requireRole('manager'), deleteReview);

// Contact Messages
router.post('/contact', submitContactMessage);
router.get('/contact', authenticate, requireRole('manager'), listContactMessages);
router.patch('/contact/:id', authenticate, requireRole('manager'), updateContactStatus);

// Manager Dashboard Analytics & Customers
router.get('/manager/dashboard', authenticate, requireRole('manager'), getDashboardStats);
router.get('/manager/customers', authenticate, requireRole('manager'), listCustomers);

export default router;
