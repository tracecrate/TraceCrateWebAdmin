import {validate} from "./validate";
import { serviceOutline } from "../../models/seo";
import { useEffect, useState } from "react";
import {types} from "../../app/sectionTypes";
import { Link, useParams } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import Button from "../../components/Button";
import { listServices, saveSections } from "../../api/serviceSections";
import { EditorContext } from "./Controls";
import SectionBuilder from "./SectionBuilder";
import { useMediaQueue } from "./useMediaQueue";
import "../../styles/content.css";

function PageEditor({ record, onSave, onDirty, dirty, kind }) {
    useEffect(()=>{
        if(!dirty) return;
        const warn=e=>{e.preventDefault();e.returnValue=""};
        window.addEventListener("beforeunload",warn);
        return ()=>window.removeEventListener("beforeunload",warn);
    },[dirty]);
    const [draft, change] = useState(record);
    const [issues,mark]=useState({});
    const [busy, working] = useState(false);
    const [message, notify] = useState("");
    const { stage, resolveMedia } = useMediaQueue();
    function set(path, value) {
        notify("");mark(old=>({...old,[path]:null}));
        onDirty(true);
        change((old) => {
            const next = structuredClone(old);
            const keys = path.split("."),
                last = keys.pop();
            keys.reduce((parent, key, index) => {
                const numeric = /^\d+$/.test(keys[index+1] ?? last);
                if (numeric && !Array.isArray(parent[key])) parent[key]=[];
                if (!numeric && Array.isArray(parent[key]) && !parent[key].length) parent[key]={};
                if (key==="items" && parent.type==="benefits") {
                    while(parent.items.length<6) parent.items.push({});
                }
                return parent[key] ??= {};
            }, next)[last] =
                value;
            return next;
        });
    }
    async function submit(e, publishIndex = -1) {
        e.preventDefault();
        if (busy || !draft.detail?.sections) return;
        working(true);
        notify("");
        try {
            const rows = draft.detail.sections.map((section,index) => ({
                ...section,
                ...(index===publishIndex && section.type==="hero" ? {enabled:true} : {}),
                items: section.items?.map((item) => ({
                    ...item,
                    checklist: item.checklist?.filter((line) => line.trim()),
                })),
            }));
            validate({detail:{sections:rows}});mark({});
            const saved = await saveSections(record, await resolveMedia(rows));
            change(saved);
            onSave(saved);
            onDirty(false);
            const heroes=saved.detail.sections.filter(s=>s.type==="hero");
            if(!heroes.length) return notify("Sections saved.");
            if(!saved.is_active) return notify("Saved. Activate this service in Service Master to publish.");
            const visible=heroes.filter(s=>s.enabled!==false);
            if(!visible.length) return notify("Saved. Hero is hidden. Open it and choose Save and publish hero.");
            try {
                const base=import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";
                const response=await fetch(base+"/services/"+encodeURIComponent(saved.slug),{cache:"no-store",signal:AbortSignal.timeout(10000)});
                if(!response.ok)throw Error();
                const live=(await response.json()).data.detail.sections.filter(s=>s.type==="hero" && s.enabled!==false);
                const fields=["title","badge","highlight","description","image_url","button","link","layout"];
                if(live.length!==visible.length || !visible.every((row,i)=>fields.every(k=>row[k]===live[i][k])))throw Error();
                notify("Saved. Hero verified on the public API.");
            }catch{
                notify("Saved, but the public API did not confirm the hero. Check the service URL and API settings.");
            }
        } catch (error) {
            mark(error.fields||{});
            notify(
                Object.values(error.fields || {})
                    .flat()
                    .join(" ") || error.message,
            );
        } finally {
            working(false);
        }
    }
    return (
        <form onSubmit={submit} noValidate>
            <fieldset className="fields" disabled={busy}>
                <EditorContext.Provider
                    value={{ publishHero:(event,index)=>submit(event,index), issues,draft, set, stage, uploads: 0, lock: () => {} }}
                >
                    <SectionBuilder key={kind || "order"} kind={kind} />
                </EditorContext.Provider>
            </fieldset>
            <div className="section-save">
                <span role="status">{message || (dirty ? "Unsaved changes across sections" : "")}</span>
                <Button
                    type="submit"
                    disabled={busy || !draft.detail?.sections}
                >
                    {busy ? "Saving…" : "Save changes"}
                </Button>
            </div>
        </form>
    );
}

export default function SectionPage() {
    const {kind:route} = useParams();
    const kind=null;
    const [records, load] = useState(null),
        [id, select] = useState(()=>sessionStorage.getItem("editingService") || ""),
        [error, fail] = useState(""),
        [dirty, mark] = useState(false);
    useEffect(() => {
        listServices()
            .then(rows=>{
                load(rows);
                select(last=>rows.some(r=>r.uuid===last)?last:rows[0]?.uuid || "");
            })
            .catch((e) => fail(e.message));
    }, []);
    const current = records?.find((row) => row.uuid === id);
    return (
        <>
            <section className="panel section-workspace">
                {error ||
                    (!records ? (
                        "Loading services…"
                    ) : !records.length ? (
                        <Link to="/services">
                            Create a service in Service Master first →
                        </Link>
                    ) : (
                        <>
                            <div className="fields">
                                <label>
                                    Service
                                    <select
                                        value={id}
                                        onChange={(e) => {
                                            if (
                                                dirty &&
                                                !window.confirm(
                                                    "Discard unsaved changes?",
                                                )
                                            )
                                                return;
                                            sessionStorage.setItem("editingService",e.target.value);
                                            select(e.target.value);
                                            mark(false);
                                        }}
                                    >
                                        <option value="">
                                            Select a service
                                        </option>
                                        {records.map((row) => (
                                            <option
                                                key={row.uuid}
                                                value={row.uuid}
                                            >
                                                {row.title} /
                                                {row.slug || row.uuid}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                            {current ? (
                                <PageEditor
                                    key={id}
                                    record={current} dirty={dirty} kind={kind}
                                    onDirty={mark}
                                    onSave={(saved) =>
                                        load((old) =>
                                            old.map((row) =>
                                                row.uuid === saved.uuid
                                                    ? saved
                                                    : row,
                                            ),
                                        )
                                    }
                                />
                            ) : (
                                <p>
                                    Choose a service to manage its detail page.
                                </p>
                            )}
                        </>
                    ))}
            </section>
        </>
    );
}
