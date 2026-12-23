# Rock Castle content studio

The dashboard is at `/admin`. The public site reads published content on each request. The first load uses the existing content from `lib/content.ts`, `data/portfolio.ts`, `data/team.ts`, and the awards list; the first save writes it to storage. Draft entries stay in the dashboard. Changing a category or case study slug keeps its previous URL as a redirect.

## Local development

1. Run `npm install`.
2. Copy `.env.example` to `.env.local` and set `ADMIN_EMAIL`.
3. Run `npm run admin:credentials` in an interactive terminal. Enter a password of at least 16 characters and copy the printed `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` into `.env.local`.
4. Run `npm run dev`, then open `http://localhost:3000/admin` and sign in.

Without Supabase variables, local development stores content in `.data/site.json` and uploads in `.data/uploads/`. Both paths are ignored by Git. Keep `.data/` when restarting the local server; back it up if the content matters. Local mode is disabled when `NODE_ENV=production`.

## Production

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL editor. Increase the project's Storage file size limit to at least 100 MB if it is lower. The `rockcastle-media` bucket is public so uploaded website assets can be served without admin credentials.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server. The service role key is server-only. Do not prefix it with `NEXT_PUBLIC_`.
3. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_SESSION_SECRET` on the server. Keep the session secret the same on every instance. Use HTTPS in production. Set `NEXT_PUBLIC_WHATSAPP_NUMBER` only if a first-run default is wanted; the number can then be changed in the dashboard.
4. Deploy the Next.js server with Node.js runtime. The project intentionally refuses production startup without Supabase storage. Use a durable Supabase project and retain database and bucket backups.

Admin passwords use scrypt hashes. Sessions are signed, 12-hour, HTTP-only cookies with `Secure` and `SameSite=Strict` in production. Admin API routes verify the session, origin, content structure, media types, upload sizes, and image contents. The service role key and hash never enter client bundles. To rotate the admin password, generate a new hash and session secret, update the deployment environment, and redeploy; old sessions will stop working.

To publish an entry, set it to Published and select **Save changes**. Gallery photos and ordered entries can be moved with the arrow controls. Uploaded media is stored immediately, while its placement on the website is saved with the content. Removing an entry leaves previously uploaded files in storage; remove unreferenced files from the bucket or `.data/uploads/` during maintenance.
