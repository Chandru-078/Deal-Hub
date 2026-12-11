/**
 * ProductForm Component — Shared Add/Edit Form
 * ------------------------------------------------
 * Used by both AdminProductNew and AdminProductEdit pages.
 * Handles all fields from the products table schema.
 *
 * Props:
 *   - mode: 'create' | 'edit'
 *   - initialData: object (only for edit mode — pre-fills the form)
 *   - onSubmit: (formData) => Promise<void> — called when form is submitted
 *   - loading: boolean — disables the form while saving
 */

import { useState, useEffect } from 'react'

// Fixed category options — matches the database CHECK constraint
const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Mobiles', 'Other']

/**
 * Generate a URL-safe slug from a product name.
 * Example: "Samsung Galaxy S24 Ultra" → "samsung-galaxy-s24-ultra"
 */
function generateSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')  // Remove special characters
    .replace(/\s+/g, '-')           // Replace spaces with hyphens
    .replace(/-+/g, '-')            // Collapse multiple hyphens
    .replace(/^-|-$/g, '')          // Trim leading/trailing hyphens
}

export default function ProductForm({ mode = 'create', initialData = null, onSubmit, loading = false }) {
  // --- Form state ---
  const [formData, setFormData] = useState({
    name: '',
    category: 'Electronics',
    image_url: '',
    short_review: '',
    price: '',
    original_price: '',
    badge_text: '',
    affiliate_link: '',
    slug: '',
  })

  // --- Validation errors ---
  const [errors, setErrors] = useState({})

  // Pre-fill form when editing an existing product
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setFormData({
        name: initialData.name || '',
        category: initialData.category || 'Electronics',
        image_url: initialData.image_url || '',
        short_review: initialData.short_review || '',
        price: initialData.price != null ? String(initialData.price) : '',
        original_price: initialData.original_price != null ? String(initialData.original_price) : '',
        badge_text: initialData.badge_text || '',
        affiliate_link: initialData.affiliate_link || '',
        slug: initialData.slug || '',
      })
    }
  }, [mode, initialData])

  /**
   * Handle input changes.
   * Auto-generates slug from name in create mode.
   */
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => {
      const updated = { ...prev, [name]: value }

      // Auto-generate slug when name changes (only in create mode)
      if (name === 'name' && mode === 'create') {
        updated.slug = generateSlug(value)
      }

      return updated
    })

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  /**
   * Validate required fields before submission.
   * Returns true if valid, false otherwise.
   */
  const validate = () => {
    const newErrors = {}

    if (!formData.name.trim()) newErrors.name = 'Product name is required'
    if (!formData.category) newErrors.category = 'Category is required'
    if (!formData.image_url.trim()) newErrors.image_url = 'Image URL is required'
    if (!formData.affiliate_link.trim()) newErrors.affiliate_link = 'Affiliate link is required'
    if (!formData.slug.trim()) newErrors.slug = 'Slug is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /**
   * Handle form submission.
   * Validates, then passes cleaned data to the onSubmit callback.
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    // Clean up data before sending — convert numeric fields, trim strings
    const cleanedData = {
      name: formData.name.trim(),
      category: formData.category,
      image_url: formData.image_url.trim(),
      short_review: formData.short_review.trim() || null,
      price: formData.price ? parseFloat(formData.price) : null,
      original_price: formData.original_price ? parseFloat(formData.original_price) : null,
      badge_text: formData.badge_text.trim() || null,
      affiliate_link: formData.affiliate_link.trim(),
      slug: formData.slug.trim(),
    }

    await onSubmit(cleanedData)
  }

  return (
    <form onSubmit={handleSubmit} className="admin-card p-5 sm:p-6 space-y-5">
      {/* --- Product Name --- */}
      <div>
        <label htmlFor="product-name" className="block text-sm font-semibold text-text-primary mb-1.5">
          Product Name <span className="text-badge-red">*</span>
        </label>
        <input
          id="product-name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Samsung Galaxy S24 Ultra"
          className="admin-input"
        />
        {errors.name && <p className="text-badge-red text-xs mt-1">{errors.name}</p>}
      </div>

      {/* --- Category Dropdown --- */}
      <div>
        <label htmlFor="product-category" className="block text-sm font-semibold text-text-primary mb-1.5">
          Category <span className="text-badge-red">*</span>
        </label>
        <select
          id="product-category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="admin-input"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        {errors.category && <p className="text-badge-red text-xs mt-1">{errors.category}</p>}
      </div>

      {/* --- Image URL --- */}
      <div>
        <label htmlFor="product-image" className="block text-sm font-semibold text-text-primary mb-1.5">
          Image URL <span className="text-badge-red">*</span>
        </label>
        <input
          id="product-image"
          type="url"
          name="image_url"
          value={formData.image_url}
          onChange={handleChange}
          placeholder="https://example.com/product-image.jpg"
          className="admin-input"
        />
        {errors.image_url && <p className="text-badge-red text-xs mt-1">{errors.image_url}</p>}
        {/* Live image preview */}
        {formData.image_url && (
          <div className="mt-2 w-20 h-20 rounded-lg overflow-hidden border border-border bg-surface-alt p-1">
            <img
              src={formData.image_url}
              alt="Preview"
              className="w-full h-full object-contain"
              onError={(e) => { e.target.style.display = 'none' }}
            />
          </div>
        )}
      </div>

      {/* --- Short Review --- */}
      <div>
        <label htmlFor="product-review" className="block text-sm font-semibold text-text-primary mb-1.5">
          Short Review / Description
        </label>
        <textarea
          id="product-review"
          name="short_review"
          value={formData.short_review}
          onChange={handleChange}
          placeholder="Write a 2-3 line review that will appear on the product card..."
          rows={3}
          className="admin-input"
        />
        <p className="text-xs text-text-muted mt-1">
          {formData.short_review.length}/200 characters (recommended)
        </p>
      </div>

      {/* --- Price and Original Price (side by side on sm+) --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="product-price" className="block text-sm font-semibold text-text-primary mb-1.5">
            Price (₹)
          </label>
          <input
            id="product-price"
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            placeholder="999"
            min="0"
            step="0.01"
            className="admin-input"
          />
        </div>
        <div>
          <label htmlFor="product-original-price" className="block text-sm font-semibold text-text-primary mb-1.5">
            Original Price (₹)
          </label>
          <input
            id="product-original-price"
            type="number"
            name="original_price"
            value={formData.original_price}
            onChange={handleChange}
            placeholder="1499"
            min="0"
            step="0.01"
            className="admin-input"
          />
          <p className="text-xs text-text-muted mt-1">Shown as strikethrough</p>
        </div>
      </div>

      {/* --- Badge Text --- */}
      <div>
        <label htmlFor="product-badge" className="block text-sm font-semibold text-text-primary mb-1.5">
          Badge Text
        </label>
        <input
          id="product-badge"
          type="text"
          name="badge_text"
          value={formData.badge_text}
          onChange={handleChange}
          placeholder="e.g. 40% OFF, Bestseller, Trending, Hot Deal"
          className="admin-input"
        />
        <p className="text-xs text-text-muted mt-1">
          Appears as a ribbon on the product card. Leave empty for no badge.
        </p>
      </div>

      {/* --- Affiliate Link --- */}
      <div>
        <label htmlFor="product-link" className="block text-sm font-semibold text-text-primary mb-1.5">
          Affiliate Link <span className="text-badge-red">*</span>
        </label>
        <input
          id="product-link"
          type="url"
          name="affiliate_link"
          value={formData.affiliate_link}
          onChange={handleChange}
          placeholder="https://ekaro.in/your-affiliate-link"
          className="admin-input"
        />
        {errors.affiliate_link && <p className="text-badge-red text-xs mt-1">{errors.affiliate_link}</p>}
      </div>

      {/* --- Slug --- */}
      <div>
        <label htmlFor="product-slug" className="block text-sm font-semibold text-text-primary mb-1.5">
          Slug <span className="text-badge-red">*</span>
        </label>
        <input
          id="product-slug"
          type="text"
          name="slug"
          value={formData.slug}
          onChange={handleChange}
          placeholder="samsung-galaxy-s24-ultra"
          className="admin-input"
          readOnly={mode === 'create'}
        />
        <p className="text-xs text-text-muted mt-1">
          {mode === 'create'
            ? 'Auto-generated from the product name. Used in the redirect URL: /go/slug'
            : 'Edit carefully — changing this breaks existing shared links.'}
        </p>
        {errors.slug && <p className="text-badge-red text-xs mt-1">{errors.slug}</p>}
      </div>

      {/* --- Submit Button --- */}
      <button
        type="submit"
        disabled={loading}
        className="btn-deal w-full text-base py-3 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Saving...
          </span>
        ) : (
          mode === 'create' ? '+ Add Product' : 'Update Product'
        )}
      </button>
    </form>
  )
}
