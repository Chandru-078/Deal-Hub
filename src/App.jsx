/**
 * App.jsx — Root Router Configuration
 * --------------------------------------
 * Defines all routes for Deal Hub:
 *
 * PUBLIC:
 *   /            → Homepage (product grid with category filters)
 *   /go/:slug    → Redirect handler (click track + redirect to affiliate)
 *
 * ADMIN (protected — requires login):
 *   /admin/login          → Login page (standalone, no AdminLayout)
 *   /admin                → Dashboard (product list + stats)
 *   /admin/products/new   → Add new product form
 *   /admin/products/:id/edit → Edit product form
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'

// Layouts
import Layout from './components/Layout'
import AdminLayout from './components/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'

// Public pages
import Home from './pages/Home'
import GoRedirect from './pages/GoRedirect'

// Admin pages
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import AdminProductNew from './pages/AdminProductNew'
import AdminProductEdit from './pages/AdminProductEdit'
import AdminRevenue from './pages/AdminRevenue'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ===== Public Routes ===== */}
        {/* Wrapped in Layout (navbar + footer with affiliate disclosure) */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="go/:slug" element={<GoRedirect />} />
        </Route>

        {/* ===== Admin Login (standalone — no AdminLayout) ===== */}
        <Route path="admin/login" element={<AdminLogin />} />

        {/* ===== Protected Admin Routes ===== */}
        {/* ProtectedRoute checks auth → if not logged in, redirects to /admin/login */}
        <Route path="admin" element={<ProtectedRoute />}>
          {/* AdminLayout provides the admin nav bar */}
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products/new" element={<AdminProductNew />} />
            <Route path="products/:id/edit" element={<AdminProductEdit />} />
            <Route path="revenue" element={<AdminRevenue />} />
          </Route>
        </Route>
      </Routes>
      <Analytics />
    </BrowserRouter>
  )
}
