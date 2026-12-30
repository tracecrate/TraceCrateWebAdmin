// Keep these editorial limits aligned with Laravel App\Support\SeoRules.
// Limits are input guardrails, not a Google ranking rule.
export const SEO_LIMITS = Object.freeze({ title: 120, description: 320 });
const text = value => typeof value === "string" ? value.trim() : "";
export function metadataErrors(title, description, required = false) {
    const errors = [];
    if (required && !text(title)) errors.push("Enter a page meta title.");
    if (required && !text(description)) errors.push("Enter a page meta description.");
    if (Array.from(text(title)).length > SEO_LIMITS.title) errors.push("Meta title must be at most 120 characters.");
    if (Array.from(text(description)).length > SEO_LIMITS.description) errors.push("Meta description must be at most 320 characters.");
    return errors;
}
export function headingError(elements = []) {
    let hasH2 = false;
    // The editor's displayed order is the order written by payload().
    for (const [i, block] of elements.entries()) {
        if (block.type !== "heading" || !text(block.text)) continue;
        if (Number(block.level ?? 2) === 2) hasH2 = true;
        else if (Number(block.level) === 3 && !hasH2)
            return `Block ${i + 1}: add an H2 before the first H3, or change this heading to H2.`;
        else if (![2,3].includes(Number(block.level ?? 2)))
            return `Block ${i + 1}: use only H2 or H3. The article title is the H1.`;
    }
    return "";
}
export function serviceOutline(sections = [], title = "Service name") {
    const visible = sections.filter(s => s.enabled !== false);
    const heroFirst = visible[0]?.type === "hero";
    const rows = heroFirst ? [] : [{level:1, text:title, automatic:true}];
    visible.forEach((s, i) => {
        const name = [text(s.title),text(s.highlight)].filter(Boolean).join(" ") || (s.type === "hero" ? title : "");
        if (name) rows.push({level:heroFirst && i === 0 ? 1 : 2,text:name});
        if (s.type !== "hero" && s.type !== "cta" && s.type !== "statistics") {
            // Source-backed sub-services may not be in the section's custom item array.
            if (s.source === "sub_services") rows.push({level:name?3:2,text:"Service master sub-services (dynamic)"});
            else for (const item of s.items || []) if (text(item.title)) rows.push({level:name?3:2,text:item.title});
        }
    });
    return rows;
}
