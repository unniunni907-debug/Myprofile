# Unni Bindulal — Creative Portfolio & Studio CMS

A Vite + React portfolio and Studio CMS designed for both Node servers and **Netlify** serverless deployment.

## Deploying to Netlify

### Option 1: Git Push (Recommended)
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In **Netlify**, choose **Add new site → Import an existing project**.
3. Netlify automatically reads `netlify.toml`:
   - **Build command**: `npm run build:netlify`
   - **Publish directory**: `dist`
   - **Functions directory**: `netlify/functions`
4. Click **Deploy site**.

### Option 2: Netlify CLI
```bash
npm install
npm run build:netlify
npx netlify deploy --prod
```

## Environment Variables (Netlify Site Settings)
Configure these under **Site configuration → Environment variables**:

- `ADMIN_EMAIL` & `ADMIN_PASSWORD` *(recommended)* — Admin CMS login credentials. If left unset, the Admin login modal prompts you to claim an admin password on first visit.
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` *(recommended for Netlify)* — Enables permanent cloud storage for CMS edits and contact messages across serverless cold starts. Without Supabase, the Netlify function safely uses ephemeral `/tmp` storage.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` *(optional)* — Direct Cloudinary CDN uploads for gallery & project photos.

### Optional Supabase Table Setup
If using Supabase persistence on Netlify, run this SQL once in your Supabase SQL Editor:
```sql
create table if not exists public.portfolio_store (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
```

## Local Development
```bash
npm install
npm run dev
```
The local dev server runs on `http://localhost:3000`.
