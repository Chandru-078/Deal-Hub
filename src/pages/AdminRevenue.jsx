import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function AdminRevenue() {
  // ---------- State ----------
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tableExists, setTableExists] = useState(true);
  const [submitError, setSubmitError] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // ---------- Form State ----------
  const [formData, setFormData] = useState({
    product_id: '',
    amount: '',
    source: 'EarnKaro',
    custom_source: '',
    notes: '',
    logged_date: new Date().toISOString().split('T')[0],
  });

  // ---------- Fetch Data ----------
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch products for the dropdown
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('id, name')
        .order('name');
      
      if (productsError) throw productsError;
      setProducts(productsData || []);

      // Fetch revenue logs with related product names
      const { data: logsData, error: logsError } = await supabase
        .from('revenue_logs')
        .select('*, products(name)')
        .order('created_at', { ascending: false });

      if (logsError) {
        // If table doesn't exist, code is usually 'P0001' or message mentions 'relation "revenue_logs" does not exist'
        if (logsError.message?.includes('revenue_logs') || logsError.code === '42P01') {
          setTableExists(false);
        } else {
          throw logsError;
        }
      } else {
        setLogs(logsData || []);
        setTableExists(true);
      }
    } catch (err) {
      console.error('Error fetching revenue data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Set default product_id once products load
  useEffect(() => {
    if (products.length > 0 && !formData.product_id) {
      setFormData((prev) => ({ ...prev, product_id: products[0].id }));
    }
  }, [products]);

  // ---------- Form Submission ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    const amountNum = parseFloat(formData.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setSubmitError('Please enter a valid amount greater than zero.');
      return;
    }

    if (!formData.product_id) {
      setSubmitError('Please select a product.');
      return;
    }

    setSaving(true);
    try {
      const finalSource = formData.source === 'Other' 
        ? (formData.custom_source.trim() || 'Other') 
        : formData.source;

      // Construct transaction timestamp using selected logged_date
      const timestamp = new Date(formData.logged_date).toISOString();

      const { data, error } = await supabase
        .from('revenue_logs')
        .insert([
          {
            product_id: formData.product_id,
            amount: amountNum,
            source: finalSource,
            notes: formData.notes.trim() || null,
            created_at: timestamp,
          }
        ])
        .select('*, products(name)');

      if (error) throw error;

      // Optimistically append new log
      if (data && data[0]) {
        setLogs((prev) => [data[0], ...prev]);
      }

      // Reset form (keep product, source, and date selected for ease of logging multiple items)
      setFormData((prev) => ({
        ...prev,
        amount: '',
        notes: '',
      }));

      triggerToast('Revenue logged successfully!');
    } catch (err) {
      console.error('Failed to log revenue:', err);
      setSubmitError(err.message || 'Failed to save transaction.');
    } finally {
      setSaving(false);
    }
  };

  // ---------- Delete Handler ----------
  const handleDeleteLog = async (logId) => {
    const confirmed = window.confirm('Are you sure you want to delete this revenue entry?');
    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('revenue_logs')
        .delete()
        .eq('id', logId);

      if (error) throw error;

      // Optimistically remove from UI
      setLogs((prev) => prev.filter((item) => item.id !== logId));
      triggerToast('Revenue record deleted.');
    } catch (err) {
      console.error('Failed to delete log:', err);
      alert('Failed to delete revenue log. Please try again.');
    }
  };

  // ---------- Toast Notification Trigger ----------
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // ---------- Calculate Statistics ----------
  const totalRevenue = logs.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

  // Month-to-date calculation
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const monthlyRevenue = logs
    .filter((item) => new Date(item.created_at) >= startOfMonth)
    .reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

  // Last 30 days calculation
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const last30DaysRevenue = logs
    .filter((item) => new Date(item.created_at) >= thirtyDaysAgo)
    .reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

  // Earnings by platform breakdown
  const sourceTotals = logs.reduce((acc, item) => {
    const s = item.source || 'Other';
    acc[s] = (acc[s] || 0) + (parseFloat(item.amount) || 0);
    return acc;
  }, {});

  // Group by products to find top earning products
  const productTotalsMap = logs.reduce((acc, item) => {
    const pId = item.product_id;
    const pName = item.products?.name || 'Unknown Product';
    if (!acc[pId]) {
      acc[pId] = { name: pName, amount: 0 };
    }
    acc[pId].amount += parseFloat(item.amount) || 0;
    return acc;
  }, {});

  const topProducts = Object.values(productTotalsMap)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);

  // ---------- SQL Setup Code String ----------
  const sqlSetupCode = `-- 1. Create the revenue_logs table
CREATE TABLE revenue_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL CHECK (amount >= 0),
  source TEXT NOT NULL DEFAULT 'Other',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Enable Row Level Security
ALTER TABLE revenue_logs ENABLE ROW LEVEL SECURITY;

-- 3. Create policies for admin actions (authenticated users)
CREATE POLICY "Authenticated users can read logs"
  ON revenue_logs FOR SELECT
  TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert logs"
  ON revenue_logs FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can delete logs"
  ON revenue_logs FOR DELETE
  TO authenticated USING (true);`;

  // ---------- DB Table Missing Fallback UI ----------
  if (!tableExists) {
    return (
      <div className="space-y-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Revenue Tracker Setup</h1>
          <p className="text-sm text-text-secondary mt-1 font-medium">To get started tracking your earnings, please set up the database table.</p>
        </div>

        <div className="admin-card p-5 sm:p-6 border-l-4 border-accent bg-accent-light/60 dark:bg-accent-light shadow-sm">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <span className="text-3xl mt-0.5">⚙️</span>
            <div className="flex-1 min-w-0 w-full">
              <h2 className="text-lg font-bold text-text-primary mb-2">Step-by-step Supabase Setup Required</h2>
              <p className="text-sm text-text-secondary mb-4 leading-relaxed">
                We need to create the <code className="bg-orange-100 dark:bg-orange-950/60 text-accent font-semibold px-1.5 py-0.5 rounded text-xs font-mono">revenue_logs</code> table in your Supabase database before we can save or read transactions.
              </p>
              
              <ol className="list-decimal list-inside text-sm text-text-secondary space-y-2 mb-6">
                <li>Log in to your <strong>Supabase Dashboard</strong>.</li>
                <li>Go to the <strong>SQL Editor</strong> in the left-hand menu.</li>
                <li>Click <strong>New Query</strong>.</li>
                <li>Copy the SQL script below and paste it into the editor.</li>
                <li>Click <strong>Run</strong> in the bottom right corner of the SQL Editor.</li>
                <li>Refresh this page!</li>
              </ol>

              <div className="relative border border-border rounded-lg bg-gray-950 p-4">
                <div className="text-xs text-text-muted mb-2 flex justify-between items-center">
                  <span className="font-semibold text-gray-400">SQL SETUP SCRIPT</span>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(sqlSetupCode);
                      triggerToast('SQL script copied to clipboard!');
                    }}
                    className="text-accent hover:text-accent-hover font-bold hover:underline cursor-pointer bg-none border-none text-xs"
                  >
                    Copy Script
                  </button>
                </div>
                <pre className="text-gray-100 text-xs overflow-x-auto font-mono leading-relaxed max-h-72 select-all">
                  {sqlSetupCode}
                </pre>
              </div>
            </div>
          </div>
        </div>
        
        {/* Toast */}
        {showToast && <div className="toast">{toastMessage}</div>}
      </div>
    );
  }

  // ---------- Loading UI ----------
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-text-secondary text-sm">Loading tracker details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ========== Header Row ========== */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">Revenue Tracker</h1>
        <p className="text-sm text-text-secondary mt-1">
          Monitor your affiliate conversion earnings and performance stats
        </p>
      </div>

      {/* ========== Stat Cards ========== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Monthly Earnings */}
        <div className="admin-card p-5 flex items-center gap-4 border-l-4 border-[#8B5CF6]">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/40 text-[#8B5CF6] shrink-0">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-text-secondary">Earnings (This Month)</p>
            <p className="text-2xl font-extrabold text-text-primary">₹{monthlyRevenue.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Last 30 Days */}
        <div className="admin-card p-5 flex items-center gap-4 border-l-4 border-accent">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 dark:bg-orange-950/40 text-accent shrink-0">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-text-secondary">Earnings (Last 30 Days)</p>
            <p className="text-2xl font-extrabold text-text-primary">₹{last30DaysRevenue.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Total Earnings */}
        <div className="admin-card p-5 flex items-center gap-4 border-l-4 border-badge-green">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 dark:bg-green-950/40 text-badge-green shrink-0">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-text-secondary">Total Earnings</p>
            <p className="text-2xl font-extrabold text-text-primary font-mono">₹{totalRevenue.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      {/* ========== Main Workspace Grid ========== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Logger Form & Top earners */}
        <div className="lg:col-span-1 space-y-6">
          {/* Logger Card */}
          <div className="admin-card p-5">
            <h2 className="text-base font-bold text-text-primary mb-4 flex items-center gap-2">
              <span>✍️</span> Log New Commission
            </h2>

            {submitError && (
              <div role="alert" className="mb-4 text-xs text-badge-red bg-red-50 dark:bg-red-950/40 p-2.5 rounded-lg border border-red-200 dark:border-red-800/60">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product */}
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">Select Product</label>
                {products.length === 0 ? (
                  <p className="text-xs text-text-muted py-1">No products found. Please add a product first.</p>
                ) : (
                  <select
                    name="product_id"
                    value={formData.product_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, product_id: e.target.value }))}
                    className="admin-input text-xs"
                    required
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">Commission Earned (₹)</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="e.g. 150.50"
                  step="0.01"
                  min="0.01"
                  className="admin-input text-xs"
                  required
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">Transaction Date</label>
                <input
                  type="date"
                  name="logged_date"
                  value={formData.logged_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, logged_date: e.target.value }))}
                  className="admin-input text-xs font-sans"
                  required
                />
              </div>

              {/* Source/Network */}
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">Affiliate Program</label>
                <select
                  name="source"
                  value={formData.source}
                  onChange={(e) => setFormData(prev => ({ ...prev, source: e.target.value }))}
                  className="admin-input text-xs"
                >
                  <option value="EarnKaro">EarnKaro</option>
                  <option value="Amazon Associates">Amazon Associates</option>
                  <option value="Flipkart Affiliate">Flipkart Affiliate</option>
                  <option value="Other">Other (Custom)</option>
                </select>
              </div>

              {/* Custom Source Input (only shown if Other chosen) */}
              {formData.source === 'Other' && (
                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-1">Custom Platform Name</label>
                  <input
                    type="text"
                    name="custom_source"
                    value={formData.custom_source}
                    onChange={(e) => setFormData(prev => ({ ...prev, custom_source: e.target.value }))}
                    placeholder="e.g. Cuelinks, Hostinger"
                    className="admin-input text-xs"
                    required
                  />
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-text-primary mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  name="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Order ID, quantity, etc."
                  className="admin-input text-xs"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving || products.length === 0}
                className="btn-deal w-full py-2.5 text-xs font-semibold transition-all cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Transaction'}
              </button>
            </form>
          </div>

          {/* Top Products Card */}
          <div className="admin-card p-5">
            <h2 className="text-base font-bold text-text-primary mb-4 flex items-center gap-2">
              <span>🏆</span> Top Earning Deals
            </h2>
            {topProducts.length === 0 ? (
              <p className="text-xs text-text-muted py-2">No earnings logged yet.</p>
            ) : (
              <div className="space-y-3">
                {topProducts.map((p, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs p-2.5 rounded-lg bg-surface-alt border border-border-light">
                    <span className="font-semibold text-text-primary truncate max-w-[160px]" title={p.name}>
                      {idx + 1}. {p.name}
                    </span>
                    <span className="font-mono font-bold text-[#FF6B00]">₹{p.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Log table & Program distribution */}
        <div className="lg:col-span-2 space-y-6">
          {/* Distribution card */}
          <div className="admin-card p-5">
            <h2 className="text-base font-bold text-text-primary mb-4 flex items-center gap-2">
              <span>📊</span> Platform Earnings Share
            </h2>
            {Object.keys(sourceTotals).length === 0 ? (
              <p className="text-xs text-text-muted py-2">No data recorded.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(sourceTotals).map(([source, amount]) => {
                  const percent = Math.round((amount / (totalRevenue || 1)) * 100);
                  let colorClass = 'bg-accent';
                  if (source === 'EarnKaro') colorClass = 'bg-[#FF3D00]';
                  else if (source === 'Amazon Associates') colorClass = 'bg-badge-blue';
                  else if (source === 'Flipkart Affiliate') colorClass = 'bg-badge-purple';
                  else colorClass = 'bg-badge-green';

                  return (
                    <div key={source} className="p-3 rounded-lg border border-border-light bg-surface-alt flex flex-col justify-center">
                      <div className="flex justify-between items-center text-xs font-semibold mb-1 text-text-secondary">
                        <span>{source}</span>
                        <span>₹{amount.toFixed(2)} ({percent}%)</span>
                      </div>
                      <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                        <div className={`h-full ${colorClass}`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Logs Table */}
          <div className="admin-card p-5 overflow-hidden">
            <h2 className="text-base font-bold text-text-primary mb-4 flex items-center gap-2">
              <span>📅</span> Commission Logs
            </h2>

            {logs.length === 0 ? (
              <div className="text-center py-10">
                <span className="text-3xl mb-2 inline-block">📝</span>
                <p className="text-xs text-text-secondary font-semibold">No commission records yet</p>
                <p className="text-[11px] text-text-muted mt-1">Log your first sale in the panel on the left.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-text-secondary font-bold">
                      <th className="py-2.5 text-left">Date</th>
                      <th className="py-2.5 text-left">Product</th>
                      <th className="py-2.5 text-left">Platform</th>
                      <th className="py-2.5 text-left">Amount</th>
                      <th className="py-2.5 text-left hidden sm:table-cell">Notes</th>
                      <th className="py-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light text-text-primary">
                    {logs.map((item) => (
                      <tr key={item.id} className="hover:bg-surface-hover/50">
                        <td className="py-2.5 pr-3 font-medium text-text-secondary text-left whitespace-nowrap">
                          {new Date(item.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </td>
                        <td className="py-2.5 pr-3 max-w-[120px] sm:max-w-[180px] truncate font-semibold text-left" title={item.products?.name}>
                          {item.products?.name || 'Deleted Product'}
                        </td>
                        <td className="py-2.5 pr-3 font-semibold text-text-secondary text-left whitespace-nowrap">
                          {item.source}
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-badge-green font-mono text-left whitespace-nowrap">
                          ₹{parseFloat(item.amount).toFixed(2)}
                        </td>
                        <td className="py-2.5 pr-3 hidden sm:table-cell text-text-muted truncate max-w-[120px] text-left" title={item.notes}>
                          {item.notes || '-'}
                        </td>
                        <td className="py-2.5 text-center whitespace-nowrap">
                          <button
                            onClick={() => handleDeleteLog(item.id)}
                            className="text-[11px] text-badge-red hover:underline font-semibold cursor-pointer border-none bg-transparent px-2"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Toast */}
      {showToast && <div className="toast">{toastMessage}</div>}
    </div>
  );
}
