import { useState, useCallback, useMemo } from "react";
import { resourceApi } from "../../api";
import { useList } from "../../components/useList";
import DataTable from "../../components/DataTable";
import PageTitle from "../../components/PageTitle";
import Button from "../../components/Button";
import Editor from "./Editor";
import "../../styles/content.css";

function Identity({ row }) {
    const src =
        row.media?.icon_svg_url ||
        row.thumbnail_url ||
        row.cover_image_url ||
        row.hero_image?.url ||
        row.image_url;
    return (
        <div className="identity">
            {row.media?.icon_svg_url ? (
                <span className="service-icon">
                    <img src={src} alt="" />
                </span>
            ) : src ? (
                <img
                    className={
                        row.media?.icon_svg_url ? "badge-icon" : "record-photo"
                    }
                    src={src}
                    alt=""
                />
            ) : (
                <span className="badge-icon">
                    {(row.title || row.name)?.[0]}
                </span>
            )}
            <div>
                <strong>{row.title || row.name}</strong>
                <small>{row.slug ? "/" + row.slug : row.designation}</small>
            </div>
        </div>
    );
}
export default function ContentPage({ config }) {
    const api = useMemo(() => resourceApi(config.name), [config]);
    const [search, query] = useState(""),
        [q, filter] = useState("");
    const [record, open] = useState(null);
    const { page, setNumber, load, run, error } = useList(
        useCallback(
            (n) => api.list({ page: n, ...(q ? { q } : {}) }),
            [api, q],
        ),
    );
    async function save(data) {
        if (record.uuid) await api.update(record.uuid, data);
        else await api.create(data);
        open(null);
        await load();
    }
    function remove(row) {
        if (!window.confirm("Delete " + (row.title || row.name) + "?")) return;
        run(
            api.remove(row.uuid).then(() => {
                if (page.data.length === 1 && page.current_page > 1)
                    setNumber(page.current_page - 1);
            }),
        );
    }
    const columns = [
        {
            label: "Order",
            render: (r) => String(r.sort_order).padStart(2, "0"),
        },
        { label: config.singular, render: (r) => <Identity row={r} /> },
        config.name === "services"
            ? {
                  label: "Placements",
                  render: (r) => (
                      <div className="pills">
                          <span>Timeline</span>
                          {r.is_featured && <span>Featured</span>}
                          <span>Detail Page</span>
                      </div>
                  ),
              }
            : config.name === "blogs"
              ? {
                    label: "Category",
                    render: (r) => r.category?.name || "General",
                }
              : null,
        {
            label: "Status",
            render: (r) => (
                <Button
                    variant="ghost"
                    className={r.is_active ? "live" : "inactive"}
                    onClick={() => run(api.status(r.uuid, !r.is_active))}
                >
                    {config.name === "blogs" &&
                    r.is_active &&
                    Date.parse(r.published_at) > Date.now()
                        ? "Scheduled"
                        : r.is_active
                          ? "Active"
                          : "Inactive"}
                </Button>
            ),
        },
        {
            label: "Actions",
            render: (r) => (
                <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => open(r)}>
                        Edit
                    </Button>
                    <Button variant="danger" onClick={() => remove(r)}>
                        Delete
                    </Button>
                </div>
            ),
        },
    ].filter(Boolean);
    return (
        <>
            <PageTitle title={config.title} />
            <div className="panel record-tools">
                <form
                    className="flex gap-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        setNumber(1);
                        filter(search.trim());
                    }}
                >
                    <input
                        className="rounded-xl border border-neutral-300 px-4"
                        aria-label="Search records"
                        placeholder={
                            "Search " + config.title.toLowerCase() + "…"
                        }
                        type="search"
                        value={search}
                        onChange={(e) => {
                            query(e.target.value);
                            if (!e.target.value) {
                                filter("");
                                setNumber(1);
                            }
                        }}
                    />
                    <Button onClick={() => open({})}>
                        + Add {config.singular}
                    </Button>
                </form>
            </div>
            {error && <p role="alert">{error}</p>}
            {!page && !error ? (
                <div
                    className="panel p-6 animate-pulse"
                    role="status"
                    aria-label="Loading records"
                >
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="mb-4 h-12 rounded-xl bg-neutral-100"
                        />
                    ))}
                </div>
            ) : page?.data.length ? (
                <DataTable columns={columns} page={page} onPage={setNumber} />
            ) : (
                !error && (
                    <section className="panel p-12 text-center">
                        {q
                            ? "No matches. Try another search."
                            : "No records yet. Add your first " +
                              config.singular.toLowerCase() +
                              "."}
                    </section>
                )
            )}
            {record && (
                <Editor
                    record={record}
                    config={config}
                    close={() => open(null)}
                    save={save}
                />
            )}
        </>
    );
}
