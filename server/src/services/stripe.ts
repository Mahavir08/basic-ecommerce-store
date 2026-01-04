/**
 * Stripe service: creates checkout sessions.
 * Uses Stripe test mode for development.
 */

import Stripe from "stripe";
import { store } from "../store";
import { CartItem, Order } from "../types";

// Lazy-initialize Stripe to avoid error when key not configured
let stripe: Stripe | null = null;

const getStripe = (): Stripe => {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY not configured");
    }
    stripe = new Stripe(key);
  }
  return stripe;
};

interface CreateSessionParams {
  userId: string;
  userEmail: string;
  cartItems: CartItem[];
  discountCode?: string;
  discountPercent?: number;
}

interface SessionResult {
  sessionId: string;
  sessionUrl: string;
  order: Order;
}

/**
 * Create a Stripe Checkout session for the cart.
 */
export const createCheckoutSession = async (
  params: CreateSessionParams
): Promise<SessionResult> => {
  const stripeClient = getStripe();
  const { userId, userEmail, cartItems, discountCode, discountPercent } =
    params;

  // Build line items from cart
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
    cartItems.map((item) => {
      const product = store.products.get(item.productId);
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }

      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: product.name,
            description: product.description,
            images: [product.image],
          },
          unit_amount: product.price, // already in cents
        },
        quantity: item.quantity,
      };
    });

  // Calculate subtotal
  const subtotal = cartItems.reduce((sum, item) => {
    const product = store.products.get(item.productId);
    return sum + (product?.price || 0) * item.quantity;
  }, 0);

  // Apply discount if provided
  let discountAmount = 0;
  if (discountPercent && discountPercent > 0) {
    discountAmount = Math.round(subtotal * (discountPercent / 100));
  }

  const total = subtotal - discountAmount;

  // Create order record first
  const orderId = store.generateId("order_");
  const order: Order = {
    id: orderId,
    userId,
    items: cartItems.map((item) => {
      const product = store.products.get(item.productId)!;
      return {
        productId: item.productId,
        productName: product.name,
        quantity: item.quantity,
        priceAtPurchase: product.price,
      };
    }),
    subtotal,
    discount: discountAmount,
    total,
    discountCode,
    status: "pending",
    createdAt: new Date(),
  };

  // Create Stripe session
  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    payment_method_types: ["card"],
    line_items: lineItems,
    customer_email: userEmail,
    metadata: {
      orderId,
      userId,
      discountCode: discountCode || "",
    },
    success_url: `${process.env.CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_id=${orderId}`,
    cancel_url: `${process.env.CLIENT_URL}/checkout/cancel`,
  };

  // Add discount as a coupon if applicable
  if (discountPercent && discountPercent > 0) {
    // Create a one-time coupon for this session
    const coupon = await stripeClient.coupons.create({
      percent_off: discountPercent,
      duration: "once",
      name: `${discountPercent}% off`,
    });

    sessionParams.discounts = [{ coupon: coupon.id }];
  }

  const session = await stripeClient.checkout.sessions.create(sessionParams);

  // Update order with session ID
  order.stripeSessionId = session.id;
  store.orders.set(orderId, order);

  console.log(`[Stripe] Created session ${session.id} for order ${orderId}`);

  return {
    sessionId: session.id,
    sessionUrl: session.url!,
    order,
  };
};

/**
 * Verify a completed checkout session.
 */
export const verifySession = async (
  sessionId: string
): Promise<Stripe.Checkout.Session> => {
  return await getStripe().checkout.sessions.retrieve(sessionId);
};

/**
 * Check if Stripe is configured.
 */
export const isStripeConfigured = (): boolean => {
  console.log("process.env.STRIPE_SECRET_KEY: ", process.env.STRIPE_SECRET_KEY);
  console.log("process.env.STRIPE_SECRET_KEY: ", process.env.PORT);
  console.log("process.env.STRIPE_SECRET_KEY: ", process.env.CLIENT_URL);
  return !!process.env.STRIPE_SECRET_KEY;
};
