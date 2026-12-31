import {useEffect,useState} from "react"
import {request} from "../api/client"
import {Media,EditorContext} from "../features/content/Controls"
import {useMediaQueue} from "../features/content/useMediaQueue"
import Button from "../components/Button"
import "../styles/content.css"

const keys=[1,2,3,4].map(n=>"/tc/story-"+n+".png")
export default function Story(){
 const [draft,change]=useState([]),[issues,mark]=useState({}),[busy,lock]=useState(false),[status,tell]=useState("Loading photos…")
 const {stage,resolveMedia}=useMediaQueue()
 useEffect(()=>{request("/admin/site-content").then(r=>{change(keys.map(key=>r.data.images[key]));tell("")}).catch(e=>tell(e.message))},[])
 function set(path,value){
 const [id,field]=path.split(".")
 change(rows=>rows.map((row,i)=>i===Number(id)?{...row,[field]:value,dirty:true}:row))
 mark(old=>({...old,[path]:null}))
 tell("Unsaved changes")
 }
 async function save(e){
 e.preventDefault()
 if(busy)return
 const errors={}
 draft.forEach((row,i)=>{if(row.dirty&&row.url)for(const f of ["alt","title"])if(!row[f]?.trim())errors[i+"."+f]="Enter "+(f==="alt"?"alt text":"a title")+" for photo "+(i+1)+"."})
 mark(errors)
 if(Object.keys(errors).length)return tell("Check the marked photos.")
 lock(true)
 let i=0
 try{
 for(;i<draft.length;i++){
 const row=draft[i]
 if(!row.dirty)continue
 const {alt,title,url}=row
 const body={group:"images",key:keys[i],...(!url?{reset:true}:{value:await resolveMedia({url,alt,title,decorative:false})})}
 const r=await request("/admin/site-content",{method:"PUT",body})
 const index=i
 change(rows=>rows.map((v,j)=>j===index?r.data:v))
 }
 tell("Our Story saved.")
 }catch(e){tell("Photo "+(i+1)+" · "+e.message);mark(Object.fromEntries(Object.entries(e.fields||{}).map(([key,msg])=>[key==="url"?i+".url":key.replace("value.",i+"."),msg])))}
 finally{lock(false)}
 }
 return <section className="panel section-workspace"><h2>About · Our Story</h2><p>Photos 1 and 2 sit side by side. Photos 3 and 4 stack on the right. Remove a photo to restore the original.</p>
 <form onSubmit={save} noValidate><EditorContext.Provider value={{draft,set,issues,stage}}>
 <fieldset disabled={busy} className="fields">{draft.map((row,i)=><div key={i} className="repeat fields"><Media path={i+".url"} label={"Photo "+(i+1)} folder="site/images"/></div>)}</fieldset>
 <div className="section-save"><span role="status">{status}</span><Button type="submit" disabled={busy||!draft.some(x=>x.dirty)}>Save photos</Button></div>
 </EditorContext.Provider></form></section>
}
