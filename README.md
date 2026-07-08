# Deal Hub — Affiliate Product Review Website

A mobile-first, deal-focused affiliate product review site with a public storefront and password-protected admin panel.

**Tech Stack**: React (Vite) + Tailwind CSS v4 + Supabase + React Router

---

## 1. Supabase Setup (One-Time)

### 1.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up (free tier).
2. Click **"New Project"** → choose a name, password, and region → create.
3. Once created, go to **Settings → API** and copy:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon / public key** (a long `eyJ...` string)

### 1.2 Create the Products Table

Go to **SQL Editor** in your Supabase dashboard and run this SQL:

```sql
-- 1. Create the products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Electronics','Fashion','Home','Beauty','Mobiles','Other')),
  image_url TEXT NOT NULL,
  short_review TEXT,
  price NUMERIC,
  original_price NUMERIC,
  badge_text TEXT,
  affiliate_link TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  click_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Enable Row Level Security (keeps your data safe)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- 3. Allow anyone to READ products (public storefront)
CREATE POLICY "Anyone can read products"
  ON products FOR SELECT
  USING (true);

-- 4. Only logged-in users (you) can INSERT products
CREATE POLICY "Authenticated users can insert"
  ON products FOR INSERT
  TO authenticated WITH CHECK (true);

-- 5. Only logged-in users (you) can UPDATE products
CREATE POLICY "Authenticated users can update"
  ON products FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

-- 6. Only logged-in users (you) can DELETE products
CREATE POLICY "Authenticated users can delete"
  ON products FOR DELETE
  TO authenticated USING (true);

-- 7. Function to increment click count (callable by anyone for tracking)
CREATE OR REPLACE FUNCTION increment_click(product_slug TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE products SET click_count = click_count + 1 WHERE slug = product_slug;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 1.3 Create Your Admin Account

1. In the Supabase dashboard, go to **Authentication → Users**.
2. Click **"Add user" → "Create new user"**.
3. Enter your email and a strong password.
4. Click **"Create user"**.
5. ✅ That's it! Use this email/password to log in at `/admin/login`.

> **Important**: There is no signup form in the app on purpose — only you should have admin access.

---

## 2. Local Development

### 2.1 Add Your Supabase Keys

Create a `.env` file in the project root (copy from the template):

```bash
cp .env.example .env
```

Then edit `.env` and paste your Supabase URL and anon key:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2.2 Install & Run

```bash
npm install
npm run dev
```

The site will be available at `http://localhost:5173`.

### 2.3 Test It

1. Visit `http://localhost:5173` → you should see the homepage (empty at first).
2. Visit `http://localhost:5173/admin/login` → log in with the credentials you created in Supabase.
3. Add a product → it should appear on the homepage!

---

## 3. Deploy to Vercel (Free)

### 3.1 Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — Deal Hub"
```

Push to a new GitHub repository.

### 3.2 Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up (free tier).
2. Click **"Add New Project"** → import your GitHub repo.
3. Vercel auto-detects Vite. In the **Environment Variables** section, add:
   - `VITE_SUPABASE_URL` → your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` → your Supabase anon key
4. Click **"Deploy"**.
5. ✅ Your site is live! Vercel gives you a free `.vercel.app` URL.

> **SPA Routing**: Create a `vercel.json` file in the project root to handle client-side routing:
>
> ```json
> {
>   "rewrites": [{ "source": "/(.*)", "destination": "/" }]
> }
> ```
>
> This ensures routes like `/admin` and `/go/some-slug` work correctly on Vercel.

---

## 4. Project Structure

```
deal-hub/
├── .env.example          # Template for Supabase keys
├── index.html            # HTML entry point
├── vite.config.js        # Vite + Tailwind v4 config
├── vercel.json           # Vercel SPA routing
├── public/
│   └── favicon.svg       # Site favicon
├── src/
│   ├── main.jsx          # App entry point (AuthProvider wrapper)
│   ├── App.jsx           # React Router configuration
│   ├── index.css         # Tailwind v4 + design system
│   ├── lib/
│   │   └── supabase.js   # Supabase client
│   ├── hooks/
│   │   └── useAuth.js    # Auth context + hook
│   ├── components/
│   │   ├── Layout.jsx        # Public page wrapper (nav + footer)
│   │   ├── AdminLayout.jsx   # Admin page wrapper
│   │   ├── ProtectedRoute.jsx # Auth guard
│   │   ├── CategoryFilter.jsx # Category pills
│   │   ├── ProductCard.jsx    # Product deal card
│   │   └── ProductForm.jsx    # Shared add/edit form
│   └── pages/
│       ├── Home.jsx              # Public homepage
│       ├── GoRedirect.jsx        # Click track + redirect
│       ├── AdminLogin.jsx        # Admin login
│       ├── AdminDashboard.jsx    # Admin dashboard
│       ├── AdminProductNew.jsx   # Add product
│       └── AdminProductEdit.jsx  # Edit product
```

---

## 5. How It Works

### Adding a Product (Admin)
1. Log in at `/admin/login`
2. Click "Add Product"
3. Fill in the form — the slug auto-generates from the name
4. Paste your EarnKaro/Amazon/Flipkart affiliate link
5. Click "Add Product" — it appears on the homepage immediately

### How Affiliate Links Work
- The "Get this deal" button links to `/go/product-slug`
- This page increments the click counter in Supabase
- Then redirects the visitor to your actual affiliate link
- Visitors never see the raw affiliate URL

### Tracking Clicks
- Each product has a `click_count` field
- View click counts on the admin dashboard
- See which products are converting best

---

## License

Private project — not open source.
