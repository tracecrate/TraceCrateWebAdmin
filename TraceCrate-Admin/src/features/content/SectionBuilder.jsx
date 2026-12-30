import BulletInput from "./BulletInput";
import {types} from "../../app/sectionTypes";
import { useContext, useState } from "react";
import { EditorContext, Field, Media, Repeat } from "./Controls";
import "./sections.css";

function make(type) {
    return {
        type,
        enabled: true,
        layout: "right",
        source: type === "statistics" ? "company" : "custom",
        badge:
            type === "process"
                ? "Our process"
                : type === "benefits"
                  ? "Why we are best"
                  : "",
        button:
            type === "hero"
                ? "Contact us"
                : type === "cta"
                  ? "Book consultation"
                  : "",
        items:
            type === "benefits"
                ? ["teal", "dark", "green"].map((theme) => ({ theme }))
                : [],
    };
}
function template(s) {
    const d = s.detail || {},
        h = d.hero || {},
        p = d.value_proposition || {},
        w = d.why_choose_us || {};
    return [
        {
            ...make("hero"),
            badge: h.badge,
            title: h.headline_prefix || s.title,
            highlight: h.highlighted_text,
            description: h.subheadline || s.summary,
            image_url: s.media?.banner_image_url, image_alt:s.media?.banner_alt,image_title:s.media?.banner_title,
        },
        make("statistics"),
        {
            ...make("points"),
            items: (s.sub_services || []).map(
                ({ title, description, image_url,image_alt,image_title, checklist }) => ({
                    title,
                    description,
                    image_url,image_alt,image_title,
                    checklist,
                }),
            ),
        },
        {
            ...make("process"),
            badge: p.eyebrow || "Our process",
            title: p.heading,
            description: p.subheading,
            items: (p.steps || [])
                .filter((x) => x.title || x.description)
                .map(({ title, description }) => ({ title, description })),
        },
        {
            ...make("benefits"),
            badge: w.eyebrow || "Why we are best",
            title: w.heading_prefix,
            highlight: w.highlighted_text,
            items: (w.cards || []).map((x) => ({
                title: x.headline,
                description: x.sublabel,
                theme: x.theme || "teal",
            })),
        },
        { ...make("cta"), title: "Let’s start the journey together." },
    ];
}
function SectionFields({ s, i }) {
    const key = "detail.sections." + i + ".";
    const type = s.type,
        stat = type === "statistics",
        points = type === "points",
        hero = type === "hero",
        cta = type === "cta";
    return (
        <div className="fields section-body">
            <Field
                path={key + "enabled"}
                type="checkbox"
                label="Active on detail page"
            />
            {hero && (
                <Field
                    path={key + "layout"}
                    label="Image position"
                    options={["right", "left", "center"]}
                />
            )}
            {(stat || (points && s.source === "sub_services")) && (
                <Field
                    path={key + "source"}
                    label="Content source"
                    options={[stat ? "company" : "sub_services", "custom"]}
                />
            )}
            {!stat && <Field path={key + "badge"} label="Small label" />}
            <Field path={key + "title"} label={hero ? "Headline" : "Heading"} />
            {!stat && (
                <>
                    <Field path={key + "highlight"} label="Highlighted words" />
                    <Field
                        type="textarea"
                        path={key + "description"}
                        label="Description"
                    />
                </>
            )}
            {(hero || cta) && (
                <>
                    <Media
                        label={hero ? "Hero image" : "Image"}
                        path={key + "image_url"}
                        folder="services/banners"
                    />
                    <Field path={key + "button"} label="Button text" />
                    <Field
                        path={key + "link"}
                        label="Destination · /contact or https://… (blank opens contact)"
                        type="text"
                    />
                </>
            )}
            {stat && s.source === "company" && (
                <p className="span">
                    Fixed company figures · 15+ / 90% / 70+ / 100+. Choose
                    custom for different figures.
                </p>
            )}
            {points && s.source === "sub_services" && (
                <p className="span">
                    Uses the bullets from Service Master. Choose custom for a
                    separate list.
                </p>
            )}
            {!hero && !cta && s.source === "custom" && (
                <Repeat
                    path={key + "items"}
                    label={
                        stat
                            ? "Statistic"
                            : points
                              ? "Point"
                              : type === "process"
                                ? "Step"
                                : "Card"
                    }
                    create={() =>
                        points
                            ? { checklist: [] }
                            : type === "benefits"
                              ? { theme: "teal" }
                              : {}
                    }
                >
                    {(p) => (
                        <>
                            <Field
                                path={p + ".title"}
                                label={stat ? "Value" : "Title"}
                            />
                            <Field
                                path={p + ".description"}
                                label={stat ? "Label" : "Description"}
                                type={stat ? "text" : "textarea"}
                            />
                            {type === "benefits" && (
                                <Field
                                    path={p + ".theme"}
                                    label="Colour"
                                    options={["teal", "green", "dark", "light"]}
                                />
                            )}
                            {!stat && (
                                <Media
                                    path={p + ".image_url"}
                                    label="Image"
                                    folder="services/sub-services"
                                />
                            )}
                            {points && (
                                <BulletInput path={p + ".checklist"} />
                            )}
                        </>
                    )}
                </Repeat>
            )}
        </div>
    );
}
export default function SectionBuilder({kind}) {
    const { draft, set } = useContext(EditorContext);
    const list = draft.detail?.sections;
    const [open, edit] = useState(-1);
    function update(next, index) {
        set("detail.sections", next);
        edit(index);
    }
    if (!Array.isArray(list))
        return (
            <div className="span builder">
                <h3>Build the service page</h3>
                <p>
                    Start from the current page to keep its content, or choose
                    an empty layout. Nothing changes until Save sections.
                </p>
                <button
                    type="button"
                    onClick={() => update(template(draft), 0)}
                >
                    Use current layout
                </button>{" "}
                <button type="button" onClick={() => update([], -1)}>
                    Start empty
                </button>
            </div>
        );
    function move(i, to) {
        const next = list.slice();
        next.splice(to, 0, ...next.splice(i, 1));
        update(next, open < 0 ? -1 : next.indexOf(list[open]));
    }
    return (
        <div className="span builder">
            {!list.length && <button type="button" onClick={()=>update(template(draft),0)}>Build from service details</button>}
            <div className="builder-bar">
                <strong>{kind ? types[kind] : "Page order"} · {list.filter(s=>!kind || s.type===kind).length}</strong>
                {kind && <button
                    type="button"
                    disabled={list.length >= 40}
                    onClick={() => update([...list, make(kind)], list.length)}
                >
                    + Add {types[kind]}
                </button>}
            </div>
            <p>{kind ? "Select a row to edit. Position sets its order across the whole detail page." : "Reorder sections here. Choose a section in the menu to add new content."}</p>
            {list.map((s, i) => (!kind || s.type===kind) && (
                <section className="builder-row" key={i + "-" + s.type}>

            <div className="builder-bar">
                        <select
                            value={i + 1}
                            aria-label={
                                "Position of " + types[s.type] + " " + (i + 1)
                            }
                            onChange={(e) =>
                                move(i, Number(e.target.value) - 1)
                            }
                        >
                            {list.map((_, n) => (
                                <option key={n} value={n + 1}>
                                    {n + 1}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            aria-expanded={open === i}
                            className="builder-name"
                            onClick={() => edit(open === i ? -1 : i)}
                        >
                            {open === i ? "−" : "+"} {types[s.type]}{" "}
                            {s.enabled !== false ? "" : "· Hidden"}
                            <small>{s.title || s.badge}</small>
                        </button>
                        <button
                            type="button"
                            role="switch" aria-checked={s.enabled !== false} title="Toggle visibility"
                            onClick={() =>
                                set(
                                    "detail.sections." + i + ".enabled",
                                    s.enabled === false,
                                )
                            }
                        >
                            {s.enabled === false ? "Inactive" : "Active"}
                        </button>
                        <button
                            type="button"
                            disabled={list.length >= 40}
                            onClick={() =>
                                update(
                                    [
                                        ...list.slice(0, i + 1),
                                        structuredClone(s),
                                        ...list.slice(i + 1),
                                    ],
                                    i + 1,
                                )
                            }
                        >
                            Duplicate
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                if (window.confirm("Remove this section?"))
                                    update(
                                        list.filter((_, n) => n !== i),
                                        -1,
                                    );
                            }}
                        >
                            Remove
                        </button>
                    </div>
                    {open === i && <SectionFields i={i} s={s} />}
                </section>
            ))}
            {!kind && !list.some((s) => s.enabled !== false) && (
                <p>No visible sections. Only the service title will appear.</p>
            )}
        </div>
    );
}
