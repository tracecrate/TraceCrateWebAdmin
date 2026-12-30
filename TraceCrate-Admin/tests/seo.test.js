import test from "node:test";
import assert from "node:assert/strict";
import {metadataErrors, headingError, serviceOutline} from "../src/models/seo.js";
test("limits and optional metadata",()=>{
  assert.equal(metadataErrors("","").length,0);
  assert.equal(metadataErrors("","",true).length,2);
  assert.equal(metadataErrors("x".repeat(121),"x".repeat(321)).length,2);
  assert.equal(metadataErrors("x".repeat(120),"x".repeat(320)).length,0);
});
test("heading rules skip empty drafts",()=>{
  assert.ok(headingError([{type:"heading",level:3,text:"Detail"}]));
  assert.equal(headingError([{type:"heading",level:2,text:"Main"},{type:"heading",level:3,text:"Detail"}]),"");
  assert.ok(headingError([{type:"heading",level:2,text:" "},{type:"heading",level:3,text:"Detail"}]));
});
test("service outline has one H1 and no skipped levels",()=>{
  const rows=serviceOutline([{type:"points",items:[{title:"Audit"}]},{type:"hero",title:"Later"},{type:"process",title:"Process",items:[{title:"First"}]}],"SEO");
  assert.deepEqual(rows.map(r=>r.level),[1,2,2,2,3]);
  assert.deepEqual(serviceOutline([{type:"hero",title:"Hero"},{type:"hero",title:"Second"}],"SEO").map(r=>r.level),[1,2]);
});
