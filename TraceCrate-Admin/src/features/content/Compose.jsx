import {useState} from "react";
import FormatIcon from "./FormatIcon";
import {useEditor,EditorContent} from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Highlight from "@tiptap/extension-highlight"
import Image from "@tiptap/extension-image"
import {useField,Issue} from "./Controls"
import "./compose.css"

function paragraph(text=""){
 return {type:"paragraph",content:text.split(/(\*\*[^*]+\*\*|_[^_]+_|\+\+[^+]+\+\+|\[[^\]]+\]\(https?:\/\/[^)]+\))/g).filter(Boolean).map(t=>{
 const link=t.match(/^\[(.+)\]\((.+)\)$/)
 if(link)return {type:"text",text:link[1],marks:[{type:"link",attrs:{href:link[2]}}]}
 for(const [m,type] of [["**","bold"],["_","italic"],["++","underline"]])if(t.length>2*m.length&&t.startsWith(m)&&t.endsWith(m))return {type:"text",text:t.slice(m.length,-m.length),marks:[{type}]}
 return {type:"text",text:t}
 })}
}
function initial(value,blocks){
 if(value?.startsWith("TC1:")){try{return JSON.parse(value.slice(4))}catch{/* Keep a legacy literal as editable text. */}}
 const content=value?value.split(/\n\n/).map(paragraph):[]
 for(const b of blocks){
 const p=paragraph(b.text||"")
 if(b.type==="heading")content.push({...p,type:"heading",attrs:{level:b.level||2}})
 else if(b.type==="list")content.push({type:b.style==="ordered"?"orderedList":"bulletList",content:b.items.map(x=>({type:"listItem",content:[paragraph(x)]}))})
 else if(b.type==="quote")content.push({type:"blockquote",content:b.author?[p,paragraph(b.author)]:[p]})
 else if(b.type==="image"){content.push({type:"image",attrs:{src:b.url,alt:b.alt,title:b.image_title}});if(b.caption)content.push(paragraph(b.caption))}
 else content.push(p)
 }
 return {type:"doc",content:content.length?content:[paragraph()]}
}
export default function Compose({path,label,blocks=[]}){
 const [color,setColor]=useState("#ffeb87")
 const [expanded,expand]=useState(false)
 const {value,onChange}=useField(path)
 const ed=useEditor({extensions:[StarterKit.configure({heading:{levels:[2,3]},link:{openOnClick:false},codeBlock:false,horizontalRule:false,code:false}),Highlight.configure({multicolor:true}),Image],
 content:initial(value,blocks),editorProps:{attributes:{"aria-label":label,role:"textbox"},handlePaste:(_,e)=>!!e.clipboardData?.files.length&&!e.clipboardData.getData("text/plain"),transformPastedHTML:html=>html.replace(/<img\b[^>]*>/gi,"")},
 onUpdate:({editor})=>onChange(editor.isEmpty?"":"TC1:"+JSON.stringify(editor.getJSON()))})
 if(!ed)return null
 const tools={"Paragraph":c=>c.setParagraph(),H2:c=>c.toggleHeading({level:2}),H3:c=>c.toggleHeading({level:3}),Bold:c=>c.toggleBold(),Italic:c=>c.toggleItalic(),Underline:c=>c.toggleUnderline(),Bullets:c=>c.toggleBulletList(),Numbered:c=>c.toggleOrderedList(),Quote:c=>c.toggleBlockquote(),Link:c=>{
 const href=prompt("Enter an https:// link, or clear to remove",ed.getAttributes("link").href||"")
 if(href===null)return
 if(!href)return c.extendMarkRange("link").unsetLink()
 if(!/^https?:\/\/[^\s]+$/i.test(href))return alert("Use a complete http or https URL.")
 return c.extendMarkRange("link").setLink({href})
 },Clear:c=>c.unsetAllMarks().clearNodes(),Undo:c=>c.undo(),Redo:c=>c.redo()}
 const order=["Bold","Italic","Underline","Numbered","Bullets","Link","Quote","Clear","Paragraph","H2","H3","Undo","Redo"]
 return <div className="span compose"><strong>{label}</strong>
   <div className="quick-blocks" role="group" aria-label="Text formatting">
     {order.slice(0,expanded?order.length:8).map(name=><button type="button" key={name} title={name} aria-label={name}
       onMouseDown={e=>e.preventDefault()} onClick={()=>tools[name](ed.chain().focus())?.run()}><FormatIcon name={name}/></button>)}
     <button type="button" title="Apply background color" aria-label="Apply background color"
       style={{boxShadow:"inset 0 -4px "+color}} onMouseDown={e=>e.preventDefault()}
       onClick={()=>ed.chain().focus().setHighlight({color}).run()}><FormatIcon name="Highlight"/></button>
     <input className="tc-live-background" type="color" title="Text background color" aria-label="Text background color"
       style={{width:32,minWidth:32,height:28,padding:1,border:"1px solid #ccd4df",borderRadius:5,cursor:"pointer"}}
       value={color} onInput={e=>{
         const next=e.currentTarget.value
         setColor(next)
         // Keep the picker focused. ProseMirror retains the range while blurred.
         ed.commands.setHighlight({color:next})
       }} onChange={e=>setColor(e.currentTarget.value)}/>
     <button type="button" title="Remove background color" aria-label="Remove background color"
       onMouseDown={e=>e.preventDefault()} onClick={()=>ed.chain().focus().unsetHighlight().run()}>&times;</button>
     <button type="button" title="More formatting" aria-label="More formatting" aria-expanded={expanded} onMouseDown={e=>e.preventDefault()} onClick={()=>expand(!expanded)}>⋯</button>
   </div>
   <EditorContent editor={ed}/><Issue path={path}/>
 </div>
}
