export function validate(data,type){
 const errors={}
 if(type==="teams"){
 if(!data.name?.trim())errors.name="Enter the member’s name."
 if(!data.designation?.trim())errors.designation="Enter the designation."
 }
 function walk(obj,prefix=""){
  for(const [key,v] of Object.entries(obj)){
   if(v&&typeof v==="object")walk(v,prefix+key+".")
   if(typeof v==="string"&&v.startsWith("TC1:")&&(key==="body"||key==="description")){
    try{
     const headings=JSON.parse(v.slice(4)).content?.filter(n=>n.type==="heading")||[]
     if(headings[0]?.attrs?.level===3)errors[prefix+key]="Use H2 before the first H3."
    }catch{errors[prefix+key]="Check the text formatting."}
   }
   if(!v||(key==="image_url"&&obj.cover_image_url===v))continue
   const stem={cover_image_url:"cover_image",image_url:"image",banner_image_url:"banner",icon_svg_url:"icon"}[key]
   if(stem)for(const part of ["alt","title"])if(!obj[stem+"_"+part]?.trim())errors[prefix+stem+"_"+part]=part==="alt"?"Describe the image for screen readers.":"Enter an image title."
  }
 }
 walk(data)
 if(["services","blogs"].includes(type)&&!data.title?.trim())errors.title="Enter a title."
 if(type==="blogs"){
 const h=data.seo.highlight?.trim()
 if(h&&!data.title?.includes(h))errors["seo.highlight"]="Copy the words exactly as they appear in the title."
 if(!data.excerpt?.trim())errors.excerpt="Enter a short description."
 if(data.seo.link&&!/^https?:\/\/\S+$/i.test(data.seo.link))errors["seo.link"]="Enter a full http or https URL."
 }
 if(type==="services"&&!data.summary?.trim())errors.summary="Enter a short description."
 if(Object.keys(errors).length)throw Object.assign(new Error("Check the marked fields."),{fields:errors})
}
