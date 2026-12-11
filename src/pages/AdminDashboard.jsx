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
  const [revenueLogs, setRevenueLogs] = useState([]); // Revenue logs
  const [revenueTableExists, setRevenueTableExists] = useState(true); // Table compatibility
  const [needsActiveColumn, setNeedsActiveColumn] = useState(false); // Missing is_active column prompt
  const [togglingId, setTogglingId] = useState(null); // Product currently toggling status
  const [searchQuery, setSearchQuery] = useState(''); // Admin product search
  const [loading, setLoading] = useState(true);   // Initial fetch loading
  const [error, setError] = useState(null);        // Fetch error message

  const activeColumnSql =
    'ALTER TABLE products ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;';

  // ---------- Fetch Dashboard Data on Mount ----------
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // 1. Fetch products
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (productsError) throw productsError;
        setProducts(productsData || []);

        // 2. Fetch revenue logs
        const { data: logsData, error: logsError } = await supabase
          .from('revenue_logs')
          .select('amount, product_id');

        if (logsError) {
          if (logsError.message?.includes('revenue_logs') || logsError.code === '42P01') {
            setRevenueTableExists(false);
          } else {
            throw logsError;
          }
        } else {
          setRevenueLogs(logsData || []);
          setRevenueTableExists(true);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError(err.message || 'Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // ---------- Toggle Active/Hidden Handler ----------
  const handleToggleActive = async (product) => {
    const nextActive = product.is_active === false;
    setTogglingId(product.id);

    try {
      const { error: updateError } = await supabase
        .from('products')
        .update({ is_active: nextActive })
        .eq('id', product.id);

      if (updateError) {
        if (
          updateError.code === '42703' ||
          updateError.code === 'PGRST204' ||
          updateError.message?.includes('is_active')
        ) {
          setNeedsActiveColumn(true);
          return;
        }
        throw updateError;
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_active: nextActive } : p))
      );
      setNeedsActiveColumn(false);
    } catch (err) {
      console.error('Failed to toggle product status:', err);
      alert('Failed to update product visibility. Please try again.');
    } finally {
      setTogglingId(null);
    }
  };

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

  // Filter products in admin search
  const filteredProducts = searchQuery.trim()
    ? products.filter((p) => {
        const q = searchQuery.trim().toLowerCase();
        return (
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.slug?.toLowerCase().includes(q)
        );
      })
    : products;

  // ---------- Derived Stats ----------
  const totalProducts = products.length;
  const totalClicks = products.reduce((sum, p) => sum + (p.click_count || 0), 0);
  
  // Total Revenue
  const totalRevenue = revenueTableExists
    ? revenueLogs.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0)
    : 0;

  // Average EPC (Earnings Per Click)
  const averageEPC = totalClicks > 0 ? (totalRevenue / totalClicks) : 0;

  // Map product id to revenue for fast lookups
  const productRevenueMap = revenueLogs.reduce((acc, log) => {
    acc[log.product_id] = (acc[log.product_id] || 0) + (parseFloat(log.amount) || 0);
    return acc;
  }, {});

  // ---------- Loading State ----------
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary text-sm">Loading dashboard statistics…</p>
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
    <div className="space-y-6">
      {/* Setup Prompt for is_active column (only shown if toggled before SQL is run) */}
      {needsActiveColumn && (
        <div className="admin-card p-4 border-l-4 border-accent bg-accent-light/60 dark:bg-accent-light space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-text-primary">One-Time SQL Needed for Hide/Active Toggle</p>
              <p className="text-xs text-text-secondary">
                Run this line in your Supabase <strong>SQL Editor</strong> to enable hiding expired deals without deleting revenue stats:
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(activeColumnSql)}
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover transition-colors cursor-pointer border-none shrink-0"
            >
              Copy SQL
            </button>
          </div>
          <pre className="rounded-lg bg-gray-950 text-gray-100 p-3 text-xs font-mono overflow-x-auto select-all m-0">
            {activeColumnSql}
          </pre>
        </div>
      )}

      {/* Setup Prompt for DB Table */}
      {!revenueTableExists && (
        <div className="admin-card p-4 border-l-4 border-accent bg-accent-light/60 dark:bg-accent-light flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">💡</span>
            <div>
              <p className="text-sm font-bold text-text-primary">Unlock Affiliate Revenue Tracking</p>
              <p className="text-xs text-text-secondary">Configure the Supabase database to start logging sales and tracking EPC metrics.</p>
            </div>
          </div>
          <Link
            to="/admin/revenue"
            className="text-xs font-bold text-accent hover:text-accent-hover hover:underline shrink-0"
          >
            Setup Now →
          </Link>
        </div>
      )}

      {/* ========== Header Row ========== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
          className="btn-deal w-full sm:w-auto px-5 py-2.5 text-sm no-underline"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </Link>
      </div>

      {/* ========== Stat Cards ========== */}
      <div className={`grid grid-cols-1 ${revenueTableExists ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2'} gap-4`}>
        {/* Total Products */}
        <div className="admin-card p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-light text-accent">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-text-secondary font-medium">Total Products</p>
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
            <p className="text-xs text-text-secondary font-medium">Total Clicks</p>
            <p className="text-2xl font-bold text-text-primary">{totalClicks.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Total Revenue */}
        {revenueTableExists && (
          <div className="admin-card p-5 flex items-center gap-4 border-l-4 border-badge-green">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 dark:bg-green-950/40 text-badge-green">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-text-secondary font-medium">Total Revenue</p>
              <p className="text-2xl font-bold text-text-primary">₹{totalRevenue.toLocaleString('en-IN')}</p>
            </div>
          </div>
        )}

        {/* Average EPC */}
        {revenueTableExists && (
          <div className="admin-card p-5 flex items-center gap-4 border-l-4 border-badge-blue">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/40 text-badge-blue">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-text-secondary font-medium">Average EPC</p>
              <p className="text-2xl font-bold text-text-primary">₹{averageEPC.toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>

      {/* ========== Product List ========== */}
      {products.length > 0 && (
        <div className="relative max-w-md">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
            />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your products…"
            aria-label="Search admin products"
            className="admin-input appearance-none !pl-9"
          />
        </div>
      )}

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
        filteredProducts.length === 0 ? (
          <div className="admin-card p-10 text-center">
            <p className="text-sm font-semibold text-text-primary">No matching products</p>
            <p className="text-xs text-text-secondary mt-1">Try a different search term.</p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const isActive = product.is_active !== false;

            return (
            <div
              key={product.id}
              className={`admin-card p-5 flex flex-col justify-between hover:border-accent/30 transition-colors ${
                !isActive ? 'opacity-70' : ''
              }`}
            >
              {/* Top section: name + category + visibility status */}
              <div className="mb-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-text-primary truncate" title={product.name}>
                    {product.name}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      isActive
                        ? 'bg-green-50 text-badge-green dark:bg-green-950/40'
                        : 'bg-surface-hover text-text-muted'
                    }`}
                  >
                    {isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>

                {/* Category badge */}
                {product.category && (
                  <span className="mt-2 inline-block rounded-full bg-accent-light text-accent text-xs font-semibold px-2.5 py-0.5">
                    {product.category}
                  </span>
                )}
              </div>

              {/* Click count & Earnings */}
              <div className="space-y-1.5 text-text-secondary text-xs mb-5">
                <div className="flex items-center gap-1.5">
                  <svg className="h-4 w-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" />
                  </svg>
                  <span>{(product.click_count || 0).toLocaleString('en-IN')} clicks</span>
                </div>

                {revenueTableExists && (
                  <>
                    <div className="flex items-center gap-1.5 font-medium text-text-primary">
                      <svg className="h-4 w-4 text-badge-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8" />
                      </svg>
                      <span>₹{(productRevenueMap[product.id] || 0).toFixed(2)} earned</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-text-muted">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <span>
                        EPC: <span className="font-semibold text-accent">₹{((productRevenueMap[product.id] || 0) / (product.click_count || 1)).toFixed(2)}</span>
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {/* Toggle Active/Hidden */}
                <button
                  type="button"
                  disabled={togglingId === product.id}
                  onClick={() => handleToggleActive(product)}
                  className="flex-1 rounded-lg border border-border px-2.5 py-2 text-xs font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors cursor-pointer bg-transparent disabled:opacity-50"
                >
                  {togglingId === product.id ? '…' : isActive ? 'Hide' : 'Activate'}
                </button>

                {/* Edit button — subtle outline */}
                <Link 
                  to={`/admin/products/${product.id}/edit`}
                  className="flex-1 text-center rounded-lg border border-border px-2.5 py-2 text-xs font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors no-underline"
                >
                  Edit
                </Link>

                {/* Delete button — red */}
                <button
                  type="button"
                  onClick={() => handleDelete(product.id, product.name)}
                  className="flex-1 rounded-lg bg-red-50 border border-red-200 dark:bg-red-950/40 dark:border-red-800/60 px-2.5 py-2 text-xs font-medium text-badge-red hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
            );
          })}
        </div>
        )
      )}
    </div>
  );
}
