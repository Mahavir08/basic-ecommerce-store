"use client";

/**
 * Orders page - View order history.
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { checkoutApi, Order } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    loadOrders();
  }, [isAuthenticated, router]);

  const loadOrders = async () => {
    try {
      const data = await checkoutApi.getOrders();
      setOrders(data);
    } catch (err) {
      console.error("Failed to load orders:", err);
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

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <span className="badge badge-success">Completed</span>;
      case "pending":
        return <span className="badge badge-warning">Pending</span>;
      case "cancelled":
        return <span className="badge badge-danger">Cancelled</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-white/60">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-purple-300">Order History</h1>

      {orders.length === 0 ? (
        <GlassCard className="text-center py-12">
          <p className="text-white/60 mb-4">No orders yet</p>
          <button
            onClick={() => router.push("/")}
            className="glass-btn glass-btn-primary"
          >
            Start Shopping
          </button>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <GlassCard key={order.id}>
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <p className="font-mono text-sm text-white/60">{order.id}</p>
                  <p className="text-sm text-white/60">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                {getStatusBadge(order.status)}
              </div>

              {/* Order items */}
              <div className="space-y-2 border-t border-white/10 pt-4">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between text-sm text-purple-300"
                  >
                    <span>
                      {item.productName} x {item.quantity}
                    </span>
                    <span className="text-white/70">
                      {formatPrice(item.priceAtPurchase * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Order totals */}
              <div className="border-t border-white/10 pt-4 mt-4 space-y-1">
                <div className="flex justify-between text-sm text-white/60">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-400">
                    <span>
                      Discount {order.discountCode && `(${order.discountCode})`}
                    </span>
                    <span>-{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-purple-300">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
