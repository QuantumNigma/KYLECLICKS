# Supabase setup

The admin uses Supabase Auth email/password sign-in; public commenters use email-link sign-in. Postgres row-level security protects comments and gallery metadata, and Supabase Storage stores uploaded photographs. The browser uses only the public publishable/anon key. Never put a Supabase `service_role` key in this site.

## 1. Create the Supabase project

The existing project is `https://enazykieivnteuhxajlm.supabase.co`; the active browser config is in the git-ignored `comments-config.js` file.

In **Authentication → URL Configuration**, set the deployed site as the Site URL and add the exact site URLs used for email-link return, including:

- `https://your-domain.example/admin.html`
- `https://your-domain.example/index.html`
- The site root if it serves the homepage, such as `https://your-domain.example/`
- This local Live Server origin: `http://127.0.0.1:5500/admin.html`, `http://127.0.0.1:5500/index.html`, and `http://127.0.0.1:5500/`

Enable email sign-in / one-time links and allow email signups in **Authentication → Providers → Email**. The default `signInWithOtp` flow creates an account for a new email, which lets first-time commenters sign in. Supabase's email template must include its confirmation link.

## 2. Create the tables and policies

Open **SQL Editor** in Supabase and run [`supabase-comments.sql`](supabase-comments.sql). It creates/updates the shared comments table (including the optional 1–5 star rating), the public `portfolio` storage bucket, and the row-level security policies for user-owned comments and admins. Existing unrated comments remain unrated; new submissions are required by RLS to include a 1–5 rating.

The script can be run again safely to refresh the named policies and storage bucket settings.

## 3. Connect the static site

`comments-config.js` is the active config loaded by both `index.html` and `admin.html`; `comments-config.example.js` remains a placeholder template. The active file is git-ignored. Serve the site over HTTP or HTTPS; email-link sign-in does not work from a `file://` page.

## 4. Grant the first admin access

The configured admin is `quantumnigma@gmail.com` (Auth UUID `87228681-c8fd-4f02-a70f-99c51448d71a`). That UUID is already in `public.site_admins`; do not insert it again.

For a different Supabase project or a new admin:

1. Open `/admin.html` and sign in with the existing administrator email and password.
2. In Supabase, open **Authentication → Users** and copy that account's UUID.
3. In the SQL Editor, run the following with the UUID substituted:

   ```sql
   insert into public.site_admins (user_id)
   values ('YOUR-AUTH-USER-UUID')
   on conflict (user_id) do nothing;
   ```

4. Reload `/admin.html`. The account can now upload and remove portfolio images and delete comments. Add other admins through the same SQL statement.

Admin membership is enforced by database policies. Hiding the dashboard or changing browser code does not grant database or storage access.
The admin client keeps its session in page memory only and clears it when the page is left; opening or reloading `admin.html` requires signing in again.

## 5. Use the site

- Admins upload JPEG, PNG, WebP, AVIF, or GIF images up to 10 MB. Add a short gallery label and descriptive alt text. New images appear in the public Pinterest-style **The Gallery** section after upload.
- Visitors enter a name, email, and comment. They must follow the email sign-in link, return to the page, and submit the comment again.
- The combined client-experience/community section writes new comments and ratings to `public.creator_comments`. A signed-in commenter can edit or delete their own comment. Admins can review all comments, edit/delete them, and see comment counts, average rating, image counts, and recent activity from `/admin.html`.
- The existing portfolio images remain in the site files. The dashboard manages images uploaded through Supabase.
