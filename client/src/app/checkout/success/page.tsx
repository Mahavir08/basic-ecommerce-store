"use client";

/**
 * Checkout success page.
 * Completes the order after Stripe payment.
 */

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { checkoutApi, Order } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { GlassCard } from "@/components/GlassCard";

export default function CheckoutSuccessPage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [newDiscount, setNewDiscount] = useState<{
    code: string;
    percentOff: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { refreshCart, refreshCoupons } = useCart();

  useEffect(() => {
    console.log("isAuthenticated: ", isAuthenticated);
    // if (!isAuthenticated) {
    //   router.push("/login");
    //   return;
    // }

    const sessionId = searchParams.get("session_id");
    const orderId = searchParams.get("order_id");

    if (!sessionId || !orderId) {
      setError("Missing session information");
      setLoading(false);
      return;
    }

    completeOrder(sessionId, orderId);
  }, [isAuthenticated, searchParams, router]);

  const completeOrder = async (sessionId: string, orderId: string) => {
    try {
      const result = await checkoutApi.complete(sessionId, orderId);
      setOrder(result.order);
      setNewDiscount(result.newDiscountCode);
      // Clear cart and refresh coupons after successful order
      await refreshCart();
      await refreshCoupons();
    } catch (err) {
      setError("Failed to complete order");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-white/60">Completing your order...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <GlassCard className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button onClick={() => router.push("/")} className="glass-btn">
            Return Home
          </button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <GlassCard className="text-center">
        {/* Success icon */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center">
          <svg
            className="w-10 h-10 text-green-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="text-3xl font-bold mb-2 text-purple-300">
          Order Confirmed!
        </h1>
        <p className="text-white/60 mb-6">Thank you for your purchase</p>

        {order && (
          <div className="text-left border-t border-white/10 pt-6 mt-6">
            <h2 className="font-semibold mb-4 text-purple-300">
              Order Details
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-white/60">Order ID</span>
                <span className="font-mono text-purple-300">{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Items</span>
                <span className="text-purple-300">
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Subtotal</span>
                <span className="text-purple-300">
                  {formatPrice(order.subtotal)}
                </span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Discount</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/10 text-purple-300">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        )}

        {/* New discount code notification */}
        {newDiscount && (
          <div className="mt-6 p-4 rounded-lg bg-purple-500/20 border border-purple-500/30">
            <p className="text-purple-300 font-semibold mb-1">
              You earned a discount code!
            </p>
            <p className="text-2xl font-mono font-bold text-white">
              {newDiscount.code}
            </p>
            <p className="text-sm text-white/60 mt-1">
              {newDiscount.percentOff}% off your next order
            </p>
          </div>
        )}

        <div className="mt-8 flex gap-4 justify-center">
          <button onClick={() => router.push("/orders")} className="glass-btn">
            View Orders
          </button>
          <button
            onClick={() => router.push("/")}
            className="glass-btn glass-btn-primary"
          >
            Continue Shopping
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
