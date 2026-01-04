"use client";

/**
 * User's discount codes page.
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { discountApi, DiscountCode } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { GlassCard } from "@/components/GlassCard";

export default function DiscountsPage() {
  const [codes, setCodes] = useState<DiscountCode[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    loadCodes();
  }, [isAuthenticated, router]);

  const loadCodes = async () => {
    try {
      const data = await discountApi.getMyCodes();
      setCodes(data);
    } catch (err) {
      console.error("Failed to load discount codes:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-white/60">Loading coupons...</div>
      </div>
    );
  }

  const activeCodes = codes.filter((c) => !c.used);
  const usedCodes = codes.filter((c) => c.used);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 text-purple-300">My Coupons</h1>
      <p className="text-white/60 mb-8">
        Earn discount codes by placing orders. Every 5th order gets a 10% off
        coupon!
      </p>

      {codes.length === 0 ? (
        <GlassCard className="text-center py-12">
          <p className="text-white/60 mb-4 ">No discount codes yet</p>
          <p className="text-sm text-white/40 mb-4">
            Complete orders to earn discount codes
          </p>
          <button
            onClick={() => router.push("/")}
            className="glass-btn glass-btn-primary"
          >
            Start Shopping
          </button>
        </GlassCard>
      ) : (
        <>
          {/* Active codes */}
          {activeCodes.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-purple-300">
                Available
              </h2>
              <div className="space-y-3">
                {activeCodes.map((code) => (
                  <GlassCard
                    key={code.code}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-mono text-lg font-bold text-purple-300">
                        {code.code}
                      </p>
                      <p className="text-sm text-white/60">
                        {code.percentOff}% off • Earned{" "}
                        {formatDate(code.createdAt)}
                      </p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(code.code)}
                      className="glass-btn text-sm"
                    >
                      Copy
                    </button>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* Used codes */}
          {usedCodes.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4 text-white/60">Used</h2>
              <div className="space-y-3 opacity-60">
                {usedCodes.map((code) => (
                  <GlassCard key={code.code} hover={false}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-mono text-lg line-through text-purple-300">
                          {code.code}
                        </p>
                        <p className="text-sm text-white/60">
                          {code.percentOff}% off • Used
                        </p>
                      </div>
                      <span className="badge badge-info">Used</span>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
