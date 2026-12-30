import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Sidebar from "../app/Sidebar";
import Toolbar from "../app/Toolbar";

export default function Layout() {
  const { loggedIn, logout } = useAuth();
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  if (!loggedIn) return <Navigate to="/login" replace />;

  const close = () => setOpen(false);
  return (
    <div
      className={`shell ${compact ? "compact" : ""} ${open ? "open" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button className="shade" aria-label="Close menu" onClick={close} />
      <Sidebar
        compact={compact}
        logout={logout}
        close={close}
        toggle={() => (open ? close() : setCompact(!compact))}
      />
      <main>
        <Toolbar open={() => setOpen(true)} />
        <Outlet />
      </main>
    </div>
  );
}
