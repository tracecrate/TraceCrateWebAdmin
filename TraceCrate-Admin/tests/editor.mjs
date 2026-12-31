import {draftFor,payload} from "../src/models/content.js";
import {checkImages} from "../src/features/content/checkImages.js";
import assert from "node:assert/strict";
const blog=draftFor("blogs",{title:"Example",body:"Original"});
blog.elements.push({type:"heading",level:2,text:"Start"},{type:"paragraph",text:"Paragraph"},{type:"image",url:"https://example.org/image.webp"});
assert.throws(()=>checkImages(payload("blogs",blog)));
Object.assign(blog.elements[2],{alt:"Example",image_title:"Example title"});
const result=payload("blogs",blog);
checkImages(result);
assert.equal(result.body,"Original");
assert.equal(draftFor("blogs",result).elements.length,3);
assert.equal(draftFor("blogs",{body:"Original"}).body,"Original");
assert.equal(draftFor("blogs",{body:"Original",elements:[{type:"paragraph",text:"Original"}]}).body,"");
assert.throws(()=>checkImages({media:{icon_svg_url:"test",icon_alt:"alt"}}));
assert.throws(()=>checkImages({seo:{og_image_url:"test"}}));
assert.throws(()=>checkImages([{items:[{image_url:"test"}]}]));
console.log("Editor validation and article preservation PASS");
import {validate} from "../src/features/content/validate.js"
const article=draftFor("blogs",{title:"New story",excerpt:"News",cover_image_url:"https://example.org/photo.webp",seo:{highlight:"New"}})
assert.throws(()=>validate(payload("blogs",article),"blogs"))
article.cover_image_alt="Photo"
article.cover_image_title="Title"
const outgoing=payload("blogs",article)
validate(outgoing,"blogs")
assert.equal(outgoing.thumbnail_url,outgoing.hero_image.url)
assert.equal(outgoing.seo.og_image_url,outgoing.cover_image_url)
assert.throws(()=>validate({...outgoing,seo:{highlight:"Missing"}},"blogs"))
console.log("Single image and title highlight PASS")
