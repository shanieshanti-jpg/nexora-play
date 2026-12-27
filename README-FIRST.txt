NEXORA PLAY — WEBSITE PACKAGE

WHAT IS INCLUDED
- index.html / styles.css / app.js: public game discovery website
- admin.html / admin.css / admin.js: secure sign-in and game publishing portal
- config.js: paste your Supabase project URL and anon public key here
- supabase-setup.sql: create the database table, storage bucket and access policies
- privacy.html: starter privacy notice

IMPORTANT SETUP
1. Extract this ZIP on your device.
2. In Supabase, open SQL Editor, paste the contents of supabase-setup.sql and run it.
3. In Supabase Authentication, create your administrator user (email + password).
4. Open config.js and replace the two placeholder values with your Supabase Project URL and anon/public key.
   Find them in Supabase Project Settings > API. NEVER use the service_role/secret key in browser files.
5. Upload the files in this package to the root of your GitHub repository, keeping their filenames.
6. Open your website, then open /admin.html and sign in using the Supabase administrator user.

IMAGE GUIDANCE
- Game icon: 512 × 512 px, square (1:1), PNG/JPG/WebP, max 8 MB.
- Website cover art: 500 × 750 px (2:3 portrait) is recommended for the website cards.
- Gameplay screenshots: 1080 × 1920 px (9:16 portrait) recommended; up to 8 images.
Note: Google Play has separate listing asset specifications that can change. These are website upload recommendations, not a claim that every size is a Google Play requirement.

WHY A SAVE CAN FAIL
The admin page displays the actual Supabase error instead of silently failing. Common causes:
- config.js still has placeholders or a wrong project URL/key.
- SQL setup has not been run.
- The game-media bucket/policies are missing.
- You are not signed in as an authenticated Supabase user.
- Existing Supabase RLS policies conflict with the policies in the SQL setup.

SECURITY
The anon/public key is designed for browser use with correct Row Level Security policies.
Never paste a Supabase service_role key into config.js or upload it to GitHub.
This starter setup allows any authenticated Supabase account to manage games. For a live commercial site, restrict admin access to your own user using a dedicated admin-role policy.
