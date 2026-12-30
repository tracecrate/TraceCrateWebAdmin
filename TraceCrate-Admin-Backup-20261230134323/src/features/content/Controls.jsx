import { createContext, useContext } from "react";
import MediaField from "./MediaField";
export const EditorContext = createContext(null);
// Paths mirror the Laravel JSON keys. Only the editor owns the draft.
export function useField(path) {
    const { draft, set, lock, stage } = useContext(EditorContext);
    return {
        value: path.split(".").reduce((obj, key) => obj?.[key], draft),
        onChange: (value) => set(path, value),
        lock,
        stage,
    };
}
export function Field({
    path,
    label,
    type = "text",
    options,
    required = false,
    maxLength,
    count = false,
}) {
    const { value, onChange } = useField(path);
    const props = {
        value: value ?? "",
        required,
        maxLength,
        onChange: (e) =>
            onChange(
                type === "number" ? Number(e.target.value) : e.target.value,
            ),
    };
    if (type === "checkbox")
        return (
            <label className="toggle">
                <input
                    type="checkbox"
                    checked={!!value}
                    onChange={(e) => onChange(e.target.checked)}
                />
                {label}
            </label>
        );
    return (
        <label className={type === "textarea" ? "span" : ""}>
            {label}
            {required ? " *" : ""}
            {options ? (
                <select {...props}>
                    {options.map((o) => (
                        <option key={o}>{o}</option>
                    ))}
                </select>
            ) : type === "textarea" ? (
                <textarea {...props} rows={3} />
            ) : (
                <input type={type} {...props} />
            )}
            {count && <small>{Array.from(String(value ?? "")).length}/{maxLength} characters</small>}
        </label>
    );
}
export function Media({ path, ...props }) {
    const field = useField(path);
    const dot=path.lastIndexOf("."), parent=dot<0?"":path.slice(0,dot+1), key=path.slice(dot+1);
    const pairs={icon_svg_url:["icon_alt","icon_title"],banner_image_url:["banner_alt","banner_title"],image_url:["image_alt","image_title"],cover_image_url:["cover_image_alt","cover_image_title"],thumbnail_url:["thumbnail_alt","thumbnail_title"],url:["alt",parent.startsWith("elements.")?"image_title":"title"]};
    const names=pairs[key];
    return <><MediaField {...field} {...props}/>{names&&<><Field path={parent+names[0]} label={props.label+" alt text"}/><Field path={parent+names[1]} label={props.label+" image title"}/></>}</>;
}
export function Repeat({ path, label, create, children, fixed = false }) {
    const { value: raw, onChange } = useField(path);
    const items = raw || [];
    const { uploads } = useContext(EditorContext);
    function move(i, offset) {
        const next = [...items];
        next.splice(i + offset, 0, ...next.splice(i, 1));
        onChange(next);
    }
    return (
        <div className="span">
            {items.map((item, i) => (
                <section key={i} className="repeat">
                    <header>
                        <strong>
                            {label} {i + 1}
                        </strong>
                        {!fixed && (
                            <div>
                                <button
                                    type="button"
                                    disabled={!!uploads || !i}
                                    aria-label={"Move " + label + " up"}
                                    onClick={() => move(i, -1)}
                                >
                                    ↑
                                </button>
                                <button
                                    type="button"
                                    disabled={
                                        !!uploads || i === items.length - 1
                                    }
                                    aria-label={"Move " + label + " down"}
                                    onClick={() => move(i, 1)}
                                >
                                    ↓
                                </button>
                                <button
                                    type="button"
                                    disabled={!!uploads}
                                    onClick={() =>
                                        onChange(
                                            items.filter((_, n) => n !== i),
                                        )
                                    }
                                >
                                    Remove
                                </button>
                            </div>
                        )}
                    </header>
                    <div className="fields">
                        {children(path + "." + i, item)}
                    </div>
                </section>
            ))}
            {!fixed && (
                <button
                    type="button"
                    className="append"
                    onClick={() => onChange([...items, create()])}
                >
                    + Add {label}
                </button>
            )}
        </div>
    );
}
export function Basics() {
    return (
        <>
            <Field path="title" label="Title" required />
            <Field path="slug" label="Slug (automatic)" />
            <Field path="sort_order" label="Sort order" type="number" />
            <Field path="is_active" label="Active" type="checkbox" />
        </>
    );
}
