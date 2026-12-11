/**
 * GoRedirect.jsx — Affiliate Link Redirect Handler
 *
 * Mounted at the `/go/:slug` route. This page acts as an intermediary that:
 *  1. Extracts the product `slug` from the URL via React Router's useParams.
 *  2. Fires a Supabase RPC call (`increment_click`) to track the outbound click.
 *  3. Fetches the matching product's `affiliate_link` from the `products` table.
 *  4. Performs a hard redirect to the affiliate URL via `window.location.href`.
 *
 * Edge cases:
 *  - If no product matches the slug, a "Deal not found" screen is displayed
 *    with a link back to the homepage.
 *  - While the async work is in-flight the user sees a branded loading spinner
 *    so the redirect feels intentional rather than broken.
 */

import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function GoRedirect() {
  // ─── URL parameter ──────────────────────────────────────────────────────
  const { slug } = useParams();

  // ─── Component state ────────────────────────────────────────────────────
  const [notFound, setNotFound] = useState(false); // Flipped if slug has no match or is inactive
  const trackedSlugRef = useRef(null);

  // ─── Redirect logic (runs once per slug) ────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const handleRedirect = async () => {
      try {
        // Fetch the product first/in parallel with click tracking (avoid double-counting in StrictMode)
        const productPromise = supabase
          .from('products')
          .select('*')
          .eq('slug', slug)
          .single();

        const clickPromise =
          trackedSlugRef.current !== slug
            ? (() => {
                trackedSlugRef.current = slug;
                return supabase.rpc('increment_click', { product_slug: slug });
              })()
            : Promise.resolve();

        const [{ data: product, error }] = await Promise.all([
          productPromise,
          clickPromise,
        ]);

        if (cancelled) return;

        // Redirect or show "not found" (including hidden/expired deals)
        if (error || !product || product.is_active === false) {
          if (error) {
            console.error('Product not found for slug:', slug, error.message);
          }
          setNotFound(true);
          return;
        }

        // Hard redirect to the external affiliate URL
        window.location.href = product.affiliate_link;
      } catch (err) {
        if (!cancelled) {
          console.error('Unexpected error during redirect:', err);
          setNotFound(true);
        }
      }
    };

    handleRedirect();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // ─── "Deal not found" fallback UI ──────────────────────────────────────
  if (notFound) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        {/* Large emoji indicator */}
        <span className="text-6xl mb-4">😕</span>

        <h1 className="text-3xl font-extrabold text-text-primary">
          Deal not found or expired
        </h1>
        <p className="mt-2 text-text-secondary max-w-md">
          The deal you're looking for has expired, doesn't exist, or may have been removed.
        </p>

        {/* CTA back to homepage */}
        <Link
          to="/"
          className="mt-6 inline-block bg-[#FF6B00] hover:bg-[#e55f00] text-white font-semibold px-6 py-3 rounded-xl transition-colors no-underline"
        >
          ← Back to Deals
        </Link>
      </main>
    );
  }

  // ─── Loading / redirecting UI ──────────────────────────────────────────
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      {/* Brand logo text */}
      <h1 className="text-3xl font-extrabold text-[#FF6B00] mb-6">
        Deal Hub
      </h1>

      {/*
       * CSS Spinner
       * A simple circular spinner built with borders. The top border is
       * transparent so only three-quarters of the ring is visible, and
       * Tailwind's `animate-spin` rotates it continuously.
       */}
      <div
        className="w-12 h-12 border-4 border-[#FF6B00] border-t-transparent rounded-full animate-spin mb-6"
        role="status"
        aria-label="Loading"
      />

      <p className="text-lg text-text-secondary font-medium">
        Redirecting you to the deal…
      </p>
    </main>
  );
}
