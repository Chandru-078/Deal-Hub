/**
 * AdminProductNew.jsx
 *
 * "Add New Product" page for Deal Hub admin.
 * - Renders the shared `ProductForm` component in `create` mode.
 * - On submit, inserts the product data into the Supabase `products` table.
 * - Navigates back to /admin on success.
 * - Displays an inline error alert if the insert fails.
 *
 * This component renders INSIDE <AdminLayout>.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ProductForm from '../components/ProductForm';

export default function AdminProductNew() {
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  /**
   * Handle form submission — insert new product into Supabase.
   */
  const handleSubmit = async (formData) => {
    setError(null);
    setSaving(true);

    try {
      const { error: insertError } = await supabase
        .from('products')
        .insert([formData]);

      if (insertError) throw insertError;

      // Success → navigate to admin dashboard
      navigate('/admin', { replace: true });
    } catch (err) {
      console.error('Failed to create product:', err);
      setError(err.message || 'Failed to create the product. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">
          Add New Product
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Create a new deal for <span className="text-accent font-semibold">Deal Hub</span>
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg bg-red-50 border border-red-200 dark:bg-red-950/40 dark:border-red-800/60 px-4 py-3 text-sm text-badge-red flex items-start gap-2"
        >
          <svg
            className="h-5 w-5 shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Product Form (create mode) */}
      <div className="max-w-2xl">
        <ProductForm mode="create" onSubmit={handleSubmit} loading={saving} />
      </div>
    </div>
  );
}
