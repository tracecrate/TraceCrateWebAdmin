import { types } from "./sectionTypes";
import { resources } from "../config/resources";

// Resource modules share a screen. Enquiries has its own workflow.
export const modules = [
  {name:"site-content",title:"Website Content & SEO",group:"Website"},
  { name: "services", title: "Service Master", group: "Services" },
  { name: "service-sections", title: "Service Section", group: "Services" },
  ...Object.entries(types).map(([key,title])=>({name:"service-sections/"+key,title,group:"Sections"})),
  ...resources.filter(item => item.name !== "services"),
  { name: "enquiries", title: "Enquiries" },
];
