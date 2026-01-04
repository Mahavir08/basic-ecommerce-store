/**
 * Checkout routes: create Stripe checkout session and handle completion.
 */

import { Router, Request, Response } from "express";
import { store } from "../store";
import { authenticate } from "../middleware/auth";
import {
  createCheckoutSession,
  verifySession,
  isStripeConfigured,
} from "../services/stripe";
import {
  validateDiscountCode,
  markDiscountUsed,
  checkAndGenerateDiscount,
} from "../services/discount";
import { CheckoutRequest } from "../types";

const router = Router();

// All checkout routes require authentication
router.use(authenticate);

/**
 * POST /api/checkout
 * Create a Stripe checkout session.
 * Optionally apply a discount code.
 */
router.post("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const userEmail = req.user!.email;
    const { discountCode } = req.body as CheckoutRequest;

    // Check Stripe configuration
    if (!isStripeConfigured()) {
      res
        .status(500)
        .json({
          error: "Stripe not configured. Set STRIPE_SECRET_KEY env var.",
        });
      return;
    }

    // Get cart
    const cartItems = store.carts.get(userId);
    if (!cartItems || cartItems.length === 0) {
      res.status(400).json({ error: "Cart is empty" });
      return;
    }

    // Validate products exist and have stock
    for (const item of cartItems) {
      const product = store.products.get(item.productId);
      if (!product) {
        res
          .status(400)
          .json({ error: `Product ${item.productId} no longer available` });
        return;
      }
      if (product.stock < item.quantity) {
        res
          .status(400)
          .json({ error: `Insufficient stock for ${product.name}` });
        return;
      }
    }

    // Validate discount code if provided
    let discountPercent = 0;
    if (discountCode) {
      const validation = validateDiscountCode(discountCode, userId);
      if (!validation.valid) {
        res.status(400).json({ error: validation.error });
        return;
      }
      discountPercent = validation.discount!.percentOff;
    }

    // Create Stripe session
    const result = await createCheckoutSession({
      userId,
      userEmail,
      cartItems,
      discountCode,
      discountPercent,
    });

    // console.log(
    //   `[Checkout] User ${userId} starting checkout, order ${result.order.id}`
    // );

    res.json({
      sessionId: result.sessionId,
      sessionUrl: result.sessionUrl,
      orderId: result.order.id,
    });
  } catch (error) {
    console.error("[Checkout] Error:", error);
    res.status(500).json({ error: "Checkout failed" });
  }
});

/**
 * POST /api/checkout/complete
 * Complete an order after successful Stripe payment.
 * Called from success page with session_id.
 */
router.post("/complete", async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { sessionId, orderId } = req.body;

    if (!sessionId || !orderId) {
      res.status(400).json({ error: "Session ID and order ID required" });
      return;
    }

    // Get order
    const order = store.orders.get(orderId);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    if (order.userId !== userId) {
      res.status(403).json({ error: "Order does not belong to this user" });
      return;
    }

    if (order.status === "completed") {
      // Already completed, return success
      res.json({ message: "Order already completed", order });
      return;
    }

    // Verify Stripe session
    const session = await verifySession(sessionId);
    if (session.payment_status !== "paid") {
      res.status(400).json({ error: "Payment not completed" });
      return;
    }

    // Mark order as completed
    order.status = "completed";

    // Mark discount code as used if applicable
    if (order.discountCode) {
      markDiscountUsed(order.discountCode, orderId);
    }

    // Reduce product stock
    for (const item of order.items) {
      const product = store.products.get(item.productId);
      if (product) {
        product.stock -= item.quantity;
      }
    }

    // Clear cart
    store.carts.set(userId, []);

    // Check if this order qualifies for a new discount code
    const newDiscount = checkAndGenerateDiscount(userId);

    console.log(`[Checkout] Order ${orderId} completed for user ${userId}`);

    res.json({
      message: "Order completed successfully",
      order,
      newDiscountCode: newDiscount
        ? {
            code: newDiscount.code,
            percentOff: newDiscount.percentOff,
          }
        : null,
    });
  } catch (error) {
    console.error("[Checkout] Complete error:", error);
    res.status(500).json({ error: "Failed to complete order" });
  }
});

/**
 * GET /api/checkout/orders
 * Get user's order history.
 */
router.get("/orders", (req: Request, res: Response): void => {
  const userId = req.user!.userId;

  const orders = Array.from(store.orders.values())
    .filter((order) => order.userId === userId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  res.json(orders);
});

export default router;
