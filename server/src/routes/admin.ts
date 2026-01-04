/**
 * Admin routes: view orders, users, discounts, stats.
 * Requires admin role.
 */

import { Router, Request, Response } from 'express';
import { store } from '../store';
import { authenticate, requireAdmin } from '../middleware/auth';
import { AdminStats, UserWithStats } from '../types';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

/**
 * GET /api/admin/stats
 * Get overall statistics.
 */
router.get('/stats', (_req: Request, res: Response): void => {
  const orders = Array.from(store.orders.values());
  const completedOrders = orders.filter((o) => o.status === 'completed');
  const discounts = Array.from(store.discountCodes.values());

  const stats: AdminStats = {
    totalOrders: completedOrders.length,
    totalRevenue: completedOrders.reduce((sum, o) => sum + o.total, 0),
    totalDiscountAmount: completedOrders.reduce((sum, o) => sum + o.discount, 0),
    activeDiscountCodes: discounts.filter((d) => !d.used).length,
    usedDiscountCodes: discounts.filter((d) => d.used).length,
  };

  res.json(stats);
});

/**
 * GET /api/admin/orders
 * Get all orders with optional filters.
 */
router.get('/orders', (req: Request, res: Response): void => {
  const { status, userId } = req.query;

  let orders = Array.from(store.orders.values());

  // Filter by status
  if (status && typeof status === 'string') {
    orders = orders.filter((o) => o.status === status);
  }

  // Filter by user
  if (userId && typeof userId === 'string') {
    orders = orders.filter((o) => o.userId === userId);
  }

  // Sort by date descending
  orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  // Add user email to each order
  const ordersWithUser = orders.map((order) => {
    const user = store.users.get(order.userId);
    return {
      ...order,
      userEmail: user?.email || 'Unknown',
    };
  });

  res.json(ordersWithUser);
});

/**
 * GET /api/admin/users
 * Get all users with their order stats.
 */
router.get('/users', (_req: Request, res: Response): void => {
  const users = Array.from(store.users.values());
  const orders = Array.from(store.orders.values());

  const usersWithStats: UserWithStats[] = users.map((user) => {
    const userOrders = orders.filter(
      (o) => o.userId === user.id && o.status === 'completed'
    );

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      totalOrders: userOrders.length,
      totalSpent: userOrders.reduce((sum, o) => sum + o.total, 0),
    };
  });

  // Sort by total spent descending
  usersWithStats.sort((a, b) => b.totalSpent - a.totalSpent);

  res.json(usersWithStats);
});

/**
 * GET /api/admin/discounts
 * Get all discount codes.
 */
router.get('/discounts', (_req: Request, res: Response): void => {
  const discounts = Array.from(store.discountCodes.values());

  // Add user email to each discount
  const discountsWithUser = discounts.map((discount) => {
    const user = store.users.get(discount.userId);
    return {
      ...discount,
      userEmail: user?.email || 'Unknown',
    };
  });

  // Sort by date descending
  discountsWithUser.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  res.json(discountsWithUser);
});

/**
 * GET /api/admin/order/:id
 * Get single order details.
 */
router.get('/order/:id', (req: Request, res: Response): void => {
  const order = store.orders.get(req.params.id);

  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  const user = store.users.get(order.userId);

  res.json({
    ...order,
    userEmail: user?.email || 'Unknown',
  });
});

export default router;
