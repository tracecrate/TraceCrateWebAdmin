import {statusesByCode} from "../statuses";
import {request} from "../api/client";
import PageTitle from "../components/PageTitle";
import { useCallback, useState } from "react";
import { resourceApi } from "../api";
import Button from "../components/Button";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { useList } from "../components/useList";

const api = resourceApi("enquiries");

export default function Enquiries() {
  const [query,setQuery]=useState(null);
  const [item, setItem] = useState(null);
  const { page, setNumber, error, run } = useList(
    useCallback((n) => query?request("/admin/enquiries/search",{method:"POST",body:{...query,page:n}}):api.list({page:n}), [query]),
  );
  const columns = [
    { label: "Name", render: (r) => r.name },
    { label: "Email", render: (r) => r.email },
    {
      label: "Callback Status",
      render: (r) => (
        <select
          aria-label="Callback Status" value={r.status}
          onChange={(e) => run(api.update(r.uuid, { status: e.target.value }))}
          className="rounded border p-1"
        >
          {Object.keys(statusesByCode).map((s) => (
            <option key={s} value={s}>{statusesByCode[s]}</option>
          ))}
        </select>
      ),
    },
    {
      label: "Actions",
      render: (r) => (
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setItem(r)}>
            View
          </Button>
          <Button
            variant="danger"
            onClick={() =>
              window.confirm("Delete this enquiry?") && run(api.remove(r.uuid))
            }
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];
  return (
    <>
      <form className="panel quick-blocks filter" autoComplete="off" onSubmit={e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget));setNumber(1);setQuery(values.value.trim()?values:null)}}>
        <select name="field" aria-label="Search by"><option value="name">Name</option><option value="email">Email</option><option value="phone">Phone</option><option value="gst_number">GST number</option></select>
        <input name="value" placeholder="Exact match" aria-label="Exact match" maxLength="150"/>
        <Button type="submit">Find</Button><Button variant="ghost" onClick={e=>{e.target.form.reset();setQuery(null);setNumber(1)}}>Reset</Button>
      </form>
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <DataTable columns={columns} page={page} onPage={setNumber} />
      {item && (
        <Modal title={item.name} onClose={() => setItem(null)}>
          <p className="text-sm">
            {item.email} · {item.phone || "No phone"}
          </p>
          <p className="mt-3 whitespace-pre-wrap">{item.message}</p>
        </Modal>
      )}
    </>
  );
}
