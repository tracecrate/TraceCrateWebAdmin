import SeoFields from "./SeoFields";
import { headingError } from "../../models/seo";
import { rasterAccept, imageError } from "../../api/mediaRules";
import { useState, useContext } from "react";
import { EditorContext, Field, Media, Repeat } from "./Controls";
function Block({ path, type }) {
    if (type === "image")
        return (
            <>
                <Media
                    label="Block image"
                    path={path + ".url"}
                    folder="blogs/elements"
                />
                
                <Field path={path + ".caption"} label="Caption" />
            </>
        );
    if (type === "list")
        return (
            <>
                <Field
                    path={path + ".style"}
                    label="List style"
                    options={["unordered", "ordered"]}
                />
                <Repeat
                    path={path + ".items"}
                    label="List item"
                    create={() => ""}
                >
                    {(p) => <Field path={p} label="Item" />}
                </Repeat>
            </>
        );
    return (
        <>
            {type === "heading" && (
                <Field
                    path={path + ".level"}
                    label="Heading level · H2 section / H3 subsection"
                    options={[2, 3]}
                />
            )}
            <Field path={path + ".text"} label={type} maxLength={100000} count type="rich" />
            {type === "quote" && (
                <Field path={path + ".author"} label="Quote author" />
            )}
        </>
    );
}
export default function BlogFields({ tab }) {
    const { stage, set, draft } = useContext(EditorContext);
    const [error, report] = useState("");
    function batch(event) {
        const files = Array.from(event.target.files);
        event.target.value = "";
        if (!files.length) return;
        const bad = files.find(f => imageError(f, "blogs/elements"));
        if (bad) return report(bad.name + " — " + imageError(bad, "blogs/elements"));
        report("");
        const places = [
            ["cover_image_url", "covers", draft.cover_image_url],
            ["thumbnail_url", "thumbnails", draft.thumbnail_url],
            ["hero_image.url", "hero", draft.hero_image.url],
        ].filter((p) => !p[2]);
        const extra = [];
        for (const file of files) {
            const slot = places.shift();
            if (slot) set(slot[0], stage(file, "blogs/" + slot[1]));
            else
                extra.push({
                    type: "image",
                    url: stage(file, "blogs/elements"),
                });
        }
        if (extra.length) set("elements", [...draft.elements, ...extra]);
    }

    if (tab === 0)
        return (
            <>
                <h3>
                    Images need alt text and a title. A blank post saves as an inactive
                    draft.
                </h3>
                <Field path="title" label="Title" maxLength={200} count />
                <Field path="slug" label="Slug (automatic)" />
                <Field path="sort_order" label="Sort order" type="number" />
                <Field path="is_active" label="Active" type="checkbox" />
                <Field path="category.name" label="Category" />
                <Field path="tagsText" label="Tags (comma separated)" />
                <Field path="subtitle" label="Subtitle" />
                <Field path="cta_label" label="Button label" />
                <Field
                    path="published_at"
                    label="Schedule in local time (blank = publish now if active)"
                    type="datetime-local"
                />
                <Field
                    path="is_featured"
                    label="Featured article"
                    type="checkbox"
                />
                <Field
                    path="excerpt"
                    label="Excerpt (card summary)" maxLength={10000} count
                    type="textarea"
                />
                <Field path="author.name" label="Author" />
                <Field path="author.role" label="Role" />
                <Field path="author.avatar_badge" label="Author initials" />
            </>
        );
    if (tab === 1)
        return (
            <>
                <label className="span">
                    Select several photos at once · fills empty slots in order
                    (cover, thumbnail, hero). Extras become article blocks. One
                    photo can serve all three views.
                    <input
                        type="file"
                        multiple
                        accept={rasterAccept}
                        onChange={batch}
                    />
                    {error && <span role="alert">{error}</span>}
                </label>
                <Media
                    label="Featured cover"
                    path="cover_image_url"
                    folder="blogs/covers"
                />
                
                <Media
                    label="Thumbnail"
                    path="thumbnail_url"
                    folder="blogs/thumbnails"
                />
                
                <Media
                    label="Article hero"
                    path="hero_image.url"
                    folder="blogs/hero"
                />
                
                <Field path="hero_image.caption" label="Caption" />
                <h3>Search and social sharing</h3>
                <SeoFields descriptionFallback={draft.excerpt || draft.body || draft.elements.find(b=>b.type==="paragraph")?.text}/>
            </>
        );
    return (
        <>
            <Field path="body" label="Main article · always appears before blocks" type="rich" maxLength={500000} count/>
            <div className="span quick-blocks">{["paragraph","heading","image","list","quote"].map(t=><button key={t} type="button" onClick={()=>{
                const next=t==="heading"?{type:t,level:2}:t==="list"?{type:t,style:"unordered",items:[""]}:{type:t};
                set("elements",[...draft.elements,next]);
                requestAnimationFrame(()=>document.querySelectorAll(".content-editor .repeat:last-of-type").item(0)?.scrollIntoView({block:"center"}))
            }}>+ {t}</button>)}</div>
            <small className="span">The article title is the H1. Start content headings with H2; use H3 only under an H2.</small>
            {headingError(draft.elements) && <p className="span" role="alert">{headingError(draft.elements)}</p>}
            <Repeat
                path="elements"
                label="Block"
                create={() => ({type:"paragraph"})}
                appendLabel="Add paragraph"
            >
                {(p, item) => <Block path={p} type={item.type} />}
            </Repeat>
        </>
    );
}
