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
    <article className="product-card flex flex-col">
      {/* --- Deal Badge (top-left ribbon) --- */}
      {badge_text && (
        <div className="deal-badge" aria-label={`Badge: ${badge_text}`}>
          {badge_text}
        </div>
      )}

      {/* --- Product Image --- */}
      <div className="relative overflow-hidden bg-surface-alt aspect-square p-2">
        <img
          src={image_url}
          alt={name}
          loading="lazy"
          className="w-full h-full object-contain transition-transform duration-500 hover:scale-105"
          onError={(e) => {
            // Fallback if image fails to load
            e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect fill='%23F3F4F6' width='400' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%239CA3AF' font-family='sans-serif' font-size='16'%3EImage not available%3C/text%3E%3C/svg%3E`
          }}
        />

        {/* Discount percent overlay (bottom-right of image) */}
        {discountPercent && (
          <div className="absolute bottom-2 right-2 bg-badge-red text-white text-xs font-bold px-2 py-1 rounded-md">
            -{discountPercent}%
          </div>
        )}
      </div>

      {/* --- Card Body --- */}
      <div className="p-3.5 flex flex-col flex-1 gap-2">
        {/* Category tag */}
        <span className="text-[0.65rem] font-bold uppercase tracking-wider text-accent">
          {category}
        </span>

        {/* Product name — max 2 lines */}
        <h3 className="text-sm font-bold text-text-primary leading-snug line-clamp-2 m-0">
          {name}
        </h3>

        {/* Short review — max 3 lines */}
        {short_review && (
          <p className="text-xs text-text-secondary leading-relaxed line-clamp-3 m-0">
            {short_review}
          </p>
        )}

        {/* Spacer to push price + button to bottom */}
        <div className="mt-auto pt-2">
          {/* Pricing */}
          {price != null && (
            <div className="flex items-baseline gap-2 mb-2.5">
              <span className="price-current">₹{Number(price).toLocaleString('en-IN')}</span>
              {original_price != null && original_price > price && (
                <span className="price-original">₹{Number(original_price).toLocaleString('en-IN')}</span>
              )}
            </div>
          )}

          {/* CTA — always links to /go/:slug for click tracking */}
          <Link
            to={`/go/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-deal"
            id={`deal-btn-${slug}`}
          >
            Get this deal
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="inline-block">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>
      </div>
    </article>
  )
}
