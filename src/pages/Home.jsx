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

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import CategoryFilter from '../components/CategoryFilter';
import ProductCard from '../components/ProductCard';

/**
 * SkeletonCard
 * A lightweight placeholder that mimics the dimensions of a real ProductCard
 * while data is loading. Uses the global `skeleton` utility class for the
 * shimmer / pulse animation defined in the project's CSS layer.
 */
const SkeletonCard = () => (
  <div className="skeleton rounded-2xl h-64 sm:h-80 w-full" />
);

export default function Home() {
  // ─── Component state ────────────────────────────────────────────────────
  const [products, setProducts] = useState([]);        // All products from DB
  const [loading, setLoading] = useState(true);         // Data-fetch loading flag
  const [activeCategory, setActiveCategory] = useState('Fashion'); // Default active filter
  const [searchQuery, setSearchQuery] = useState('');   // Live search input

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

  // ─── Client-side filtering (active status + category + live search) ────
  // Only show active deals (treats missing is_active column as active)
  const activeProducts = useMemo(
    () => products.filter((p) => p.is_active !== false),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activeProducts.filter((p) => {
      const matchesCategory =
        activeCategory === 'All' || p.category === activeCategory;
      if (!matchesCategory) return false;

      if (!query) return true;

      return (
        p.name?.toLowerCase().includes(query) ||
        p.short_review?.toLowerCase().includes(query) ||
        p.category?.toLowerCase().includes(query) ||
        p.badge_text?.toLowerCase().includes(query) ||
        p.slug?.toLowerCase().includes(query)
      );
    });
  }, [activeProducts, activeCategory, searchQuery]);

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen pb-16">
      {/* ══════════════════════════════════════════════════════════════════
          Borderless Minimal Hero
          Blends seamlessly into the page with zero top/bottom rules
          and a wide, soft ambient glow with no clipped edges.
         ══════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-x-clip pt-5 pb-3 sm:pt-7 sm:pb-4">
        {/* Wide ambient glow without vertical clipping so edges fade smoothly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 h-44 w-[44rem] max-w-[96vw] rounded-full bg-gradient-to-r from-accent/15 via-[#FF3D00]/10 to-amber-400/15 blur-3xl"
        />

        <div className="relative max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-text-primary leading-tight">
            Discover Today&apos;s{' '}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-accent via-[#FF4D00] to-[#FF3D00] bg-clip-text text-transparent">
                Best Deals
              </span>
              {/* Subtle curved accent underline */}
              <svg
                aria-hidden="true"
                viewBox="0 0 180 12"
                fill="none"
                className="absolute -bottom-1.5 left-0 w-full h-2.5 text-accent/70"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 9.5C45 2.5 135 2.5 178 9.5"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          Search Bar + Category Filter Bar
          Live search filters dynamically on every keystroke; category pills
          filter by category.
         ══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 space-y-3">
        <div className="relative max-w-xl mx-auto sm:mx-0">
          <svg
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
            />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search deals by product name, brand, or keyword…"
            aria-label="Search deals"
            className="w-full rounded-full border border-border bg-surface pl-10 pr-10 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/25 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-text-muted hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer bg-transparent border-none"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <CategoryFilter
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {!loading && activeProducts.length > 0 && (searchQuery.trim() || activeCategory !== 'All') && (
          <p className="text-xs text-text-secondary">
            Showing <span className="font-semibold text-text-primary">{filteredProducts.length}</span>{' '}
            {filteredProducts.length === 1 ? 'deal' : 'deals'}
            {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
            {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
          </p>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          Product Grid / Loading / Empty States
         ══════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-3 sm:px-4 mt-5 sm:mt-8">
        {/* — Loading: render skeleton cards in the same responsive grid — */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* — No active products exist at all — */}
        {!loading && activeProducts.length === 0 && (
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

        {/* — Products exist but current search/category filter yields nothing — */}
        {!loading && activeProducts.length > 0 && filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-6xl mb-4">🔍</span>
            <h2 className="text-2xl font-bold text-text-primary">
              No matching deals found
            </h2>
            <p className="mt-2 text-text-secondary">
              Try a different product name or reset your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-4 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-text-primary hover:border-accent hover:text-accent transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* — Filtered products grid — */}
        {!loading && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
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
