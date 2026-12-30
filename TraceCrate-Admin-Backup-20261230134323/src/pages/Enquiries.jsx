import PageTitle from "../components/PageTitle";
import { useCallback, useState } from "react";
import { resourceApi } from "../api";
import Button from "../components/Button";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { useList } from "../components/useList";

const api = resourceApi("enquiries");

export default function Enquiries() {
  const [item, setItem] = useState(null);
  const { page, setNumber, error, run } = useList(
    useCallback((n) => api.list({ page: n }), []),
  );
  const columns = [
    { label: "Name", render: (r) => r.name },
    { label: "Email", render: (r) => r.email },
    {
      label: "Status",
      render: (r) => (
        <select
          value={r.status}
          onChange={(e) => run(api.update(r.uuid, { status: e.target.value }))}
          className="rounded border p-1"
        >
          {["new", "contacted", "closed"].map((s) => (
            <option key={s}>{s}</option>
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
      <PageTitle title="Enquiries" />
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
