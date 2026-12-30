import { metadataErrors, SEO_LIMITS } from "../../models/seo";
import { rasterAccept, imageError } from "../../api/mediaRules";
import {useEffect,useMemo,useState} from "react";
import {request} from "../../api/client";
import {uploadImage} from "../../api/media";
import defaults from "../../config/site-content.json";
import "./site-content.css";

const website=(import.meta.env.VITE_WEBSITE_URL||"http://localhost:3000").replace(/\/$/,"");
const urlOf=(url)=>url?.startsWith("/")?website+url:url;
function SlotCard({group,id,item,save}) {
  const [draft,set]=useState(item),[file,setFile]=useState(null),[busy,loading]=useState(false),[notice,message]=useState("");
  useEffect(()=>{set(item);setFile(null)},[item]);
  const update=(key,value)=>set(prev=>({...prev,[key]:value}));
  function chooseFile(event) {
    const chosen=event.target.files?.[0];
    if (!chosen) return;
    const error=imageError(chosen,"site/images");
    if(error){message(error);setFile(null);event.target.value="";return;}
    message("");setFile(chosen);
  }
  async function submit(reset=false){
    loading(true);message("");
    try {
      if(group==="text"&&item.heading&&!reset&&!draft.value?.trim())throw new Error("Heading text cannot be blank.");
      if(group==="pages"&&!reset){const errors=metadataErrors(draft.title,draft.description,true);if(errors.length)throw new Error(errors.join(" "));}
      let value;
      if(group==="images"){
        const url=file&&!reset?(await uploadImage(file,"site/images")).url:draft.url;
        value={url:url?.startsWith("/")?null:url||null,alt:draft.decorative?"":draft.alt,title:draft.title,decorative:!!draft.decorative};
      }else if(group==="text")value={value:draft.value}; else value={title:draft.title,description:draft.description,og_image_url:file&&!reset?(await uploadImage(file,"site/images")).url:draft.og_image_url||null};
      const result=await request("/admin/site-content",{method:"PUT",body:{group,key:id,value,reset}});
      save(id,result.data);message(reset?"Restored design default":"Saved");setFile(null);
    }catch(e){message(e.message)}finally{loading(false)}
  }
  return <form className="scms-card" onSubmit={e=>{e.preventDefault();submit()}}>
    <header><div><strong>{item.label}</strong><small>{group==="images"?item.page:id} · {id}</small></div></header>
    {group==="images"?<>
      {draft.url?<img className="scms-preview" src={urlOf(draft.url)} alt={draft.alt||""}/>:<div className="scms-preview scms-placeholder">Image placeholder</div>}
      <label>Replace image (max 1 MB)<input type="file" accept={rasterAccept} onChange={chooseFile}/></label>
      {file&&<small>{file.name} · uploads on save</small>}
      <label>Image URL (optional)<input value={draft.url?.startsWith("/")?"":draft.url||""} placeholder="Current Figma asset" onChange={e=>update("url",e.target.value)}/></label>
      <label className="scms-check"><input type="checkbox" checked={!!draft.decorative} onChange={e=>update("decorative",e.target.checked)}/>Decorative image (empty alt)</label>
      <label>Alternative text<input maxLength={240} required={!draft.decorative} disabled={draft.decorative} value={draft.alt||""} onChange={e=>update("alt",e.target.value)} placeholder="Describe meaningful visual content"/></label>
      <label>Image title<input maxLength={240} value={draft.title||""} onChange={e=>update("title",e.target.value)}/></label>
    </>:group==="text"?<label>{item.heading?"Heading text (required)":"Editable copy"}<textarea required={!!item.heading} rows={5} value={draft.value||""} onChange={e=>update("value",e.target.value)} /></label>:<>
      <label>Meta title<input required maxLength={SEO_LIMITS.title} value={draft.title} onChange={e=>update("title",e.target.value)}/><small>{draft.title.length} characters</small></label>
      <label>Meta description<textarea required maxLength={SEO_LIMITS.description} value={draft.description} onChange={e=>update("description",e.target.value)}/><small>{draft.description.length} characters</small></label>
      <label>Upload social sharing image (max 1 MB)<input type="file" accept={rasterAccept} onChange={chooseFile}/></label>{file&&<small>{file.name} · uploads on save</small>}<label>Social sharing image URL<input type="url" value={draft.og_image_url||""} onChange={e=>update("og_image_url",e.target.value)}/></label>
      <div className="scms-search"><small>{website}{id}</small><b>{draft.title}</b><span>{draft.description}</span></div>
    </>}
    <footer><button disabled={busy} type="submit">{busy?"Saving…":"Save changes"}</button><button disabled={busy} type="button" onClick={()=>submit(true)}>Reset design default</button></footer>
    {notice&&<p role="status">{notice}</p>}
  </form>
}
export default function SiteContentPage(){
  const [content,set]=useState(defaults),[tab,select]=useState("images"),[filter,search]=useState("All"),[error,report]=useState(""),[ready,setReady]=useState(false);
  useEffect(()=>{request("/admin/site-content").then(r=>{set(r.data);setReady(true)}).catch(e=>report(e.message))},[]);
  const groups=useMemo(()=>["All",...new Set(Object.values(content[tab]||{}).map(i=>i.page))],[content,tab]);
  return <section className="scms"><h1>Website content & SEO</h1><p>Update fixed design image slots and page copy without changing the UI. Services, blogs and team images are managed in their respective modules.</p>
    <div className="scms-tabs"><button aria-pressed={tab==="images"} onClick={()=>{select("images");search("All")}}>Image placeholders</button><button aria-pressed={tab==="pages"} onClick={()=>select("pages")}>Page SEO</button><button aria-pressed={tab==="text"} onClick={()=>{select("text");search("All")}}>Page text</button></div>
    {tab!=="pages"&&<label>Page <select value={filter} onChange={e=>search(e.target.value)}>{groups.map(x=><option key={x}>{x}</option>)}</select></label>}
    {error&&<p role="alert">{error}. Check the backend and database migrations.</p>}
    {!ready&&!error&&<p>Loading...</p>}
    {ready&&<div className="scms-grid">{Object.entries(content[tab]).filter(([_,i])=>tab==="pages"||filter==="All"||i.page===filter).map(([id,item])=><SlotCard key={tab+id} group={tab} id={id} item={item} save={(key,value)=>set(prev=>({...prev,[tab]:{...prev[tab],[key]:value}}))}/>)}</div>}
  </section>
}
