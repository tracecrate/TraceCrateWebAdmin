// Compare visible pixels, not just HTTP success. Never insert uploaded markup into the DOM.
async function silhouette(url){
  const image=new Image();
  image.src=url;
  await image.decode();
  const c=document.createElement("canvas");
  c.width=c.height=128;
  const ctx=c.getContext("2d");
  const scale=128/Math.max(image.naturalWidth,image.naturalHeight,1);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  ctx.drawImage(image,(128-w)/2,(128-h)/2,w,h);
  return ctx.getImageData(0,0,128,128).data.filter((_,i)=>i%4===3);
}
function matches(a,b){
  let change=0,total=0;
  for(let i=0;i<a.length;i++){change+=Math.abs(a[i]-b[i]);total+=a[i]}
  return change<total*0.12;
}
// For masks, symbols and complex CSS, preserve the browser-rendered alpha channel
// as self-contained monochrome SVG paths, with no scripts or linked content.
function outlines(alpha){
  const paths=Array(8).fill("");
  for(let y=0;y<128;y++){
    for(let x=0;x<128;){
      const start=x;
      const tone=Math.round(alpha[y*128+x]*7/255);
      while(x<128 && Math.round(alpha[y*128+x]*7/255)===tone)x++;
      if(tone) paths[tone]+='M'+start+' '+y+'h'+(x-start)+'v1H'+start+'Z';
    }
  }
  const body=paths.map((d,i)=>d?'<path fill-opacity="'+(i/7).toFixed(3)+'" d="'+d+'"/>':'').join("");
  return new File(['<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">'+body+'</svg>'],'icon.svg',{type:"image/svg+xml"});
}
export async function saveIcon(file,local,send){
  const original=await silhouette(local);
  if(!original.some(v=>v>16))throw Error("This SVG is empty. Export visible paths.");
  if(original.every(v=>v>245))throw Error("Use a transparent SVG background so the icon can be tinted.");
  const complex=/<(?:use|mask|clipPath|image|pattern|symbol|text|filter|style)\b|url\s*\(/i.test(await file.text());
  async function check(input){
    const result=await send(input,"services/icons");
    if(!result.icon_preview)throw Error("Update the Laravel icon uploader first.");
    const pixels=await silhouette("data:image/svg+xml;base64,"+result.icon_preview);
    if(!matches(original,pixels))return null;
    const stored=new Image();
    stored.src=result.url;
    try{await stored.decode()}catch{throw Error("The saved SVG URL is unavailable. Check public storage.")}
    return result;
  }
  const result=(!complex && await check(file)) || await check(outlines(original));
  if(!result)throw Error("The saved icon differs from the preview. Export paths on a transparent background.");
  return result;
}
