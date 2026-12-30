# TraceCrate Admin — React + Vite
The existing admin structure is retained. It is separate from the public Next.js website and Laravel API.

## Run
Node 20.19+ or 22 LTS.
```powershell
Copy-Item .env.example .env.local
npm ci
npm run dev
```
Set VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1 and VITE_WEBSITE_URL=http://localhost:3000. Sign in with the administrator you create in Laravel. For production under https://tracecrate.com/admin/, set VITE_BASE_PATH=/admin/ and VITE_API_BASE_URL=https://tracecrate.com/api/v1 then run npm run build. Upload the contents of dist into the admin directory and use a SPA rewrite to index.html (not on API paths).

## Where to work
- src/app — sidebar/navigation and service section types.
- src/features/content — reusable record editor, page section builder, media uploads, Website Content & SEO module.
- src/config/site-content.json — stable site design slot catalog, synchronized with backend and website.
- src/models/content.js — draft state and API payload transformations.
- src/api — REST client, authenticated upload, services.
- src/auth — JWT authentication and token storage; no embedded admin credentials.
- src/pages — enquiries, login, resource list.

## Content workflow
1. Website Content & SEO → filter image slots by page; use upload or a valid HTTP(S) image URL. Edit alt text and title; mark decorative images explicitly.
2. Website Content & SEO → Page text; edit individual stable design text slots (desktop and mobile copy may be separate). Save and reload public page.
3. Website Content & SEO → Page SEO; title, description, social sharing image. Canonical is managed by the website.
4. Service Master → title, summary, icon, banner, SEO, sub-service media, result cards. Service Section → ordered detail sections and their images.
5. Blogs → article, images & SEO, content blocks. Team → name, designation, photo alt/title. FAQs and enquiries have their own functions.

On a fresh database the website includes editable placeholders. Do not use real-world brand claims or demo content without review. Reset design default removes an override; uploaded storage files are retained intentionally (a media deletion operation is not included).

## WebP media update
All raster file selectors, batch blog uploads, drag-and-drop, site images and page social image uploads use the central policy in src/api/mediaRules.js and allow up to 1 MiB per file. SVG icons remain limited to 100 KiB. JPG/PNG/WebP/GIF/BMP/AVIF inputs are sent to Laravel for codec validation and WebP conversion; GIF is static and AVIF depends on GD. Unsupported/corrupt files display a server error. The API URL response shape remains unchanged. Use the updated backend before uploading.
