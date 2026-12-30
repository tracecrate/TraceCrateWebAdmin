import { useState } from "react";
import { moveColumn } from "../models/columns";
import ColumnPicker from "./records/ColumnPicker";
import Button from "./Button";
export default function DataTable({ columns, page, onPage }) {
  const labels = columns.map((column) => column.label);
  const [order, setOrder] = useState(labels);
  const [hidden, setHidden] = useState([]);
  const visible = order
    .filter((label) => !hidden.includes(label))
    .map((label) => columns.find((column) => column.label === label));
  const move = (from, to) => setOrder(moveColumn(order, from, to));
  if (!page) return <p className="text-sm">Loading…</p>;
  return (
    <section className="panel records">
      <ColumnPicker
        labels={order}
        hidden={hidden}
        setHidden={setHidden}
        move={move}
        reset={() => {
          setOrder(labels);
          setHidden([]);
        }}
      />
      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-neutral-50">
            <tr>
              {visible.map((c) => (
                <th
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", c.label)
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) =>
                    move(e.dataTransfer.getData("text/plain"), c.label)
                  }
                  key={c.label}
                  className="p-3"
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {page.data.map((row) => (
              <tr key={row.uuid} className="border-b last:border-0">
                {visible.map((c) => (
                  <td key={c.label} className="p-3">
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
            {!page.data.length && (
              <tr>
                <td
                  colSpan={visible.length}
                  className="p-6 text-center text-neutral-500"
                >
                  No records
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-end gap-3 text-sm">
        <Button
          variant="ghost"
          disabled={page.current_page <= 1}
          onClick={() => onPage(page.current_page - 1)}
        >
          Prev
        </Button>
        {page.current_page} / {page.last_page}
        <Button
          variant="ghost"
          disabled={page.current_page >= page.last_page}
          onClick={() => onPage(page.current_page + 1)}
        >
          Next
        </Button>
      </div>
    </section>
  );
}
