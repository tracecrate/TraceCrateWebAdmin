export const slugify = (value) =>
    value
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
export const tabs = {
    services: ["Service Master"],
    blogs: ["Article"],
    teams: ["Team member"],
};
function slots(size, values, defaults) {
    return Array.from({ length: size }, (_, index) => ({
        ...defaults(index),
        ...values?.[index],
    }));
}
function localMinute(date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}
export function draftFor(type, record = {}) {
    const base = {
        is_active: true,
        is_featured: false,
        sort_order: 1,
        ...record,
    };
    if (type === "teams") return base;
    base.slug ||= slugify(base.title || "");
    if (type === "blogs") {
        const blocks = base.elements || [];
        const aggregate = blocks.map(b=>b.text || b.items?.join("\n")).filter(Boolean).join("\n\n");
        return {
            ...base,
            body: base.body?.trim() === aggregate.trim() ? "" : (base.body || ""),
            cover_image_url: base.cover_image_url || base.image_url || base.hero_image?.url || base.thumbnail_url || "",
            cover_image_alt: base.cover_image_alt||base.hero_image?.alt||base.thumbnail_alt, cover_image_title:base.cover_image_title||base.hero_image?.title||base.thumbnail_title,
            category: base.category || { name: "General", slug: "general" },
            published_at: base.published_at
                ? localMinute(new Date(base.published_at))
                : "",
            tagsText: base.tags?.join(", ") || "",
            elements: blocks.toSorted((a, b) => a.sort_order - b.sort_order),
            hero_image: { ...base.hero_image },
            author: { ...base.author },
            seo: { ...base.seo },
        };
    }
    const stats=base.highlight_stats || [];
    const legacy=stats[0]?.metric && /^lead generation$/i.test(stats[0]?.label?.trim()||"") && !stats[1]?.metric;
    const detail = base.detail || {},
        value = detail.value_proposition || {},
        why = detail.why_choose_us || {};
    return {
        ...base,
        sort_order: base.sort_order || 1,
        media: { ...base.media },
        highlight_stats: slots(2, legacy ? [{...stats[0],label:"High Conversion"},{metric:stats[0].label,label:stats[1]?.label||"High Conversion"}] : stats, (i) => ({
            theme: i ? "dark" : "green",
            icon_type: i ? "bar-levels" : "trending-up",
        })),
        sub_services: (base.sub_services || []).toSorted(
            (a, b) => a.sort_order - b.sort_order,
        ),
        detail: {
            ...detail,
            hero: { ...detail.hero },
            metrics_bar: slots(4, detail.metrics_bar, () => ({
                value: "",
                label: "",
            })),
            value_proposition: {
                ...value,
                steps: slots(4, value.steps, (i) => ({ step_number: i + 1 })),
            },
            why_choose_us: { ...why, cards: why.cards || [] },
        },
    };
}
export function payload(type, draft) {
    const {
        tagsText,
        uuid,
        created_at,
        updated_at,
        deleted_at,
        category_slug,
        image_path,
        ...data
    } = draft;
    if (type === "blogs") {
        data.published_at = data.published_at
            ? new Date(data.published_at).toISOString()
            : null;
        data.slug = slugify(data.slug || "")
            .slice(0, 180)
            .replace(/-$/, "");
        if (!uuid && data.slug === slugify(data.title || "")) data.slug = "";
        data.elements = data.elements
            .map((b) =>
                b.type === "list"
                    ? { ...b, items: b.items.filter((v) => v.trim()) }
                    : b,
            )
            .filter((b) =>
                b.type === "list"
                    ? b.items.length
                    : b.type === "image"
                      ? b.url
                      : b.text?.trim(),
            );
        data.tags = tagsText
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);
        data.image_url = data.cover_image_url || null;
        const url=data.image_url,alt=data.cover_image_alt,title=data.cover_image_title;
        Object.assign(data,{thumbnail_url:url,thumbnail_alt:alt,thumbnail_title:title,hero_image:{url,alt,title,caption:data.hero_image?.caption}})
        data.seo={...data.seo,og_image_url:url,og_image_alt:alt,og_image_title:title}

        data.elements = data.elements.map((block, i) => ({
            ...block,
            sort_order: i + 1,
            id: block.id || "el_" + Date.now() + "_" + i,
        }));
        data.body = data.body || "";
    }
    if (type === "services") {
        data.slug = slugify(data.slug || data.title || "").slice(0,180).replace(/-$/,"") || "service-"+crypto.randomUUID().slice(0,8);
        // Master edits must never replace the detail page.
        if (uuid) delete data.detail;
        else data.detail = { sections: [] };
        data.highlight_stats = data.highlight_stats.map(
            ({ metric, label, theme, icon_type }) => ({
                metric: metric?.trim() || null,
                label: label?.trim() || null,
                theme,
                icon_type,
            }),
        );
        data.sort_order = Math.max(1, data.sort_order || 1);
        data.sub_services = data.sub_services
            .map((item) => ({
                ...item,
                checklist: (item.checklist || []).filter((x) => x.trim()),
            }))
            .filter(
                (item) =>
                    item.title?.trim() ||
                    item.image_url ||
                    item.description?.trim() ||
                    item.checklist.length,
            )
            .map((item, i) => ({
                ...item,
                sort_order: i + 1,
            }));
    }
    return data;
}
