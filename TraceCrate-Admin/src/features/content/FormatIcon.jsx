const paths={
  Bullets:"M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5",
  Numbered:"M10 6h11M10 12h11M10 18h11M3 4l1-1v5m-1 6c0-3 4-3 3 0l-3 4h3",
  Link:"M9 15l6-6M10 7l3-3a5 5 0 0 1 7 7l-3 3M14 17l-3 3a5 5 0 0 1-7-7l3-3",
  Highlight:"M4 16l12-12 4 4L8 20zM3 21h17"
};
export default function FormatIcon({name}){
  if(paths[name])return <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
  return {Bold:<b>B</b>,Italic:<i>I</i>,Underline:<u>U</u>,Quote:"❞",Clear:<i>T<sub>x</sub></i>,Paragraph:"¶",Undo:"↶",Redo:"↷"}[name]||name
}
