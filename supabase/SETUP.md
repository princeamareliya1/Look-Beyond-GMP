# Supabase Setup (5 Minutes — Free Tier)

Your site already works locally using `data/ipos.json`. Follow these steps whenever you want **live Add / Edit / Delete directly from your website** (phone or PC, no terminal needed).

1. **Create a free project** at [supabase.com](https://supabase.com/).
2. **Run the database schema:**
   - Open **SQL Editor** → **New query**
   - Paste everything from `supabase/schema.sql` → click **Run**.
3. **Create your admin login & lock signups:**
   - Open **Authentication** → **Users** → **Add user** (create *your* email + strong password).
   - Open **Authentication** → **Sign In / Providers** → turn **OFF** *"Allow new users to sign up"*.
4. **Paste your keys into `js/config.js`:**
   - Open **Project Settings** → **API**
   - Copy **Project URL** into `SUPABASE_URL`
   - Copy **anon public** key into `SUPABASE_ANON_KEY`
   - *(Note: The `anon` key is designed to be public; Row Level Security ensures visitors can only READ.)*
5. **Start managing IPOs:**
   - Open `admin.html` → sign in with your email & password.
   - Add, edit, or delete any IPO — your live `index.html` updates instantly!
