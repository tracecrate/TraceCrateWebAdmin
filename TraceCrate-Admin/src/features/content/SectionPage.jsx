import {checkImages} from "./checkImages";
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
    const [busy, working] = useState(false);
    const [message, notify] = useState("");
    const { stage, resolveMedia } = useMediaQueue();
    function set(path, value) {
        notify("");
        onDirty(true);
        change((old) => {
            const next = structuredClone(old);
            const keys = path.split("."),
                last = keys.pop();
            keys.reduce((parent, key) => (parent[key] ??= {}), next)[last] =
                value;
            return next;
        });
    }
    async function submit(e) {
        e.preventDefault();
        if (busy || !draft.detail?.sections) return;
        working(true);
        notify("");
        try {
            const rows = draft.detail.sections.map((section) => ({
                ...section,
                items: section.items?.map((item) => ({
                    ...item,
                    checklist: item.checklist?.filter((line) => line.trim()),
                })),
            }));
            checkImages(rows);
            const saved = await saveSections(record, await resolveMedia(rows));
            change(saved);
            onSave(saved);
            onDirty(false);
            notify("Sections saved.");
        } catch (error) {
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
                    value={{ draft, set, stage, uploads: 0, lock: () => {} }}
                >
                    <details className="span repeat">
                        <summary>SEO heading outline</summary>
                        <p>Only the first enabled hero can be H1. Other sections use H2, their cards use H3 when a section heading exists, and statistics remain text. If there is no first hero, the service name supplies the accessible H1 automatically.</p>
                        <ol>{serviceOutline(draft.detail?.sections || [], draft.title).map((row,i)=><li key={i} style={{marginLeft:(row.level-1)*16}}>H{row.level} · {row.text}{row.automatic?" (automatic)":""}</li>)}</ol>
                    </details>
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
    const kind = Object.hasOwn(types,route) ? route : null;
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
            <nav className="quick-blocks section-tabs">{Object.entries({order:"Page order",...types}).map(([k,label])=><Link className={(kind||"order")===k?"chosen":""} key={k} to={k==="order"?"/service-sections":"/service-sections/"+k}>{label}</Link>)}</nav>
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
