import { NavLink } from "react-router-dom";
import logo from "../assets/logo.webp";
import Icon from "../components/Icon";
import { modules } from "./navigation";

export default function Sidebar({ compact, toggle, close, logout }) {
    return (
        <aside className="rail">
            <div className="brand">
                <img src={logo} alt="Trace Crate" />
                <button onClick={toggle} aria-label="Toggle navigation">
                    <Icon name={compact ? "expand" : "collapse"} />
                </button>
            </div>
            <small>Workspace</small>
            <nav>
              {modules.filter(m=>m.group!=="Sections").map(({name,title},i)=>
                <NavLink key={name} to={"/"+name} title={title+" · Alt+"+(i+1)} aria-label={title} onClick={close}>
                  <Icon name={name}/><span>{title}</span>
                </NavLink>)}
            </nav>
            <button
                className="exit"
                onClick={logout}
                aria-label="Logout"
                title="Logout"
            >
                <Icon name="logout" />
                <span>Logout</span>
            </button>
        </aside>
    );
}
