/**
 * Home.jsx — Public Homepage for Deal Hub
 *
 * Displays all product deals fetched from Supabase in a responsive grid.
 * Features:
 *  - Hero banner with gradient background and welcoming headline
 *  - Client-side category filtering via CategoryFilter component
 *  - Responsive grid: 1 col (mobile) → 2 cols (sm 640px+) → 3 cols (lg 1024px+)
 *  - Skeleton loading state (6 placeholder cards) while data is in-flight
 *  - Graceful empty states for no products and no matching category results
 *  - Staggered fade-in animation on each product card
 */

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import CategoryFilter from '../components/CategoryFilter';
import ProductCard from '../components/ProductCard';

// ─── Available filter categories ────────────────────────────────────────────
// 'All' acts as the reset option; remaining items map to the `category` column.
const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home', 'Beauty', 'Mobiles', 'Other'];

/**
 * SkeletonCard
 * A lightweight placeholder that mimics the dimensions of a real ProductCard
 * while data is loading. Uses the global `skeleton` utility class for the
 * shimmer / pulse animation defined in the project's CSS layer.
 */
const SkeletonCard = () => (
  <div className="skeleton rounded-2xl h-80 w-full" />
);

export default function Home() {
  // ─── Component state ────────────────────────────────────────────────────
  const [products, setProducts] = useState([]);        // All products from DB
  const [loading, setLoading] = useState(true);         // Data-fetch loading flag
  const [activeCategory, setActiveCategory] = useState('All'); // Current filter

  // ─── Fetch products once on mount ───────────────────────────────────────
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Query the `products` table, newest first
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching products:', error.message);
          return;
        }

        setProducts(data || []);
      } catch (err) {
        console.error('Unexpected error fetching products:', err);
      } finally {
        // Always dismiss the skeleton, even on error
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // ─── Client-side filtering ──────────────────────────────────────────────
  // When "All" is selected we show every product; otherwise match category.
  const filteredProducts =
    activeCategory === 'All'
      ? products
      : products.filter((p) => p.category === activeCategory);

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen pb-16">
      {/* ══════════════════════════════════════════════════════════════════
          Hero Section
          Full-width gradient banner that sets the tone for the deal page.
          Uses an orange → deep-orange gradient matching the brand accent.
         ══════════════════════════════════════════════════════════════════ */}
      <section className="bg-gradient-to-r from-[#FF6B00] to-[#CC5500] py-10 sm:py-14 px-4 text-center text-white mb-6 sm:mb-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight drop-shadow-md">
          🔥 Today's Best Deals
        </h1>
        <p className="mt-3 text-base sm:text-lg md:text-xl font-medium text-white/90 max-w-xl mx-auto">
          Handpicked discounts you don't want to miss
        </p>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          Category Filter Bar
          Renders horizontally scrollable pill-style buttons.
          `activeCategory` & `setActiveCategory` control which filter is live.
         ══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-4">
        <CategoryFilter
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          Product Grid / Loading / Empty States
         ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 mt-6 sm:mt-8">
        {/* — Loading: render 6 skeleton cards in the same grid layout — */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* — No products exist at all (DB is empty) — */}
        {!loading && products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="text-6xl mb-4">🛒</span>
            <h2 className="text-2xl font-bold text-text-primary">
              No deals yet!
            </h2>
            <p className="mt-2 text-text-secondary max-w-md">
              We're busy hunting the best deals for you. Check back soon — amazing
              discounts are on the way!
            </p>
          </div>
        )}

        {/* — Products exist but current filter yields nothing — */}
        {!loading && products.length > 0 && filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="text-6xl mb-4">🔍</span>
            <h2 className="text-2xl font-bold text-text-primary">
              No deals found in this category
            </h2>
            <p className="mt-2 text-text-secondary">
              Try selecting a different category above.
            </p>
          </div>
        )}

        {/* — Filtered products grid — */}
        {!loading && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredProducts.map((product, index) => (
              /*
               * Each card is wrapped in a div that applies a staggered
               * fade-in animation. The delay is proportional to the card's
               * index so cards appear to cascade in from left-to-right,
               * top-to-bottom.
               */
              <div
                key={product.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
