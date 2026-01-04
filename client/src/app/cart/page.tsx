"use client";

/**
 * Cart page - View and manage cart items.
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { cartApi, discountApi, CartItem, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [discountCode, setDiscountCode] = useState("");
  const [discountValid, setDiscountValid] = useState<boolean | null>(null);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState("");
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    loadCart();
  }, [isAuthenticated, router]);

  const loadCart = async () => {
    try {
      const data = await cartApi.get();
      setCartItems(data.items);
      setSubtotal(data.subtotal);
    } catch (err) {
      setError("Failed to load cart");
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

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      await cartApi.update(productId, quantity);
      loadCart();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      }
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await cartApi.remove(productId);
      loadCart();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      }
    }
  };

  const validateDiscount = async () => {
    if (!discountCode.trim()) return;

    try {
      const result = await discountApi.validate(discountCode);
      if (result.valid) {
        setDiscountValid(true);
        setDiscountPercent(result.percentOff || 0);
      } else {
        setDiscountValid(false);
        setDiscountPercent(0);
      }
    } catch (err) {
      setDiscountValid(false);
      setDiscountPercent(0);
    }
  };

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    setError("");

    try {
      const { checkoutApi } = await import("@/lib/api");
      const result = await checkoutApi.create(
        discountValid ? discountCode : undefined
      );
      // Redirect to Stripe checkout
      window.location.href = result.sessionUrl;
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Checkout failed");
      }
      setCheckoutLoading(false);
    }
  };

  // Calculate totals
  const discountAmount = discountValid
    ? Math.round(subtotal * (discountPercent / 100))
    : 0;
  const total = subtotal - discountAmount;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-white/60">Loading cart...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-purple-400">Your Cart</h1>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      {cartItems.length === 0 ? (
        <GlassCard className="text-center py-12">
          <p className="text-white/60 mb-4">Your cart is empty</p>
          <button
            onClick={() => router.push("/")}
            className="glass-btn glass-btn-primary"
          >
            Browse Products
          </button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <GlassCard key={item.productId} className="flex gap-4">
                {/* Product image */}
                <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-white/5">
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>

                {/* Product info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate text-purple-300">
                    {item.product.name}
                  </h3>
                  <p className="text-purple-400 font-bold ">
                    {formatPrice(item.product.price)}
                  </p>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      className="glass-btn py-1 px-3 text-sm"
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-purple-300">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      className="glass-btn py-1 px-3 text-sm"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="glass-btn glass-btn-danger py-1 px-3 text-sm ml-auto"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Item total */}
                <div className="text-right text-purple-300">
                  <p className="font-bold">
                    {formatPrice(item.product.price * item.quantity)}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Order summary */}
          <div>
            <GlassCard hover={false}>
              <h2 className="text-xl font-bold mb-4 text-purple-300">
                Order Summary
              </h2>

              {/* Discount code input */}
              <div className="mb-4">
                <label className="block text-sm text-white/70 mb-2">
                  Discount Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={discountCode}
                    onChange={(e) => {
                      setDiscountCode(e.target.value.toUpperCase());
                      setDiscountValid(null);
                    }}
                    className="glass-input flex-1"
                    placeholder="Enter code"
                  />
                  <button
                    onClick={validateDiscount}
                    className="glass-btn text-sm"
                    disabled={!discountCode.trim()}
                  >
                    Apply
                  </button>
                </div>
                {discountValid === true && (
                  <p className="text-green-400 text-sm mt-1">
                    {discountPercent}% discount applied!
                  </p>
                )}
                {discountValid === false && (
                  <p className="text-red-400 text-sm mt-1">
                    Invalid discount codes
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-2 border-t border-white/10 pt-4">
                <div className="flex justify-between text-white/70">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Discount ({discountPercent}%)</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/10 text-purple-300">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              {/* Checkout button */}
              <button
                onClick={handleCheckout}
                disabled={checkoutLoading || cartItems.length === 0}
                className="glass-btn glass-btn-primary w-full mt-6"
              >
                {checkoutLoading ? "Processing..." : "Proceed to Checkout"}
              </button>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
