import {useEffect,useState} from "react";
import {Link,useLocation,useNavigate} from "react-router-dom";
import {modules} from "./navigation";
import Icon from "../components/Icon";

export default function Toolbar({open,tight,density}){
  const {pathname}=useLocation(),navigate=useNavigate();
  const home=pathname==="/dashboard";
  const [short,shrink]=useState(false),[query,set]=useState(""),[now,time]=useState(new Date());
  useEffect(()=>{
    const scroll=()=>shrink(s=>window.scrollY>(s?12:95));
    window.addEventListener("scroll",scroll);
    const timer=setInterval(()=>time(new Date()),30000);
    return ()=>{clearInterval(timer);window.removeEventListener("scroll",scroll)};
  },[]);
  const matches=modules.filter(m=>m.title.toLowerCase().includes(query.trim().toLowerCase()));
  const title=modules.find(m=>"/"+m.name===pathname)?.title || "TraceCrate";
  return <header className={"toolbar banner "+(home?"blue ":"")+(short?"short":"")}>
    <div className="orbit" aria-hidden="true"><i/><i/></div>
    <button className="menu-toggle" onClick={open} aria-label="Open menu"><Icon name="menu"/></button>
    <div className="banner-copy">
      <Link to="/dashboard">Dashboard　/　{home?"Analytics":title}</Link>
      <h1>{title} <button title="Reload" aria-label="Reload" onClick={()=>location.reload()}>⟳</button></h1>
      <p>{home?(now.getHours()<12?"Good morning":now.getHours()<17?"Good afternoon":"Good evening")+", Admin · "+now.toLocaleString("en-IN",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):pathname==="/story"||pathname.startsWith("/service-sections")?"Ctrl + S · Save changes":"F2 · Add　 Ctrl + S · Save　 Esc · Close"}</p>
    </div>
    <div className="tools">
      <span className="profile" title="Administrator">A</span>
      <button aria-label="Toggle row density" title={tight?"Relax spacing":"Compact spacing"} onClick={density}><Icon name="dashboard"/></button>
      <div className="finder" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))set("")}}>
        <input aria-label="Search modules" placeholder="Search…    Ctrl K" value={query} onChange={e=>set(e.target.value)} onKeyDown={e=>{
          if(e.key==="Escape")set("");
          if(e.key==="Enter"&&matches[0]){navigate("/"+matches[0].name);set("");e.target.blur()}
          if(e.key==="ArrowDown"){e.preventDefault();e.currentTarget.parentElement.querySelector("a")?.focus()}
        }}/><Icon name="search"/>
        {query.trim()&&<div className="results">{matches.map(m=><Link key={m.name} onClick={()=>set("")} to={"/"+m.name}>{m.title}</Link>)}{!matches.length&&<p>No matches</p>}</div>}
      </div>
    </div>
    <div id="actions"/>
  </header>
}
