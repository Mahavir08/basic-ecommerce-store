'use client';

/**
 * Checkout cancelled page.
 */

import { useRouter } from 'next/navigation';
import { GlassCard } from '@/components/GlassCard';

export default function CheckoutCancelPage() {
  const router = useRouter();

  return (
    <div className="max-w-md mx-auto">
      <GlassCard className="text-center">
        {/* Cancel icon */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-yellow-500/20 flex items-center justify-center">
          <svg className="w-10 h-10 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold mb-2">Checkout Cancelled</h1>
        <p className="text-white/60 mb-6">
          Your order was not completed. Your cart items are still saved.
        </p>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push('/cart')}
            className="glass-btn"
          >
            Return to Cart
          </button>
          <button
            onClick={() => router.push('/')}
            className="glass-btn glass-btn-primary"
          >
            Continue Shopping
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
