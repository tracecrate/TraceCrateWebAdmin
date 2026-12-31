import BulletInput from "./BulletInput"
import {Field,Media} from "./Controls"
export default function ServiceFields(){
 return <>
 <Field path="title" label="Title" required maxLength={200}/>
 <Field path="media.short_title" label="Short title" maxLength={100}/>
 <Field path="summary" label="Short description" type="textarea" required maxLength={1000}/>
 <Media path="media.icon_svg_url" label="SVG icon" folder="services/icons"/>
 <BulletInput path="sub_services" master/>
 <Media path="media.banner_image_url" label="Service image" folder="services/banners"/>
 {["Conversion","Lead generation"].map((label,i)=><div key={i} className="fields span">
 <Field path={'highlight_stats.'+i+'.metric'} label={label+(i?' headline':' value (e.g. +45%)')}/>
 <Field path={'highlight_stats.'+i+'.label'} label={label+' caption'}/>
 </div>)}
 </>
}
