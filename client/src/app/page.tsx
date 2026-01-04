'use client';

/**
 * Home page - Product listing.
 */

import { useState, useEffect } from 'react';
import { productsApi, Product } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { GlassCard } from '@/components/GlassCard';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const data = await productsApi.getAll();
      setProducts(data);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          <span className="text-white/50 text-sm">Loading products...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <GlassCard className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button onClick={loadProducts} className="glass-btn">
            Retry
          </button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-purple-200 to-purple-400 bg-clip-text text-transparent">
          Premium Tech Store
        </h1>
        <p className="text-white/50 text-lg max-w-2xl mx-auto">
          Discover our curated collection of premium tech products
        </p>
      </div>

      {/* Products Grid - Full width with responsive columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {products.length === 0 && (
        <GlassCard className="text-center py-16">
          <p className="text-white/50">No products available</p>
        </GlassCard>
      )}
    </div>
  );
}
