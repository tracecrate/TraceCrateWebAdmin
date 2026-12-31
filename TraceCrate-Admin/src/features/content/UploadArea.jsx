import {useRef,useState} from "react";
import {imageAccept} from "../../api/mediaRules";

export default function UploadArea({label,folder,onFile,children,selected}) {
  const input=useRef(null);
  const [over,setOver]=useState(false);
  return <div className="tc-upload">
    <strong>{label}</strong>
    <small>{folder==="services/icons"?"SVG up to 100 KB":"JPG, PNG, WebP, GIF, BMP or AVIF up to 1 MB"}</small>
    <input hidden ref={input} type="file" aria-label={label} accept={imageAccept(folder)}
      onChange={e=>{onFile(e.target.files[0]);e.target.value=""}}/>
    <button type="button" className="tc-zone" data-over={over} aria-label={label+" — browse"}
      onClick={()=>input.current.click()}
      onDragOver={e=>{e.preventDefault();setOver(true)}}
      onDragLeave={()=>setOver(false)}
      onDrop={e=>{e.preventDefault();setOver(false);if(!input.current.matches(":disabled"))onFile(e.dataTransfer.files[0])}}>
      {children || <span className="tc-cloud"><svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 17a4.5 4.5 0 0 1-.3-9A6.5 6.5 0 0 1 18 9a4 4 0 0 1 0 8M12 21V11m-4 4 4-4 4 4"/>
      </svg></span>}
      <span>{children?"Drop a replacement or browse":"Drop files here or browse"}</span>
      <small>{selected?"Ready to upload on save":"One file per upload"}</small>
    </button>
  </div>
}
