/**
 * CategoryFilter Component
 * --------------------------
 * A horizontally scrollable row of pill buttons for filtering products.
 * Clicking a pill calls onCategoryChange(category) to filter products.
 *
 * Props:
 *   - activeCategory: string — the currently selected category
 *   - onCategoryChange: (category: string) => void
 */

// All available categories — "All" shows everything
const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home', 'Beauty', 'Mobiles', 'Other']

// Emoji icons for each category (adds visual flair)
const CATEGORY_ICONS = {
  All: '✨',
  Electronics: '💻',
  Fashion: '👗',
  Home: '🏠',
  Beauty: '💄',
  Mobiles: '📱',
  Other: '📦',
}

export default function CategoryFilter({ activeCategory, onCategoryChange }) {
  return (
    <div className="pills-scroll flex gap-2 py-2">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          onClick={() => onCategoryChange(category)}
          className={`pill ${activeCategory === category ? 'active' : ''}`}
        >
          {/* Category emoji + name */}
          <span className="mr-1.5">{CATEGORY_ICONS[category]}</span>
          {category}
        </button>
      ))}
    </div>
  )
}
