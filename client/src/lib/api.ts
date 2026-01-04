/**
 * API client for communicating with the backend.
 * Handles authentication headers and error responses.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Types
export interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
}

export interface CartResponse {
  items: CartItem[];
  subtotal: number;
}

export interface Order {
  id: string;
  userId: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    priceAtPurchase: number;
  }>;
  subtotal: number;
  discount: number;
  total: number;
  discountCode?: string;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface DiscountCode {
  code: string;
  percentOff: number;
  used: boolean;
  createdAt: string;
}

export interface AdminStats {
  totalOrders: number;
  totalRevenue: number;
  totalDiscountAmount: number;
  activeDiscountCodes: number;
  usedDiscountCodes: number;
}

export interface UserWithStats {
  id: string;
  email: string;
  role: string;
  totalOrders: number;
  totalSpent: number;
}

// API error class
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// Get auth token from localStorage
const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

// Generic fetch wrapper with auth
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(response.status, data.error || 'Request failed');
  }

  return data;
}

// Auth API
export const authApi = {
  register: (email: string, password: string, adminSecret?: string) =>
    apiFetch<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, adminSecret }),
    }),

  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

// Products API
export const productsApi = {
  getAll: () => apiFetch<Product[]>('/products'),
  getById: (id: string) => apiFetch<Product>(`/products/${id}`),
};

// Cart API
export const cartApi = {
  get: () => apiFetch<CartResponse>('/cart'),

  add: (productId: string, quantity: number) =>
    apiFetch<{ message: string }>('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    }),

  update: (productId: string, quantity: number) =>
    apiFetch<{ message: string }>(`/cart/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),

  remove: (productId: string) =>
    apiFetch<{ message: string }>(`/cart/${productId}`, {
      method: 'DELETE',
    }),

  clear: () =>
    apiFetch<{ message: string }>('/cart', {
      method: 'DELETE',
    }),
};

// Checkout API
export const checkoutApi = {
  create: (discountCode?: string) =>
    apiFetch<{ sessionId: string; sessionUrl: string; orderId: string }>('/checkout', {
      method: 'POST',
      body: JSON.stringify({ discountCode }),
    }),

  complete: (sessionId: string, orderId: string) =>
    apiFetch<{
      message: string;
      order: Order;
      newDiscountCode: { code: string; percentOff: number } | null;
    }>('/checkout/complete', {
      method: 'POST',
      body: JSON.stringify({ sessionId, orderId }),
    }),

  getOrders: () => apiFetch<Order[]>('/checkout/orders'),
};

// Discount API
export const discountApi = {
  validate: (code: string) =>
    apiFetch<{ valid: boolean; percentOff?: number; error?: string }>('/discount/validate', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  getMyCodes: () => apiFetch<DiscountCode[]>('/discount/my-codes'),
};

// Admin API
export const adminApi = {
  getStats: () => apiFetch<AdminStats>('/admin/stats'),
  getOrders: (filters?: { status?: string; userId?: string }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.userId) params.append('userId', filters.userId);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiFetch<(Order & { userEmail: string })[]>(`/admin/orders${query}`);
  },
  getUsers: () => apiFetch<UserWithStats[]>('/admin/users'),
  getDiscounts: () =>
    apiFetch<(DiscountCode & { userEmail: string })[]>('/admin/discounts'),
};
