'use client';

/**
 * Product card component for product listing.
 */

import Image from 'next/image';
import { useState } from 'react';
import { Product, cartApi, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';

interface ProductCardProps {
  product: Product;
  onCartUpdate?: () => void;
}

// Cart icon
const CartPlusIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

export function ProductCard({ product, onCartUpdate }: ProductCardProps) {
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  // Format price from cents to dollars
  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await cartApi.add(product.id, 1);
      setAdded(true);
      onCartUpdate?.();
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to add');
      }
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const isOutOfStock = product.stock === 0;

  return (
    <div className="glass-card overflow-hidden group">
      {/* Product image */}
      <div className="relative h-52 bg-gradient-to-br from-white/5 to-white/0 overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          unoptimized
        />
        {/* Stock badge */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white/80 font-medium px-4 py-2 rounded-full bg-black/40 border border-white/10">
              Out of Stock
            </span>
          </div>
        )}
        {!isOutOfStock && product.stock <= 5 && (
          <div className="absolute top-3 right-3">
            <span className="text-xs px-2 py-1 rounded-full bg-orange-500/80 text-white font-medium">
              Only {product.stock} left
            </span>
          </div>
        )}
      </div>

      {/* Product info */}
      <div className="p-5">
        <h3 className="font-semibold text-base mb-1 text-white/90 line-clamp-1">
          {product.name}
        </h3>
        <p className="text-white/40 text-sm mb-4 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {/* Price and button row */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
              {formatPrice(product.price)}
            </span>
          </div>

          {/* Add to cart button */}
          <button
            onClick={handleAddToCart}
            disabled={loading || isOutOfStock}
            className={`
              flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm
              transition-all duration-200
              ${added
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : error
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-gradient-to-r from-purple-600/80 to-indigo-600/80 text-white border border-purple-500/30 hover:from-purple-600 hover:to-indigo-600 hover:shadow-lg hover:shadow-purple-500/20'
              }
              disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none
            `}
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : added ? (
              <>
                <CheckIcon />
                <span>Added</span>
              </>
            ) : error ? (
              <span>{error}</span>
            ) : (
              <>
                <CartPlusIcon />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
