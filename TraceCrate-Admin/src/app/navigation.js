import { types } from "./sectionTypes";
import { resources } from "../config/resources";

// Resource modules share a screen. Enquiries has its own workflow.
export const modules = [
  {name:"dashboard",title:"Dashboard"},
  { name: "services", title: "Service Master", group: "Services" },
  { name: "service-sections", title: "Service Section", group: "Services" },

  ...resources.filter(item => item.name !== "services"),
  { name: "enquiries", title: "Enquiries" },
  {name:"story", title:"Our Story"},
];
