/**
 * ProductCard Component
 * -----------------------
 * Displays a single product deal card on the public homepage.
 * Shows image (lazy-loaded), deal badge, name, review snippet,
 * pricing with strikethrough, and a "Get this deal" CTA button.
 *
 * Props:
 *   - product: object with { name, image_url, badge_text, short_review,
 *              price, original_price, slug, category }
 */

import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  const {
    name,
    image_url,
    badge_text,
    short_review,
    price,
    original_price,
    slug,
    category,
  } = product

  // Calculate discount percentage if both prices exist
  const discountPercent =
    price && original_price && original_price > price
      ? Math.round(((original_price - price) / original_price) * 100)
      : null

  return (
    <article className="product-card flex flex-col h-full">
      {/* --- Deal Badge (top-left ribbon) --- */}
      {badge_text && (
        <div className="deal-badge" aria-label={`Badge: ${badge_text}`}>
          {badge_text}
        </div>
      )}

      {/* --- Product Image --- */}
      <div className="relative m-2 mb-0 flex items-center justify-center overflow-hidden rounded-xl bg-white dark:bg-white/95 border border-border-light aspect-square p-2">
        <img
          src={image_url}
          alt={name}
          loading="lazy"
          className="max-w-full max-h-full w-auto h-auto rounded-lg transition-transform duration-500 hover:scale-105"
          onError={(e) => {
            // Fallback if image fails to load
            e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect fill='%23F3F4F6' width='400' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%239CA3AF' font-family='sans-serif' font-size='16'%3EImage not available%3C/text%3E%3C/svg%3E`
          }}
        />

        {/* Discount percent badge (top-right of image frame) */}
        {discountPercent && (
          <div className="absolute top-2 right-2 bg-badge-red text-white text-xs font-bold px-2 py-0.5 rounded-md shadow-sm">
            -{discountPercent}%
          </div>
        )}
      </div>

      {/* --- Card Body --- */}
      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 gap-1.5 sm:gap-2">
        {/* Category tag */}
        <span className="text-[0.6rem] sm:text-[0.65rem] font-bold uppercase tracking-wider text-accent">
          {category}
        </span>

        {/* Product name — max 2 lines */}
        <h3 className="text-xs sm:text-sm font-bold text-text-primary leading-snug line-clamp-2 m-0">
          {name}
        </h3>

        {/* Short review — hidden on 2-col mobile to keep cards clean, shown on sm+ */}
        {short_review && (
          <p className="hidden sm:line-clamp-3 text-xs text-text-secondary leading-relaxed m-0">
            {short_review}
          </p>
        )}

        {/* Spacer to push price + button to bottom */}
        <div className="mt-auto pt-1.5 sm:pt-2">
          {/* Pricing */}
          {price != null && (
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 mb-2">
              <span className="price-current !text-base sm:!text-[1.1rem]">₹{Number(price).toLocaleString('en-IN')}</span>
              {original_price != null && original_price > price && (
                <span className="price-original !text-[0.7rem] sm:!text-[0.8rem]">₹{Number(original_price).toLocaleString('en-IN')}</span>
              )}
            </div>
          )}

          {/* CTA — always links to /go/:slug for click tracking */}
          <Link
            to={`/go/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-deal !px-3 !py-2 sm:!px-4 sm:!py-2.5 !text-xs sm:!text-[0.85rem]"
            id={`deal-btn-${slug}`}
          >
            Order Now
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="inline-block shrink-0">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>
      </div>
    </article>
  )
}
