import { useState,useEffect } from "react";
import { Navigate, Outlet,useNavigate,useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {modules} from "../app/navigation";
import Sidebar from "../app/Sidebar";
import Toolbar from "../app/Toolbar";

export default function Layout() {
  const { loggedIn, logout } = useAuth();
  const [compact,setCompact]=useState(()=>localStorage.getItem("rail")!=="wide");
  const [tight,setTight]=useState(()=>localStorage.getItem("density")!=="relaxed");
  const navigate=useNavigate(),{pathname}=useLocation();
  useEffect(()=>{window.scrollTo(0,0);setOpen(false)},[pathname]);
  useEffect(()=>{
    const key=e=>{
      if(!loggedIn||e.isComposing)return;
      const dialog=document.querySelector(".full-editor,[role=dialog]");
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){
        e.preventDefault();
        const form=dialog?.querySelector("form") || document.querySelector(".section-workspace form");
        if(form && !form.querySelector('[type=submit]:disabled'))form.requestSubmit();
        return;
      }
      if(dialog){if(e.key==="Escape"&&dialog.tagName!=="DIALOG")dialog.querySelector('[aria-label=Close],[data-cancel]')?.click();return}
      if(e.key==="Escape"){setOpen(false);document.activeElement?.blur()}
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();document.querySelector(".finder input")?.focus()}
      if(e.altKey&&/^[1-8]$/.test(e.key)){e.preventDefault();navigate("/"+modules.filter(m=>m.group!=="Sections")[Number(e.key)-1].name)}
      if(e.key==="F2"){e.preventDefault();document.querySelector(".record-tools .primary")?.click()}
    };
    window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key);
  },[navigate,loggedIn]);
  const [open, setOpen] = useState(false);
  if (!loggedIn) return <Navigate to="/login" replace />;

  const close = () => setOpen(false);
  return (
    <div
      className={`shell ${tight?"dense":""} ${compact ? "compact" : ""} ${open ? "open" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button className="shade" aria-label="Close menu" onClick={close} />
      <Sidebar
        compact={compact}
        logout={logout}
        close={close}
        toggle={() => (open ? close() : (localStorage.setItem("rail",compact?"wide":"compact"),setCompact(!compact)))}
      />
      <main>
        <Toolbar tight={tight} density={()=>{localStorage.setItem("density",tight?"relaxed":"compact");setTight(!tight)}} open={() => setOpen(true)} />
        <Outlet />
      </main>
    </div>
  );
}
