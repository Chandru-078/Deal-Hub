/**
 * AdminProductEdit.jsx
 *
 * "Edit Product" page for Deal Hub admin.
 * - Reads the product `:id` from the URL via useParams().
 * - Fetches the product from Supabase on mount.
 * - Renders the shared `ProductForm` in `edit` mode with fetched data.
 * - On submit, updates the product row in Supabase, then navigates to /admin.
 * - Handles loading, not-found, and error states.
 *
 * This component renders INSIDE <AdminLayout>.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ProductForm from '../components/ProductForm';

export default function AdminProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Fetch product on mount
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data, error: queryError } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        if (queryError) throw queryError;

        if (!data) {
          setFetchError('Product not found. It may have been deleted.');
          return;
        }

        setProduct(data);
      } catch (err) {
        console.error('Failed to fetch product:', err);
        setFetchError(err.message || 'Failed to load the product.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  /**
   * Handle form submission — update the product in Supabase.
   */
  const handleSubmit = async (formData) => {
    setSubmitError(null);
    setSaving(true);

    try {
      const { error: updateError } = await supabase
        .from('products')
        .update(formData)
        .eq('id', id);

      if (updateError) throw updateError;

      navigate('/admin', { replace: true });
    } catch (err) {
      console.error('Failed to update product:', err);
      setSubmitError(err.message || 'Failed to update the product. Please try again.');
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary text-sm">Loading product…</p>
        </div>
      </div>
    );
  }

  // Fetch Error / Not Found
  if (fetchError) {
    return (
      <div className="flex items-center justify-center py-20 px-4">
        <div className="admin-card max-w-md w-full p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40 text-3xl">
            ⚠️
          </div>
          <h2 className="text-lg font-semibold text-text-primary mb-2">Product Not Found</h2>
          <p className="text-text-secondary text-sm mb-6">{fetchError}</p>
          <button
            onClick={() => navigate('/admin')}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors cursor-pointer bg-transparent"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">
          Edit Product
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Update details for{' '}
          <span className="text-accent font-semibold">
            {product?.name || 'this product'}
          </span>
        </p>
      </div>

      {/* Submit Error Alert */}
      {submitError && (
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
          <span>{submitError}</span>
        </div>
      )}

      {/* Product Form (edit mode) */}
      <div className="max-w-2xl">
        <ProductForm
          mode="edit"
          initialData={product}
          onSubmit={handleSubmit}
          loading={saving}
        />
      </div>
    </div>
  );
}
