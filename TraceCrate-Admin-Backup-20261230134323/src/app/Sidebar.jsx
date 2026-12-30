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
                <details open className="service-menu">
                    <summary>
                        <Icon name="services" />
                        <span>Services</span>
                    </summary>
                    <NavLink to="/services" onClick={close} title="Service Master"><Icon name="services"/><span>Service Master</span></NavLink>
                    <details open className="section-links">
                      <summary><Icon name="blogs"/><span>Service Section</span></summary>
                      <NavLink end to="/service-sections" onClick={close}>Page order</NavLink>
                      {modules.filter(m=>m.group==="Sections").map(m=>
                        <NavLink key={m.name} to={"/"+m.name} onClick={close}>{m.title}</NavLink>)}
                    </details>
                </details>
                {modules
                    .filter((item) => !item.group || item.group==="Website")
                    .map(({ name, title }) => (
                        <NavLink
                            key={name}
                            to={"/" + name}
                            title={title}
                            aria-label={title}
                            onClick={close}
                        >
                            <Icon name={name} />
                            <span>{title}</span>
                        </NavLink>
                    ))}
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
