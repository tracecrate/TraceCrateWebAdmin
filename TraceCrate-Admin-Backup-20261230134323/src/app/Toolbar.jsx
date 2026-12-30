import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { modules } from "./navigation";

export default function Toolbar({ open }) {
  const [query, setQuery] = useState("");
  const results = modules.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const clear = () => setQuery("");
  return (
    <header className="toolbar">
      <button aria-label="Open menu" onClick={open}>
        <Icon name="menu" />
      </button>
      <div
        className="finder"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) clear();
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") clear();
        }}
      >
        <input
          aria-label="Search modules"
          placeholder="Search modules…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Icon name="search" />
        {query.trim() && (
          <div className="results">
            {results.map((item) => (
              <Link key={item.name} to={"/" + item.name} onClick={clear}>
                {item.title}
              </Link>
            ))}
            {!results.length && <p>No matching modules</p>}
          </div>
        )}
      </div>
    </header>
  );
}
