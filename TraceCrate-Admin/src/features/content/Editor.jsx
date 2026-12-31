import {validate} from "./validate";

import { useMediaQueue } from "./useMediaQueue";
import { useEffect, useState, useRef } from "react";
import { draftFor, payload, slugify } from "../../models/content";
import Button from "../../components/Button";
import { Field, Media, EditorContext } from "./Controls";
import ServiceFields from "./ServiceFields";
import BlogFields from "./BlogFields";

export default function Editor({ config, record, close, save }) {
    const type = config.name;
    const { stage, resolveMedia } = useMediaQueue();
    const [draft, change] = useState(() => draftFor(type, record));
    const [issues,mark]=useState({});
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
        setErrors([]); mark(old=>({...old,[path]:null}));
        change((prev) => {
            const next = structuredClone(prev);
            if(path==="body") next.elements=[];
            if (
                path === "title" &&
                !record.uuid &&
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
            
            const outgoing=payload(type,draft);
            validate(outgoing,type);
            await save(await resolveMedia(outgoing));
        } catch (err) {
            const fields={...err.fields}
            if(fields.slug)fields.title=fields.slug
            mark(fields)
            requestAnimationFrame(()=>dialog.current?.querySelector(".issue")?.scrollIntoView({block:"center"}))
            setErrors(
                Object.keys(err.fields || {}).length
                    ? [...new Set(Object.values(err.fields).flat())]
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
                </header>
                <div ref={body} className="editor-scroll">
                    <fieldset disabled={busy} className="fields">
                        <EditorContext.Provider
                            value={{
                                issues,stage,
                                draft,
                                set,
                                uploads,
                                lock: (n) => count((c) => c + n),
                            }}
                        >
                            {type === "services" ? (
                                <ServiceFields />
                            ) : type === "blogs" ? (
                                <BlogFields />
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
