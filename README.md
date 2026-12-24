# Growaansh Web App

A bilingual React + Express application for Growaansh Multipurpose Pvt. Ltd. It includes a public landing website and a protected admin dashboard backed by PostgreSQL.

## Main Features

- Public English/Nepali landing website
- Light/Dark mode
- Responsive public navigation
- Dynamic brand name, tagline, colors, logo size, and custom logo
- Editable services with cover photos
- Daily blogs with a Word-style rich-text editor (bold, italic, underline,
  headings, lists, alignment, text/highlight colors, numeric font sizes)
- Blog drafts that can be saved and published later
- Blog reader analytics dashboard with date/duration/blog filters
- Public blog articles open on dedicated pages (`/blog/:id`) with
  newspaper-style typography
- Public gallery with a horizontal scroll carousel and single-photo viewer
- Editable gallery items (caption/description, categories, photo sets, videos)
- Editable About Us and corporate profile
- Admin-managed office location with embedded Google Maps on About, Services,
  Gallery, and Contact pages
- Team Members directory with photos, degrees, experience, expertise, and social links
- Customer testimonials section on the home page (coded in the landing page
  file — no backend/database storage)
- Public contact inquiry submission
- Newsletter subscriptions
- Important notices with rich-text editing, publish/pause, edit, and delete —
  shown in the public header popup and on dedicated pages (`/notice/:id`)
- Admin Dashboard, Inquiries, CRM, Subscribers, and Notices
- Delete-confirmation dialogs for inquiries, services, gallery items, and notices
- Automatic image compression (resize + WebP) for uploaded photos
- PostgreSQL persistence for all admin-managed content
- Admin login protected by an image CAPTCHA (word + numbers, refreshable)
- Brute-force protection: 10 failed passwords lock sign-in for 5 minutes
- Admin sessions expire after 10 minutes of inactivity
- HTTP security headers (CSP, X-Frame-Options, nosniff, Referrer-Policy,
  Permissions-Policy, COOP)
- Landing-page animations: floating bubbles, animated gradient headline,
  count-up statistics, and scroll-reveal sections

## Project Structure

- `src/App.jsx`: routes between the admin login and public landing page
- `src/AdminLogin.jsx`: admin sign-in screen with CAPTCHA and lockout handling
- `src/index.css`: global styles including blog/newspaper and notice rich-text
  rendering
- `Fix Compilation Error in AdminPanel.jsx`: admin dashboard and content editor
- `Growaansh Multipurpose Pvt. Ltd. Web App (2).jsx`: public landing page,
  blog/notice pages, gallery, and location map
- `RichTextEditor.jsx`: shared Word-style rich-text toolbar editor
- `richText.js`: HTML sanitizer/renderer and plain-text helpers for blogs
  and notices
- `defaultTeamMembers.js`: fallback team directory data
- `server/index.js`: Express API, authentication, sessions, notices, blog
  analytics, and database routes
- `db/schema.sql`: PostgreSQL tables
- `compose.yaml`: local PostgreSQL Docker service
- `brandConfig.js`: local brand settings and custom event synchronization
- `.env`: local credentials and database configuration (ignored by Git)

## Requirements

- Node.js 20 or newer
- npm
- Docker Desktop with the Linux engine running
- A modern browser

## First-Time Setup

1. Open a terminal in the project folder.

2. Install dependencies:

   ```powershell
   npm install
   ```

3. Create the local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Edit `.env` and configure:

   ```env
   POSTGRES_USER=growaansh
   POSTGRES_PASSWORD=your-local-postgres-password
   POSTGRES_DB=growaansh
   DATABASE_URL=postgres://growaansh:your-local-postgres-password@127.0.0.1:5432/growaansh
   SESSION_SECRET=your-long-random-session-secret
   ADMIN_EMAIL=your-admin-email@example.com
   ADMIN_PASSWORD=your-admin-password
   ```

   `POSTGRES_PASSWORD` and the password in `DATABASE_URL` must match.

   Generate a strong session secret:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. Start PostgreSQL:

   ```powershell
   npm run db:up
   ```

6. Start the API and public website:

   ```powershell
   npm run dev
   ```

   This starts:

   - API: `http://127.0.0.1:3001`
   - Public website: `http://localhost:5173`

## Open the Application

### Public landing page

Open:

```text
http://localhost:5173
```

### Admin panel

Open:

```text
http://localhost:5173/admin
```

Sign in with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `.env`.

## Admin Password

The admin password is intentionally not written in this README or committed to the repository.

Use the value of `ADMIN_PASSWORD` from your local `.env` file:

```powershell
Get-Content .env | Where-Object { $_ -match '^ADMIN_PASSWORD=' }
```

The password is hashed with bcrypt before it is stored in PostgreSQL. `.env` is ignored by Git and should never be shared or committed.

## Useful Commands

```powershell
npm run dev          # Start API + public website
npm run dev:api      # Start only the API
npm run dev:web      # Start only Vite
npm run build        # Create a production build
npm run preview      # Preview the production build
npm run db:up        # Start PostgreSQL
npm run db:down      # Stop PostgreSQL
npm run db:logs      # Follow PostgreSQL logs
```

If the API is already running and `npm run dev` exits immediately, start only
the web server with `npm run dev:web`.

## Content & Media Notes

- Photos uploaded in the admin panel are automatically resized (max 1600px)
  and compressed to WebP before being stored, keeping the PostgreSQL
  `site_content` payload small.
- Videos should preferably be added via URL; large uploaded video files are
  stored uncompressed.
- Blog and notice rich text is sanitized before rendering — unsafe HTML is
  stripped on both admin preview and public pages.
- Testimonials are hardcoded in the `TESTIMONIALS` array inside
  `Growaansh Multipurpose Pvt. Ltd. Web App (2).jsx`. To add or edit a review,
  add an object with `id`, `name`, `roleEn`, `roleNe`, `location`, `service`,
  `rating`, `textEn`, and `textNe` — no server or database changes needed.

## Stop the Application

Stop the running API/Vite process with `Ctrl+C` in the terminal where `npm run dev` is running.

To stop PostgreSQL:

```powershell
npm run db:down
```

## Production Notes

- Replace local credentials with secure production secrets.
- Use a managed PostgreSQL database or a secured self-hosted instance.
- Set a strong random `SESSION_SECRET`.
- Configure HTTPS and secure cookies for production.
- Do not expose `.env` or commit credentials.
