import Compose from "./Compose";
import {useEffect} from "react";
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
                  ? "Why Choose Us"
                  : "",
        ...(type==="benefits" ? {title:"Why we are the best"} : {}),
        button:
            type === "hero"
                ? "Contact us"
                : type === "cta"
                  ? "Book consultation"
                  : "",
        items:
            type === "benefits"
                ? Array.from({length:6},()=>({}))
                : [],
    };
}
function SectionFields({ s, i }) {
    const key = "detail.sections." + i + ".";
    if(s.type==="benefits") return <div className="fields section-body">
        <Field path={key+"badge"} label="Small label" maxLength={240}/>
        <Field path={key+"title"} label="Heading" maxLength={240}/>
        {[0,1,2].map(n=><section key={n} className="repeat span fields">
            <Media path={key+"items."+n+".image_url"} label={"Image "+(n+1)} folder="services/sub-services"/>
        </section>)}
        {[3,4,5].map(n=>{
            const base=key+"items."+n+".";
            return <section key={n} className="repeat span fields">
                <strong className="span">Text card {n-2}</strong>
                {n!==4 && <Field path={base+"checklist.0"} label="Top label" maxLength={240}/>}
                <Field path={base+"title"} label="Main text" maxLength={240}/>
                <Field path={base+"description"} label="Bottom text" maxLength={240}/>
            </section>
        })}
    </div>
    if(s.type==="text")return <div className="fields section-body"><Compose path={key+"description"} label="Page text"/></div>
    const type = s.type,
        stat = type === "statistics",
        points = type === "points",
        hero = type === "hero",
        cta = type === "cta";
    return (
        <div className="fields section-body">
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
            {!points && <Field path={key + "title"} label={hero ? "Headline" : "Heading"} />}
            {!stat && !points && (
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
                            {!stat && type !== "process" && (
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
    const { publishHero, draft, set, issues } = useContext(EditorContext);
    const list = draft.detail?.sections ?? [];
    const [open, edit] = useState(-1);
    useEffect(()=>{
      const path=Object.keys(issues||{}).find(path=>issues[path])
      if(path){edit(Number(path.split(".")[2]));requestAnimationFrame(()=>document.querySelector(".issue")?.scrollIntoView({block:"center"}))}
    },[issues])
    function update(next, index) {
        set("detail.sections", next);
        edit(index);
    }
    function move(i, to) {
        const next = list.slice();
        next.splice(to, 0, ...next.splice(i, 1));
        update(next, open < 0 ? -1 : next.indexOf(list[open]));
    }
    return (
        <div className="span builder">
            {!list.some(row=>row.enabled!==false) && <p>No details yet. Add or enable a section and save to publish.</p>}
            <div className="builder-bar">
                <strong>{kind ? types[kind] : "Page order"} · {list.filter(s=>!kind || s.type===kind).length}</strong>
                {Object.entries(types).filter(([k])=>k!=="cta").map(([k,label])=><button key={k} type="button" disabled={list.length>=40} onClick={()=>update([...list,make(k)],list.length)}>+ {label}</button>)}
            </div>
            <p>{kind ? "Select a row to edit. Position sets its order across the whole detail page." : "Select a row to edit. Use the number to move it. The consultation banner stays at the end."}</p>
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
                    {open === i && s.type==="hero" && <div className="builder-bar" style={{flexWrap:"wrap",padding:"12px"}}>
                        <span>{s.enabled===false?"Hidden. Saving changes alone keeps this hero hidden.":"Visible after saving if the service is active."}</span>
                        <button type="button" style={{background:"#041735",color:"white",padding:"10px 16px",borderRadius:10}} onClick={event=>publishHero(event,i)}>Save and publish hero</button>
                        <small>Saves all section edits and enables this hero.</small>
                    </div>}
                    {open === i && <SectionFields i={i} s={s} />}
                </section>
            ))}
        </div>
    );
}
