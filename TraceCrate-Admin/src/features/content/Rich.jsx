import FormatIcon from "./FormatIcon";
import {useRef,useId} from "react";
export default function Rich({label,value,onChange,maxLength}){
  const input=useRef(null),id=useId();
  function mark(left,right=left){
    const node=input.current,a=node.selectionStart,b=node.selectionEnd;
    const text=value.slice(a,b)||"text";
    if(left==="["){
      const url=window.prompt("Full https:// link");
      if(!url || !/^https?:\/\/[^\s)]+$/i.test(url))return;
      right="]("+url+")";
    }
    const next=value.slice(0,a)+left+text+right+value.slice(b);
    if(next.length>maxLength)return;
    onChange({target:{value:next}});
    requestAnimationFrame(()=>{node.focus();node.setSelectionRange(a+left.length,a+left.length+text.length)});
  }
  return <div className="span write"><label htmlFor={id}>{label}</label>
    <div className="quick-blocks" role="group" aria-label="Text formatting">
      {[["Bold","**"],["Italic","_"],["Underline","++"],["Link","["]].map(([name,m])=>
        <button type="button" key={m} title={name} aria-label={name} onMouseDown={e=>e.preventDefault()} onClick={()=>mark(m)}><FormatIcon name={name}/></button>)}
      <small>{value.length.toLocaleString()} / {maxLength.toLocaleString()}</small>
    </div>
    <textarea id={id} ref={input} rows={6} value={value} maxLength={maxLength} onChange={onChange} onKeyDown={e=>{
      const m=({b:"**",i:"_",u:"++"})[e.key.toLowerCase()];
      if((e.ctrlKey||e.metaKey)&&m){e.preventDefault();mark(m)}
    }}/>
    {value && <details className="mt-2"><summary>Preview formatting</summary>
      <p className="whitespace-pre-wrap break-words p-3">{value.split(/(\*\*[^*\n]+\*\*|_[^_\n]+_|\+\+[^+\n]+\+\+|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g).map((part,i)=>{
        if(i%2===0)return part;
        if(part.startsWith('**'))return <strong key={i}>{part.slice(2,-2)}</strong>;
        if(part.startsWith('_'))return <em key={i}>{part.slice(1,-1)}</em>;
        if(part.startsWith('++'))return <u key={i}>{part.slice(2,-2)}</u>;
        return <u className="text-teal-700" key={i}>{part.slice(1,part.indexOf(']('))}</u>;
      })}</p></details>}
  </div>
}
