'use client';

/**
 * Cart context for global cart state management.
 * Tracks cart items, coupons, and provides methods to update cart.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartApi, discountApi, CartItem } from './api';
import { useAuth } from './auth';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  availableCoupons: number;
  refreshCart: () => Promise<void>;
  refreshCoupons: () => Promise<void>;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  getItemQuantity: (productId: string) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState(0);
  const { isAuthenticated } = useAuth();

  // Calculate total item count
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Load cart when authenticated
  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSubtotal(0);
      return;
    }

    setIsLoading(true);
    try {
      const data = await cartApi.get();
      setItems(data.items);
      setSubtotal(data.subtotal);
    } catch (err) {
      console.error('Failed to load cart:', err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Load available coupons count
  const refreshCoupons = useCallback(async () => {
    if (!isAuthenticated) {
      setAvailableCoupons(0);
      return;
    }

    try {
      const codes = await discountApi.getMyCodes();
      const activeCount = codes.filter(c => !c.used).length;
      setAvailableCoupons(activeCount);
    } catch (err) {
      console.error('Failed to load coupons:', err);
    }
  }, [isAuthenticated]);

  // Load cart and coupons on auth change
  useEffect(() => {
    refreshCart();
    refreshCoupons();
  }, [refreshCart, refreshCoupons]);

  // Add item to cart
  const addToCart = useCallback(async (productId: string, quantity: number) => {
    await cartApi.add(productId, quantity);
    await refreshCart();
  }, [refreshCart]);

  // Update item quantity
  const updateQuantity = useCallback(async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      await cartApi.remove(productId);
    } else {
      await cartApi.update(productId, quantity);
    }
    await refreshCart();
  }, [refreshCart]);

  // Remove item from cart
  const removeFromCart = useCallback(async (productId: string) => {
    await cartApi.remove(productId);
    await refreshCart();
  }, [refreshCart]);

  // Get quantity of specific item in cart
  const getItemQuantity = useCallback((productId: string) => {
    const item = items.find(i => i.productId === productId);
    return item?.quantity || 0;
  }, [items]);

  const value: CartContextType = {
    items,
    itemCount,
    subtotal,
    isLoading,
    availableCoupons,
    refreshCart,
    refreshCoupons,
    addToCart,
    updateQuantity,
    removeFromCart,
    getItemQuantity,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
