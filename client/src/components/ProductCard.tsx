'use client';

/**
 * Product card component for product listing.
 * Shows add button or +/- quantity controls based on cart state.
 */

import Image from 'next/image';
import { useState } from 'react';
import { Product, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { useRouter } from 'next/navigation';

interface ProductCardProps {
  product: Product;
}

// Cart icon
const CartPlusIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const PlusIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const MinusIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
  </svg>
);

const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

export function ProductCard({ product }: ProductCardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { isAuthenticated } = useAuth();
  const { getItemQuantity, addToCart, updateQuantity, removeFromCart } = useCart();
  const router = useRouter();

  // Get current quantity in cart
  const quantityInCart = getItemQuantity(product.id);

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
      await addToCart(product.id, 1);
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

  const handleIncrement = async () => {
    setLoading(true);
    try {
      await updateQuantity(product.id, quantityInCart + 1);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      }
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDecrement = async () => {
    setLoading(true);
    try {
      if (quantityInCart <= 1) {
        await removeFromCart(product.id);
      } else {
        await updateQuantity(product.id, quantityInCart - 1);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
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

          {/* Add to cart button or quantity controls */}
          {quantityInCart > 0 ? (
            // Quantity controls when item is in cart
            <div className="flex items-center gap-1">
              <button
                onClick={handleDecrement}
                disabled={loading}
                className={`
                  flex items-center justify-center w-9 h-9 rounded-xl
                  transition-all duration-200
                  ${quantityInCart === 1
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                    : 'bg-white/10 text-white/80 border border-white/20 hover:bg-white/20'
                  }
                  disabled:opacity-40 disabled:cursor-not-allowed
                `}
                title={quantityInCart === 1 ? 'Remove from cart' : 'Decrease quantity'}
              >
                {loading ? (
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : quantityInCart === 1 ? (
                  <TrashIcon />
                ) : (
                  <MinusIcon />
                )}
              </button>
              <span className="w-8 text-center font-bold text-purple-300">
                {quantityInCart}
              </span>
              <button
                onClick={handleIncrement}
                disabled={loading || quantityInCart >= product.stock}
                className="
                  flex items-center justify-center w-9 h-9 rounded-xl
                  bg-gradient-to-r from-purple-600/80 to-indigo-600/80 text-white border border-purple-500/30
                  hover:from-purple-600 hover:to-indigo-600 hover:shadow-lg hover:shadow-purple-500/20
                  transition-all duration-200
                  disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none
                "
                title="Increase quantity"
              >
                {loading ? (
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <PlusIcon />
                )}
              </button>
            </div>
          ) : (
            // Add to cart button when item not in cart
            <button
              onClick={handleAddToCart}
              disabled={loading || isOutOfStock}
              className={`
                flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm
                transition-all duration-200
                ${error
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-gradient-to-r from-purple-600/80 to-indigo-600/80 text-white border border-purple-500/30 hover:from-purple-600 hover:to-indigo-600 hover:shadow-lg hover:shadow-purple-500/20'
                }
                disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none
              `}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : error ? (
                <span>{error}</span>
              ) : (
                <>
                  <CartPlusIcon />
                  <span>Add</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
