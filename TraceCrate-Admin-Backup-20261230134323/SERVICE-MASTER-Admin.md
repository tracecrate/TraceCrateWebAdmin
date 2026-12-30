# TraceCrate services
Merge into the matching existing project root after backing up the files below. Requires the prior content release with services.detail JSON. Preserve your .env, dependencies and uploads. No database migration. Restart PHP after php artisan config:clear and php artisan route:clear. Restart Vite and Next with npm run dev.
## Editing
Services > Service Master saves identity, media, bullets and listing settings. UUID is the ID. media.short_title falls back to title on the homepage. sub_services titles supply the bullet list. Home alternates in visible order.
Services > Service Section selects a service. For older services choose Use current layout to prefill or Start empty to replace it. Add and reorder sections. Choose custom for independent statistics or key points. Benefits starts with three image and text cards. Click Save sections to publish changes. An empty layout displays the title. Blank hero destination opens the contact form.
## REST
Existing admin Bearer authentication. GET /api/v1/admin/services/{uuid} returns data. POST /api/v1/admin/services creates the master. PUT /api/v1/admin/services/{uuid} updates master fields only when detail is omitted. DELETE at the same address removes a service.
PUT /api/v1/admin/services/{uuid}/sections takes previous (unchanged detail.sections from last read or null if absent) and detail.sections (new ordered list). Example for a new master:
```json
{"previous":[],"detail":{"sections":[{"type":"hero","enabled":true,"title":"Grow with us","button":"Meet our team","link":"/about"},{"type":"statistics","source":"company"}]}}
```
Array order determines position. Supported types hero, statistics, process, points, benefits, cta. Limit 40. Omit an entry to delete it. 409 indicates stale changes. 422 indicates invalid fields. Public GET /api/v1/services/{slug} excludes hidden sections.
## Files replaced or added
- src/features/content/ServiceFields.jsx
- src/features/content/SectionBuilder.jsx
- src/features/content/sections.css
- src/models/content.js
- src/main.jsx
- src/app/Sidebar.jsx
- src/app/navigation.js
- src/api/serviceSections.js
- src/features/content/SectionPage.jsx
- src/features/content/Editor.jsx
- src/config/resources.js
