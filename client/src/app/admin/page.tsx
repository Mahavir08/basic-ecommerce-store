"use client";

/**
 * Admin dashboard page.
 * Shows orders, users, discount codes, and stats.
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  adminApi,
  AdminStats,
  UserWithStats,
  Order,
  DiscountCode,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";

type Tab = "stats" | "orders" | "users" | "discounts";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("stats");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<(Order & { userEmail: string })[]>([]);
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [discounts, setDiscounts] = useState<
    (DiscountCode & { userEmail: string })[]
  >([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (!isAdmin) {
      router.push("/");
      return;
    }
    loadData();
  }, [isAuthenticated, isAdmin, router]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, ordersData, usersData, discountsData] =
        await Promise.all([
          adminApi.getStats(),
          adminApi.getOrders(),
          adminApi.getUsers(),
          adminApi.getDiscounts(),
        ]);
      setStats(statsData);
      setOrders(ordersData);
      setUsers(usersData);
      setDiscounts(discountsData);
    } catch (err) {
      console.error("Failed to load admin data:", err);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-white/60">Loading admin dashboard...</div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "stats", label: "Overview" },
    { id: "orders", label: "Orders" },
    { id: "users", label: "Users" },
    { id: "discounts", label: "Discount Codes" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-purple-300">
        Admin Dashboard
      </h1>

      {/* Tab navigation */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`glass-btn text-sm whitespace-nowrap ${
              activeTab === tab.id ? "glass-btn-primary" : ""
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Stats tab */}
      {activeTab === "stats" && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard>
            <p className="text-white/60 text-sm ">Total Orders</p>
            <p className="text-3xl font-bold text-purple-300">
              {stats.totalOrders}
            </p>
          </GlassCard>
          <GlassCard>
            <p className="text-white/60 text-sm">Total Revenue</p>
            <p className="text-3xl font-bold text-green-400">
              {formatPrice(stats.totalRevenue)}
            </p>
          </GlassCard>
          <GlassCard>
            <p className="text-white/60 text-sm">Total Discounts Given</p>
            <p className="text-3xl font-bold text-purple-400">
              {formatPrice(stats.totalDiscountAmount)}
            </p>
          </GlassCard>
          <GlassCard>
            <p className="text-white/60 text-sm">Discount Codes</p>
            <p className="text-3xl font-bold text-purple-300">
              {stats.activeDiscountCodes}{" "}
              <span className="text-lg text-white/40">active</span>
            </p>
            <p className="text-sm text-white/60">
              {stats.usedDiscountCodes} used
            </p>
          </GlassCard>
        </div>
      )}

      {/* Orders tab */}
      {activeTab === "orders" && (
        <GlassCard hover={false} className="overflow-x-auto">
          {orders.length === 0 ? (
            <p className="text-white/60 text-center py-8">No orders yet</p>
          ) : (
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>User</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Discount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-mono text-sm">{order.id}</td>
                    <td>{order.userEmail}</td>
                    <td>{order.items.length}</td>
                    <td>{formatPrice(order.total)}</td>
                    <td className="text-purple-400">
                      {order.discount > 0 ? formatPrice(order.discount) : "-"}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          order.status === "completed"
                            ? "badge-success"
                            : order.status === "pending"
                            ? "badge-warning"
                            : "badge-danger"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="text-sm">{formatDate(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </GlassCard>
      )}

      {/* Users tab */}
      {activeTab === "users" && (
        <GlassCard hover={false} className="overflow-x-auto">
          {users.length === 0 ? (
            <p className="text-white/60 text-center py-8">No users yet</p>
          ) : (
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>
                      <span
                        className={`badge ${
                          user.role === "admin" ? "badge-info" : "badge-success"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td>{user.totalOrders}</td>
                    <td className="text-green-400">
                      {formatPrice(user.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </GlassCard>
      )}

      {/* Discounts tab */}
      {activeTab === "discounts" && (
        <GlassCard hover={false} className="overflow-x-auto">
          {discounts.length === 0 ? (
            <p className="text-white/60 text-center py-8">
              No discount codes generated yet
            </p>
          ) : (
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>User</th>
                  <th>Discount</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {discounts.map((discount) => (
                  <tr key={discount.code}>
                    <td className="font-mono font-bold">{discount.code}</td>
                    <td>{discount.userEmail}</td>
                    <td>{discount.percentOff}%</td>
                    <td>
                      <span
                        className={`badge ${
                          discount.used ? "badge-info" : "badge-success"
                        }`}
                      >
                        {discount.used ? "Used" : "Active"}
                      </span>
                    </td>
                    <td className="text-sm">
                      {formatDate(discount.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </GlassCard>
      )}
    </div>
  );
}
