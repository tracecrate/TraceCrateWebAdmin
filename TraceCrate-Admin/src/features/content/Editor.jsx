import { checkImages } from "./checkImages";
import { headingError, metadataErrors } from "../../models/seo";
import { useMediaQueue } from "./useMediaQueue";
import { useEffect, useState, useRef } from "react";
import { draftFor, payload, slugify, tabs } from "../../models/content";
import Button from "../../components/Button";
import { Field, Media, EditorContext } from "./Controls";
import ServiceFields from "./ServiceFields";
import BlogFields from "./BlogFields";

export default function Editor({ config, record, close, save }) {
    const type = config.name;
    const { stage, resolveMedia } = useMediaQueue();
    const [draft, change] = useState(() => draftFor(type, record));
    const [tab, select] = useState(0);
    const [errors, setErrors] = useState([]);
    const [uploads, count] = useState(0);
    const [busy, working] = useState(false);
    const dialog = useRef(null),
        body = useRef(null);
    useEffect(() => {
        window.scrollTo(0,0);
        dialog.current.querySelector("input:not([type=hidden])")?.focus({preventScroll:true});
    }, []);
    function set(path, value) {
        setErrors([]);
        change((prev) => {
            const next = structuredClone(prev);
            if (
                path === "title" &&
                (type !== "blogs" || !record.uuid) &&
                (!prev.slug || prev.slug === slugify(prev.title || ""))
            )
                next.slug = slugify(value);
            if (path === "category.name") next.category.slug = slugify(value);
            const keys = path.split("."),
                key = keys.pop();
            keys.reduce((obj, part) => (obj[part] ??= {}), next)[key] = value;
            return next;
        });
    }
    async function submit(e) {
        e.preventDefault();
        if (busy || uploads) return;
        working(true);
        try {
            setErrors([]);
            if(type==="teams"&&(!draft.name?.trim()||!draft.designation?.trim()))throw new Error("Enter the member’s name and designation.");
            if (
                type === "services" &&
                (!draft.title?.trim() || !draft.summary?.trim())
            ) {
                select(0);
                throw new Error(
                    "Enter the service name and short description.",
                );
            }
            if (type === "blogs" || type === "services") {
                const meta = metadataErrors(draft.seo?.meta_title, draft.seo?.meta_description);
                if (meta.length) { select(type === "blogs" ? 1 : 0); throw new Error(meta.join(" ")); }
                if (type === "blogs") {
                    const issue = headingError(draft.elements);
                    if (issue) { select(2); throw new Error(issue); }
                }
            }
            const outgoing=payload(type,draft);
            checkImages(outgoing, path=>{if(type==="blogs")select(path.startsWith("elements")?2:1)});
            await save(await resolveMedia(outgoing));
        } catch (err) {
            setErrors(
                Object.keys(err.fields || {}).length
                    ? Object.values(err.fields).flat()
                    : [err.message],
            );
        } finally {
            working(false);
        }
    }
    return (
        <section
            className="content-editor panel full-editor"
            ref={dialog}
            aria-label={config.singular + " editor"}
        >
            <form onSubmit={submit} noValidate>
                <header>
                    <h2>
                        <button type="button" data-cancel disabled={busy} onClick={close} aria-label="Back to list">←</button>　{record.uuid ? "Edit" : "Add"} {config.singular}
                    </h2>
                    {tabs[type].length > 1 && (
                        <nav>
                            {tabs[type].map((t, i) => (
                                <button
                                    type="button"
                                    disabled={busy}
                                    aria-pressed={tab === i}
                                    key={t}
                                    onClick={() => {
                                        select(i);
                                        window.scrollTo(0,0);
                                    }}
                                >
                                    {t}
                                </button>
                            ))}
                        </nav>
                    )}
                </header>
                <div ref={body} className="editor-scroll">
                    <fieldset disabled={busy} className="fields">
                        {type === "blogs" && (
                            <div
                                className="span"
                                style={{
                                    background: "#eef8f7",
                                    padding: 14,
                                    borderRadius: 12,
                                    fontSize: 13,
                                }}
                            >
                                Use Images & SEO for your cover. Add article text
                                and images in Content blocks.
                            </div>
                        )}
                        <EditorContext.Provider
                            value={{
                                stage,
                                draft,
                                set,
                                uploads,
                                lock: (n) => count((c) => c + n),
                            }}
                        >
                            {type === "services" ? (
                                <ServiceFields />
                            ) : type === "blogs" ? (
                                <BlogFields tab={tab} />
                            ) : (
                                <>
                                    <Field
                                        path="name"
                                        label="Full name"
                                        required
                                    />
                                    <Field
                                        path="designation"
                                        label="Designation"
                                        required
                                    />
                                    <Field
                                        path="sort_order"
                                        label="Sort order"
                                        type="number"
                                    />
                                    <Field
                                        path="is_active"
                                        label="Active"
                                        type="checkbox"
                                    />
                                    <Media
                                        label="Profile photo"
                                        path="image_url"
                                        folder="teams"
                                    />
                                </>
                            )}
                        </EditorContext.Provider>
                    </fieldset>
                </div>
                <footer>
                    {errors.length > 0 && (
                        <div role="alert">
                            {errors.map((x, i) => (
                                <p key={i}>{x}</p>
                            ))}
                        </div>
                    )}
                    <Button
                        variant="ghost"
                        disabled={busy || !!uploads}
                        onClick={close}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={busy || !!uploads}>
                        {busy ? "Saving…" : uploads ? "Uploading…" : "Save all"}
                    </Button>
                </footer>
            </form>
        </section>
    );
}
