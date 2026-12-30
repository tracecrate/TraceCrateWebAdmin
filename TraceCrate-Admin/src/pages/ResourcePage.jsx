import PageTitle from "../components/PageTitle";
import { useCallback, useMemo, useState } from "react";
import { resourceApi } from "../api";
import Button from "../components/Button";
import DataTable from "../components/DataTable";
import Field from "../components/Field";
import Modal from "../components/Modal";
import { useList } from "../components/useList";

export default function ResourcePage({ config }) {
  const api = useMemo(() => resourceApi(config.name), [config.name]);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { page, setNumber, error, load, run } = useList(
    useCallback((n) => api.list({ page: n, ...(q && { q }) }), [api, q]),
  );

  const open = (values) => {
    setErrors({});
    setMessage("");
    window.scrollTo(0,0);setForm(values);
  };
  const edit = (row) => run(api.show(row.uuid).then((r) => open(r.data)));
  const remove = (row) =>
    window.confirm("Delete this record?") && run(api.remove(row.uuid));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = Object.fromEntries(
      config.fields.map((f) => [
        f.name,
        f.type === "number"
          ? Number(form[f.name] || 0)
          : f.type === "checkbox"
            ? !!form[f.name]
            : form[f.name] || null,
      ]),
    );
    try {
      await (form.uuid ? api.update(form.uuid, body) : api.create(body));
      setForm(null);
      load();
    } catch (x) {
      setErrors(x.fields || {});
      setMessage(x.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {label:"Order",render:r=>r.sort_order},
    { label: config.title, render: (r) => r[config.column] },
    {
      label: "Status",
      render: (r) => (
        <Button
          className={r.is_active ? "live" : "inactive"}
          variant="ghost"
          onClick={() => run(api.status(r.uuid, !r.is_active))}
        >
          {r.is_active ? "Active" : "Inactive"}
        </Button>
      ),
    },
    {
      label: "Actions",
      render: (r) => (
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => edit(r)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => remove(r)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  if(form)return <section className="panel full-editor p-6">
    <h2 className="mb-4 text-xl font-semibold"><button data-cancel aria-label="Back to list" onClick={()=>setForm(null)}>←</button>　{form.uuid?"Edit":"New"} FAQ</h2>
          <form onSubmit={save} className="space-y-3">
            {config.fields.map((f) => (
              <Field
                key={f.name}
                {...f}
                name={f.name}
                value={form[f.name]}
                error={errors[f.name]}
                onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))}
              />
            ))}
            {message && <p className="text-sm text-red-600">{message}</p>}
            <Button type="submit" disabled={busy} className="w-full">
              Save
            </Button>
          </form>
  </section>;
  return (
    <>
      <PageTitle title={config.title} />
      <div className="panel record-tools">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setNumber(1);
            setQ(search.trim());
          }}
        >
          <input
            aria-label="Search"
            placeholder="Search, then Enter"
            maxLength={100}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-neutral-300 bg-white px-3 text-sm"
          />
          <Button onClick={() => open({ is_active: true, sort_order: (page?.total||0)+1 })}>
            + Add {config.title.slice(0, -1)}
          </Button>
        </form>
      </div>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <DataTable columns={columns} page={page} onPage={setNumber} />
    </>
  );
}
