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

- Ctrl+K opens module search. Type a name and press Enter. Alt+1–7 opens Dashboard, Service Master, Service Section, Blogs, Team, FAQs and Enquiries, respectively. F2 adds a record on supported lists. Ctrl+S saves the editor. Esc closes without saving. Save before switching modules. Some browser or OS shortcuts may take precedence.
- Use the sidebar chevron to change width and the grid button for row density. These preferences stay in this browser. The dashboard range affects daily additions and enquiry trends. Totals and status counts are current. The heatmap covers seven days in server time. Export contains daily counts only.
- Add a service, write the summary, then use Bullet points. Expand a point for a checklist, photo and description. Enter adds a new bullet. Paste lines for bulk entry. Use Service Section to select a service, build from its details or add individual sections, reorder and save. Hero and CTA buttons accept a site path or an HTTPS link.
- In Blogs, use Article for title, excerpt, button label and category. Use Images & SEO for cover, thumbnail, hero and the sharing preview. Use Content blocks for the main story and additional paragraphs, headings, images, quotes or lists. Select text then click Bold, Italic, Underline or Link. Ctrl+B/I/U work in rich fields. Preview formatting before saving. Formatting uses visible text markers. Use H2 before H3. Main text and ordered blocks are preserved independently.
- Every selected editorial image needs descriptive alt text and an image title, including older images when resaving. Empty optional image slots need neither. Uploads are staged until Save. Existing file limits apply, 1 MiB raster and 100 KiB SVG service icon. Social image URLs should be public HTTPS links. The preview is for sharing, separate from the article hero.
- Set distinct FAQ order values in ascending order. For enquiries, choose a field and enter the complete value. Partial search is intentionally unavailable for encrypted data.
- The original general website content editor is disconnected from navigation. Public content management is limited to Services, Blogs, Team, FAQs and service sections. Enquiries remain a private workflow.
