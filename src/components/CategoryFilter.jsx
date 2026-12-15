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

// Crisp, uniform vector icons for each category (inherits currentColor)
function CategoryIcon({ category }) {
  const props = {
    className: 'w-3.5 h-3.5 shrink-0',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (category) {
    case 'All':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      )
    case 'Electronics':
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M2 20h20" />
        </svg>
      )
    case 'Fashion':
      return (
        <svg {...props}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      )
    case 'Home':
      return (
        <svg {...props}>
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      )
    case 'Beauty':
      return (
        <svg {...props}>
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        </svg>
      )
    case 'Mobiles':
      return (
        <svg {...props}>
          <rect x="5" y="2" width="14" height="20" rx="2.5" />
          <path d="M12 18h.01" />
        </svg>
      )
    case 'Other':
    default:
      return (
        <svg {...props}>
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      )
  }
}

export default function CategoryFilter({ activeCategory, onCategoryChange }) {
  return (
    <div className="pills-scroll flex gap-2 py-2">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onCategoryChange(category)}
          className={`pill gap-1.5 ${activeCategory === category ? 'active' : ''}`}
        >
          <CategoryIcon category={category} />
          <span>{category}</span>
        </button>
      ))}
    </div>
  )
}
