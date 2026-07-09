/**
 * AdminDashboard.jsx
 *
 * Admin dashboard for Deal Hub.
 * - Fetches ALL products from Supabase ordered by created_at DESC.
 * - Displays summary stat cards (total products, total clicks).
 * - Renders a responsive grid of product cards with name, category badge,
 *   click count, Edit link, and Delete button.
 * - Delete uses window.confirm and removes from local state (no refetch).
 * - Shows loading spinner while fetching and an empty state when no products exist.
 * - "Add Product" button links to /admin/products/new.
 *
 * This component renders INSIDE <AdminLayout>, so no full-page wrapper needed.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AdminDashboard() {
  // ---------- State ----------
  const [products, setProducts] = useState([]);  // Product list
  const [loading, setLoading] = useState(true);   // Initial fetch loading
  const [error, setError] = useState(null);        // Fetch error message

  // ---------- Fetch Products on Mount ----------
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (fetchError) throw fetchError;

        setProducts(data || []);
      } catch (err) {
        console.error('Failed to fetch products:', err);
        setError(err.message || 'Failed to load products.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // ---------- Delete Handler ----------
  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      // Optimistically remove from local state (no full refetch needed)
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Failed to delete product:', err);
      alert('Failed to delete the product. Please try again.');
    }
  };

  // ---------- Derived Stats ----------
  const totalProducts = products.length;
  const totalClicks = products.reduce((sum, p) => sum + (p.click_count || 0), 0);

  // ---------- Loading State ----------
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary text-sm">Loading products…</p>
        </div>
      </div>
    );
  }

  // ---------- Error State ----------
  if (error) {
    return (
      <div className="flex items-center justify-center py-20 px-4">
        <div className="admin-card max-w-md w-full p-6 text-center">
          <p className="text-badge-red mb-2 font-semibold">Error</p>
          <p className="text-text-secondary text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ========== Header Row ========== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Manage your <span className="text-accent font-semibold">Deal Hub</span> products
          </p>
        </div>

        {/* Add Product CTA */}
        <Link
          to="/admin/products/new"
          className="btn-deal w-auto px-5 py-2.5 text-sm no-underline"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </Link>
      </div>

      {/* ========== Stat Cards ========== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Total Products */}
        <div className="admin-card p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-light text-accent">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-text-secondary">Total Products</p>
            <p className="text-2xl font-bold text-text-primary">{totalProducts}</p>
          </div>
        </div>

        {/* Total Clicks */}
        <div className="admin-card p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-light text-accent">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-text-secondary">Total Clicks</p>
            <p className="text-2xl font-bold text-text-primary">{totalClicks.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      {/* ========== Product List ========== */}
      {products.length === 0 ? (
        /* ---------- Empty State ---------- */
        <div className="admin-card p-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-alt text-3xl">
            📦
          </div>
          <h2 className="text-lg font-semibold text-text-primary mb-1">No products yet</h2>
          <p className="text-text-secondary text-sm mb-6">Add your first deal!</p>
          <Link to="/admin/products/new" className="btn-deal w-auto inline-flex px-5 py-2.5 text-sm no-underline">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Your First Product
          </Link>
        </div>
      ) : (
        /* ---------- Product Cards Grid ---------- */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="admin-card p-5 flex flex-col justify-between hover:border-accent/30 transition-colors"
            >
              {/* Top section: name + category */}
              <div className="mb-4">
                <h3 className="text-base font-semibold text-text-primary truncate" title={product.name}>
                  {product.name}
                </h3>

                {/* Category badge */}
                {product.category && (
                  <span className="mt-2 inline-block rounded-full bg-accent-light text-accent text-xs font-semibold px-2.5 py-0.5">
                    {product.category}
                  </span>
                )}
              </div>

              {/* Click count */}
              <div className="flex items-center gap-1.5 text-text-secondary text-sm mb-5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
                </svg>
                <span>{(product.click_count || 0).toLocaleString('en-IN')} clicks</span>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {/* Edit button — subtle outline */}
                <Link 
                  to={`/admin/products/${product.id}/edit`}
                  className="flex-1 text-center rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors no-underline"
                >
                  Edit
                </Link>

                {/* Delete button — red */}
                <button
                  onClick={() => handleDelete(product.id, product.name)}
                  className="flex-1 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm font-medium text-badge-red hover:bg-red-100 transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
