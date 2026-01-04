/**
 * Cart routes: view, add, update, remove items.
 * Requires authentication.
 */

import { Router, Request, Response } from 'express';
import { store } from '../store';
import { authenticate } from '../middleware/auth';
import { AddToCartRequest, CartResponse } from '../types';

const router = Router();

// All cart routes require authentication
router.use(authenticate);

/**
 * GET /api/cart
 * Get current user's cart with product details.
 */
router.get('/', (req: Request, res: Response): void => {
  const userId = req.user!.userId;
  const cartItems = store.carts.get(userId) || [];

  // Build response with full product info
  const items = cartItems.map((item) => {
    const product = store.products.get(item.productId);
    return {
      productId: item.productId,
      product: product!,
      quantity: item.quantity,
    };
  }).filter((item) => item.product); // Filter out deleted products

  // Calculate subtotal
  const subtotal = items.reduce((sum, item) => {
    return sum + item.product.price * item.quantity;
  }, 0);

  const response: CartResponse = { items, subtotal };
  res.json(response);
});

/**
 * POST /api/cart
 * Add item to cart or update quantity if exists.
 */
router.post('/', (req: Request, res: Response): void => {
  const userId = req.user!.userId;
  const { productId, quantity } = req.body as AddToCartRequest;

  // Validation
  if (!productId || !quantity || quantity < 1) {
    res.status(400).json({ error: 'Valid productId and quantity required' });
    return;
  }

  // Check product exists
  const product = store.products.get(productId);
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  // Check stock
  if (product.stock < quantity) {
    res.status(400).json({ error: 'Insufficient stock' });
    return;
  }

  // Get or create cart
  let cart = store.carts.get(userId);
  if (!cart) {
    cart = [];
    store.carts.set(userId, cart);
  }

  // Check if item already in cart
  const existingItem = cart.find((item) => item.productId === productId);
  if (existingItem) {
    // Update quantity
    const newQuantity = existingItem.quantity + quantity;
    if (product.stock < newQuantity) {
      res.status(400).json({ error: 'Insufficient stock for requested quantity' });
      return;
    }
    existingItem.quantity = newQuantity;
  } else {
    // Add new item
    cart.push({
      productId,
      quantity,
      addedAt: new Date(),
    });
  }

  console.log(`[Cart] User ${userId} added ${quantity}x ${product.name}`);
  res.json({ message: 'Item added to cart', cartSize: cart.length });
});

/**
 * PUT /api/cart/:productId
 * Update quantity for a cart item.
 */
router.put('/:productId', (req: Request, res: Response): void => {
  const userId = req.user!.userId;
  const { productId } = req.params;
  const { quantity } = req.body;

  // Validation
  if (!quantity || quantity < 0) {
    res.status(400).json({ error: 'Valid quantity required' });
    return;
  }

  const cart = store.carts.get(userId);
  if (!cart) {
    res.status(404).json({ error: 'Cart not found' });
    return;
  }

  const itemIndex = cart.findIndex((item) => item.productId === productId);
  if (itemIndex === -1) {
    res.status(404).json({ error: 'Item not in cart' });
    return;
  }

  if (quantity === 0) {
    // Remove item
    cart.splice(itemIndex, 1);
    res.json({ message: 'Item removed from cart' });
    return;
  }

  // Check stock
  const product = store.products.get(productId);
  if (product && product.stock < quantity) {
    res.status(400).json({ error: 'Insufficient stock' });
    return;
  }

  cart[itemIndex].quantity = quantity;
  res.json({ message: 'Cart updated' });
});

/**
 * DELETE /api/cart/:productId
 * Remove item from cart.
 */
router.delete('/:productId', (req: Request, res: Response): void => {
  const userId = req.user!.userId;
  const { productId } = req.params;

  const cart = store.carts.get(userId);
  if (!cart) {
    res.status(404).json({ error: 'Cart not found' });
    return;
  }

  const itemIndex = cart.findIndex((item) => item.productId === productId);
  if (itemIndex === -1) {
    res.status(404).json({ error: 'Item not in cart' });
    return;
  }

  cart.splice(itemIndex, 1);
  console.log(`[Cart] User ${userId} removed product ${productId}`);
  res.json({ message: 'Item removed from cart' });
});

/**
 * DELETE /api/cart
 * Clear entire cart.
 */
router.delete('/', (req: Request, res: Response): void => {
  const userId = req.user!.userId;
  store.carts.set(userId, []);
  res.json({ message: 'Cart cleared' });
});

export default router;
