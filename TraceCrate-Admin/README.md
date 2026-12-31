# TraceCrate • Admin

Use the Laravel README first. Run these commands from this directory with Node 24 LTS and npm. The environment file contains public addresses only.

```powershell
Copy-Item .env.example .env.local
npm ci
node tests/editor.mjs
npm run dev
```

Open http://localhost:5173 and sign in with your existing administrator account. Verify VITE_API_BASE_URL and Laravel FRONTEND_URLS. For production, dist/ is already built for https://tracecrate.com/api/v1 and /admin/. Upload the contents of dist including .htaccess into the admin web directory. If either address differs, set .env.production.local using .env.production.example, run npm run build and copy public.htaccess.example to dist/.htaccess after building. Check that the API URL returns JSON first.

## Daily workflow

- Ctrl+K opens module search. Type a name and press Enter. Alt+1–8 opens Dashboard, Service Master, Service Section, Blogs, Team, FAQs, Enquiries and Our Story, respectively. F2 adds a record on supported lists. Ctrl+S saves the editor. Esc closes without saving. Save before switching modules. Some browser or OS shortcuts may take precedence.
- Use the sidebar chevron to change width and the grid button for row density. These preferences stay in this browser. The dashboard range affects daily additions and enquiry trends. Totals and status counts are current. The heatmap covers seven days in server time. Export contains daily counts only.
- Service Master controls the short listing, icon, image, bullets and results. Press Enter for the next bullet or paste lines. Transparent single-colour SVG paths work best. The website chooses the tint. Use the list to toggle publication.
- Service Section manages the detail page. Select a service and build from its existing details or add a section. Click the row to open it. Change the position number, duplicate it or hide it. Use Why we are best for six full images. Use Rich text above the fixed consultation banner. The last saved section list replaces the default layout. Removing every section returns to the default layout.
- Blogs uses a single cover for the listing, article and sharing preview. Saving an older post unifies those image references. Back up existing posts before editing. The highlight must match the title exactly. The related link is optional. The date uses your local clock and the website shows India time. Blank dates publish immediately for active posts.
- Paste formatted text from Word into Long description. Use H2 before H3 and select words before adding links. Only supported text formatting is retained. Embedded Word pictures and .docx file imports are unsupported. Legacy blocks convert to editor content when you change the body. Verify the article before publishing.
- Our Story manages four About photos. Changed slots save individually. Removing a photo restores its design fallback on Save. All selected images require alt text and a title. Raster images up to 1 MiB and SVG icons up to 100 KiB are accepted.

Callback Status values are New Request (new), Called - No Answer (no_answer), In Progress (contacted), Resolved / Closed (closed), Junk/Spam (junk). Deploy the corresponding API first. The prebuilt dist uses /admin/ and https://tracecrate.com/api/v1. Rebuild with your public addresses for another deployment.
