import {statusesByCode} from "../statuses";
import {useEffect,useState} from "react";
import {createPortal} from "react-dom";
import {Link} from "react-router-dom";
import {request} from "../api/client";
import Icon from "../components/Icon";

const groups=["services","blogs","teams","faqs"],labels=["Services","Blog posts","Team members","FAQs"];
const colors=["#158862","#146893","#f6a501","#3c4352"];
const sum=a=>a.reduce((x,y)=>x+Number(y),0);

function Trend({series,dates}){
  const high=Math.max(1,...series),x=i=>i*800/(series.length-1),y=v=>150-v/high*133;
  const points=series.map((v,i)=>x(i)+","+y(v)).join(" ");
  return <section className="panel trend">
    <small>New enquiries · {series.length} days</small><h2>{sum(series)}</h2>
    <svg viewBox="-4 0 808 161" role="img" aria-label="Enquiries by date">
      <defs><linearGradient id="wash" x2="0" y2="1"><stop stopColor="#ff8739" stopOpacity=".38"/><stop offset="100%" stopColor="#ff8739" stopOpacity=".01"/></linearGradient></defs>
      {[15,60,105,150].map(y=><path key={y} d={"M0 "+y+"h800"} strokeDasharray="4 3" stroke="#ddd"/>)}
      <polygon points={"0,150 "+points+" 800,150"} fill="url(#wash)"/>
      <polyline points={points} fill="none" stroke="#f56b0b" strokeLinejoin="round" strokeWidth="2"/>
      {series.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r="4" fill={v?"#f56b0b":"transparent"}><title>{dates[i]} · {v}</title></circle>)}
    </svg>
    <div className="between"><small>{dates[0]}</small><small>{dates.at(-1)}</small></div>
  </section>
}
export default function Dashboard(){
  const [days,period]=useState(30),[data,show]=useState(),[error,fail]=useState("");
  useEffect(()=>{let current=true;fail("");show(null);request("/admin/dashboard?days="+days).then(r=>{if(current)show(r)}).catch(e=>{if(current)fail(e.message)});return ()=>{current=false}},[days]);
  if(error)return <p role="alert">{error}</p>;
  if(!data)return <p role="status">Loading dashboard…</p>;
  const {cards,series,dates,heat,updates,statuses,admins}=data;
  const count=sum(cards.map(c=>c.total)),active=sum(cards.map(c=>c.active)),pct=count?Math.round(active/count*100):0;
  const peak=Math.max(1,...heat);
  let end=0;
  const slices=cards.map((c,i)=>{const start=end;end+=count?c.total/count*100:0;return colors[i]+" "+start+"% "+end+"%"});
  function download(){
    const url=URL.createObjectURL(new Blob([["Date,Enquiries,"+labels.join(","),...dates.map((d,i)=>[d,series[i],...cards.map(c=>c.series[i])].join(","))].join("\r\n")],{type:"text/csv"}));
    const a=document.createElement("a");a.href=url;a.download="TraceCrate-activity.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <div className="desk">
    {createPortal(<><select aria-label="Period" value={days} onChange={e=>period(Number(e.target.value))}>{[7,30,90].map(n=><option value={n} key={n}>Last {n} days</option>)}</select><button onClick={download}>↑ Export</button></>,document.getElementById("actions"))}
    <div className="tiles">{cards.map((c,i)=><Link key={i} to={"/"+groups[i]} style={{"--tone":colors[i]}} className="panel tile">
      <div className="between">{labels[i]}<i><Icon name={groups[i]}/></i></div>
      <div className="between"><h2>{c.total}</h2><div className="bars" aria-label="Recent additions">{c.series.slice(-12).map((v,n)=><b key={n} title={data.dates.slice(-12)[n]+" · "+v} style={{height:3+40*v/Math.max(...c.series,1)}}/>)}</div></div>
      <footer><span>{c.active} active</span>　{sum(c.series)} added in {days} days</footer>
    </Link>)}</div>
    <div className="twos"><Trend series={series} dates={dates}/><div className="stack">{Object.keys(statusesByCode).map((s,i)=><Link className="panel metric" key={s} to="/enquiries"><i><Icon name={["enquiries","teams","services","enquiries","teams"][i]}/></i><div><small>{statusesByCode[s]}</small><h3>{statuses[s]||0}</h3></div><b><svg width="30" height="24" viewBox="0 0 30 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M2 20L11 11L17 16L27 5M18 5H27V14"/></svg></b></Link>)}</div></div>
    <div className="threes">
      <section className="panel"><h4>Content mix</h4><div className="donut" style={{background:count?"conic-gradient("+slices.join(",")+")":"#e6e9ef"}}><strong>{count}</strong></div>
        {cards.map((c,i)=><Link key={i} className="line" to={"/"+groups[i]}><b style={{color:colors[i]}}>●</b>{labels[i]}<strong>{c.total}</strong></Link>)}
      </section>
      <section className="panel"><h4>Recent blog edits</h4>{updates.map((b,i)=><Link key={i} className="line" to="/blogs"><Icon name="blogs"/><span className="truncate">{b.title}</span><strong>{b.is_active?"Active":"Draft"}</strong></Link>)}{!updates.length&&<p className="py-6">No articles yet.</p>}<Link className="all" to="/blogs">Manage blogs</Link></section>
      <section className="panel"><h4>Active content</h4><div className="gauge" style={{"--angle":pct*1.8+"deg"}}><strong>{pct}%</strong></div>
        <div className="line">Active<strong>{active}</strong></div><div className="line">Inactive<strong>{count-active}</strong></div>
      </section>
    </div>
    <div className="twos"><section className="panel"><h4>Enquiries by hour · last 7 days</h4><div className="heat">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day,i)=><div key={day}><small>{day}</small>{heat.slice(24*i,24*i+24).map((v,j)=><i style={{opacity:.1+.9*v/peak}} title={day+" "+j+":00 · "+v} key={j}/>)}</div>)}</div></section>
    <section className="panel"><h4>Workspace · {admins} active admins</h4>{["Ctrl K|Search modules","Alt 1–8|Open a module","F2|New record","Ctrl S|Save changes","Esc|Close editor"].map(s=><div className="line" key={s}>{s.split("|")[1]}<strong>{s.split("|")[0]}</strong></div>)}</section></div>
  </div>
}
