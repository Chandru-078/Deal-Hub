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

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function GoRedirect() {
  // ─── URL parameter ──────────────────────────────────────────────────────
  const { slug } = useParams();

  // ─── Component state ────────────────────────────────────────────────────
  const [notFound, setNotFound] = useState(false); // Flipped if slug has no match

  // ─── Redirect logic (runs once on mount) ────────────────────────────────
  useEffect(() => {
    const handleRedirect = async () => {
      try {
        // Step 1 — Increment the click counter via a Supabase database function.
        // We fire-and-forget the RPC; even if it fails we still want to redirect.
        await supabase.rpc('increment_click', { product_slug: slug });

        // Step 2 — Fetch the affiliate link for this product slug.
        const { data: product, error } = await supabase
          .from('products')
          .select('affiliate_link')
          .eq('slug', slug)
          .single();

        // Step 3 — Redirect or show "not found".
        if (error || !product) {
          console.error('Product not found for slug:', slug, error?.message);
          setNotFound(true);
          return;
        }

        // Hard redirect to the external affiliate URL
        window.location.href = product.affiliate_link;
      } catch (err) {
        console.error('Unexpected error during redirect:', err);
        setNotFound(true);
      }
    };

    handleRedirect();
  }, [slug]);

  // ─── "Deal not found" fallback UI ──────────────────────────────────────
  if (notFound) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        {/* Large emoji indicator */}
        <span className="text-6xl mb-4">😕</span>

        <h1 className="text-3xl font-extrabold text-text-primary">
          Deal not found
        </h1>
        <p className="mt-2 text-text-secondary max-w-md">
          The deal you're looking for doesn't exist or may have been removed.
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
