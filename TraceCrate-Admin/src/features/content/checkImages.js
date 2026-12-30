const pairs = {
  image_url:["image_alt","image_title"],icon_svg_url:["icon_alt","icon_title"],
  banner_image_url:["banner_alt","banner_title"],cover_image_url:["cover_image_alt","cover_image_title"],
  thumbnail_url:["thumbnail_alt","thumbnail_title"],og_image_url:["og_image_alt","og_image_title"]
};
export function checkImages(record,focus=()=>{},prefix=""){
  if(!record || typeof record!=="object")return;
  for(const [key,value] of Object.entries(record)){
    if(typeof value==="object"){checkImages(value,focus,prefix+key+".");continue}
    if(!value || (key==="image_url" && record.cover_image_url===value))continue;
    const names=key==="url"?["alt",record.type==="image"?"image_title":"title"]:pairs[key];
    if(names?.some(n=>!record[n]?.trim())){
      focus(prefix+key);
      const place=(prefix+key).replace(/\.(\d+)\./g,(_,i)=>" "+(Number(i)+1)+" · ").replace(/[_.]/g," ");
      const name=place.replace(/^elements (\d+) · url$/,"article image in block $1").replace(/ url$/,"");
      throw new Error("Enter alt text and a title for the "+name+".");
    }
  }
}
