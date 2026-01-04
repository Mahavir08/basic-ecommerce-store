/**
 * Core type definitions for the e-commerce application.
 * All interfaces for users, products, carts, orders, and discounts.
 */

// User roles
export type UserRole = 'user' | 'admin';

// User entity
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
}

// Product entity
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // in cents
  image: string;
  stock: number;
}

// Cart item (product + quantity)
export interface CartItem {
  productId: string;
  quantity: number;
  addedAt: Date;
}

// Order status
export type OrderStatus = 'pending' | 'completed' | 'cancelled';

// Order entity
export interface Order {
  id: string;
  userId: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    priceAtPurchase: number; // in cents
  }>;
  subtotal: number; // in cents
  discount: number; // in cents
  total: number; // in cents
  discountCode?: string;
  status: OrderStatus;
  stripeSessionId?: string;
  createdAt: Date;
}

// Discount code entity
export interface DiscountCode {
  code: string;
  userId: string; // user who received this coupon
  percentOff: number; // e.g., 10 for 10%
  used: boolean;
  orderId?: string; // order where it was used
  createdAt: Date;
}

// JWT payload
export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
}

// API request types
export interface RegisterRequest {
  email: string;
  password: string;
  adminSecret?: string; // optional secret to register as admin
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AddToCartRequest {
  productId: string;
  quantity: number;
}

export interface CheckoutRequest {
  discountCode?: string;
}

// API response types
export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
  };
}

export interface CartResponse {
  items: Array<{
    productId: string;
    product: Product;
    quantity: number;
  }>;
  subtotal: number;
}

// Admin stats
export interface AdminStats {
  totalOrders: number;
  totalRevenue: number; // in cents
  totalDiscountAmount: number; // in cents
  activeDiscountCodes: number;
  usedDiscountCodes: number;
}

export interface UserWithStats {
  id: string;
  email: string;
  role: UserRole;
  totalOrders: number;
  totalSpent: number; // in cents
}
