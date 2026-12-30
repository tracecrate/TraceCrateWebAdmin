import { useRef } from "react";
import { useField, Field, Media } from "./Controls";

// Master bullets carry existing image and description metadata. Checklists are strings.
export default function BulletInput({ path, master = false }) {
  const { value: rows = [], onChange } = useField(path);
  const inputs = useRef([]);
  const text = row => master ? row?.title : row;
  const entry = (title, old) => master ? { ...old, title } : title;
  const focus = index => requestAnimationFrame(() => inputs.current[index]?.focus());
  function move(index, delta) {
    const copy = [...rows];
    copy.splice(index + delta, 0, ...copy.splice(index, 1));
    onChange(copy);
    focus(index + delta);
  }
  function remove(index) {
    onChange(rows.filter((_, i) => i !== index));
    focus(index);
  }
  function edit(index, title) {
    const copy = [...rows];
    copy[index] = entry(title, rows[index]);
    onChange(copy);
  }
  return <div className="span quick-list">
    <strong>Bullet points</strong>
    <small>Press Enter for the next point or paste several lines.</small>
    {[...rows, null].map((row, i) => (
      <div key={i}>
        <span>{i + 1}</span>
        <input ref={el => { inputs.current[i] = el; }}
          aria-label={"Bullet " + (i + 1)} placeholder="Type a point…"
          value={text(row) || ""} onChange={e => edit(i, e.target.value)}
          onKeyDown={e => {
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            if (e.currentTarget.value.trim()) focus(i + 1);
          }}
          onPaste={e => {
            const lines = e.clipboardData.getData("text").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
            if (lines.length < 2) return;
            e.preventDefault();
            const copy = [...rows];
            copy.splice(i, 1, ...lines.map((line,n)=>entry(line, n===0 ? row : undefined)));
            onChange(copy);
            focus(i + lines.length);
          }}/>
        {i < rows.length && <>
          <button type="button" aria-label="Move up" disabled={!i} onClick={()=>move(i,-1)}>↑</button>
          <button type="button" aria-label="Move down" disabled={i===rows.length-1} onClick={()=>move(i,1)}>↓</button>
          <button type="button" aria-label={"Remove bullet "+(i+1)} onClick={()=>remove(i)}>×</button>
        </>}
      </div>
    ))}
    {master&&rows.map((row,i)=><details key={i} className="repeat"><summary>Checklist, image & description · {row.title||"Point "+(i+1)}</summary><div className="fields"><Field path={path+"."+i+".description"} label="Description" type="textarea"/><BulletInput path={path+"."+i+".checklist"}/><Media path={path+"."+i+".image_url"} label="Point image" folder="services/sub-services"/></div></details>)}
  </div>;
}
