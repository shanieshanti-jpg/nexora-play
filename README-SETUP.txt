NEXORA PLAY — SETUP GUIDE
========================

WHAT IS INCLUDED
- index.html: public gaming marketplace
- admin.html: private creator portal
- assets/nexora-hero.png: original generated hero artwork
- assets/styles.css: responsive premium design
- assets/app.js: public game catalogue, search, filters and details
- assets/config.js: public Supabase configuration placeholders
- assets/admin.css / assets/admin.js: admin interface
- supabase-schema.sql: database and row-level security policies

IMPORTANT SECURITY NOTES
1. GitHub Pages is static hosting. It does not run server-side code.
2. The admin portal uses Supabase Auth and Row Level Security.
3. Never put a Supabase service_role key in config.js or any public file.
4. The Supabase anon/public key is designed for browser use when RLS is correctly configured.
5. Only publish games you own or are authorised to distribute.
6. Use a trusted HTTPS host for APK files. GitHub Pages is not an APK hosting service.
7. A website cannot suppress Android or Google Play Protect security warnings.

PUBLISH THE WEBSITE WITH GITHUB PAGES
1. Create a public GitHub repository, e.g. nexora-play.
2. Upload the contents of this folder to the repository root (not the folder itself).
3. In GitHub: Settings > Pages.
4. Choose "Deploy from a branch", branch main, folder /(root), then Save.
5. Wait for the Pages deployment and open the URL GitHub displays.

CONNECT SUPABASE
1. Create a project at https://supabase.com/.
2. In Supabase SQL Editor, run the full contents of supabase-schema.sql.
3. In Authentication > Providers, ensure Email is enabled.
4. In Authentication > Users, create your admin account with your email and a strong password.
5. Copy that user's UUID.
6. In SQL Editor, run:
   insert into public.admin_users (user_id)
   values ('PASTE-YOUR-USER-UUID-HERE');
7. Open Project Settings > API (or Data API / API Keys depending on dashboard layout).
8. Copy the Project URL and the anon/public key.
9. Edit assets/config.js:
   window.NEXORA_CONFIG = {
     SUPABASE_URL: "https://YOUR-PROJECT.supabase.co",
     SUPABASE_ANON_KEY: "YOUR-ANON-PUBLIC-KEY"
   };
10. Commit the updated config.js to GitHub.
11. Visit your-site/admin.html and sign in.

ADD A GAME
1. Sign in to /admin.html.
2. Click Add game.
3. Enter title, category, description, cover artwork HTTPS URL, download HTTPS URL, version and file size.
4. Tick Publish this game.
5. Save. The public website reads published games from Supabase.

ARTWORK AND APK HOSTING
- The included hero art is stored in assets/nexora-hero.png.
- For game covers, use your own artwork or an image hosting service such as ImageKit.
- For APKs, use an appropriate file/object host with direct HTTPS download support.
- Do not use a private or expiring URL for public download links.
- Verify every APK before distributing it. Do not tell visitors to disable Play Protect.

LIMITATIONS / NEXT ITERATION
- This starter has authenticated admin CRUD and a public game catalogue.
- Game cover images are entered as HTTPS URLs; direct image upload can be added with a storage provider.
- Download counts are displayed from the database but are not incremented by this starter yet.
- Add a custom domain, privacy policy content, contact details, analytics and moderation before a public launch.
