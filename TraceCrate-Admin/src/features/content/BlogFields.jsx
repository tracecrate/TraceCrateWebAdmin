import {useContext} from "react"
import {Field,Media,EditorContext} from "./Controls"
import Compose from "./Compose"
export default function BlogFields(){
 const {draft}=useContext(EditorContext)
 return <>
 <Field path="title" label="Title" required maxLength={200}/>
 <Field path="seo.highlight" label="Highlighted words from title" maxLength={200}/>
 <Field path="published_at" label="Publish date and time" type="datetime-local"/>
 <Field path="seo.link" label="Related link (https://…)" type="url"/>
 <Field path="excerpt" label="Short description" type="textarea" required maxLength={10000}/>
 <div className="span blog-pair">
 <section className="blog-upload fields">
 <Media path="cover_image_url" folder="blogs/covers" label="Article image"/>
 </section>
 <section className="blog-writing">
 <Compose path="body" label="Long description" blocks={draft.elements}/>
 </section>
 </div>
 </>
}
