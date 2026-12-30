# TraceCrate service pages
Back up your existing source folder and merge the patch into the matching project root. Requires the previous TraceCrate content update and services.detail JSON column. No migration or new package. The backend replaces the two unfinished PHP files with comments to avoid duplicate classes.
## Editor
Services → Edit → Detail Page → Use current layout or Start empty. Choose a section type and Add section. Duplicate, assign a numbered position, set visibility or remove. Save all after editing. Use the existing Sub-Services tab for shared points. Select custom for a standalone list. Use the fixed company stats or switch the source to custom to add values and labels. Hero image falls back to banner. Blank button link opens the contact form. External links require full HTTP or HTTPS URLs.
## API
POST /api/v1/admin/services or PUT /api/v1/admin/services/{uuid} with an admin bearer token. Read the full record first. Keep sibling detail properties when editing. The entire detail object is replaced if submitted. Order the array as desired. Position is computed from array order starting at 1. Remove a section by excluding it. The public GET /api/v1/services/{slug} excludes disabled sections. Services without detail.sections retain the previous layout. An empty list renders the service title only.
Example create payload
```json
{"title":"SEO consulting","summary":"Search optimisation","is_active":true,"is_featured":true,"detail":{"sections":[
 {"type":"hero","title":"Grow with","highlight":"SEO","layout":"right","button":"Contact us"},
 {"type":"statistics","source":"company"},
 {"type":"points","source":"custom","items":[{"title":"Technical SEO","checklist":["Site speed","Crawlability"]}]},
 {"type":"hero","layout":"left","title":"Measure results"},
 {"type":"process","badge":"Our process","title":"How we work","items":[{"title":"Audit","description":"Review the website."},{"title":"Plan","description":"Prioritise improvements."}]},
 {"type":"benefits","title":"Why choose us","items":[{"title":"Local expertise","theme":"green"}]},
 {"type":"cta","title":"Ready to start?","button":"Book consultation"}]}}
```
