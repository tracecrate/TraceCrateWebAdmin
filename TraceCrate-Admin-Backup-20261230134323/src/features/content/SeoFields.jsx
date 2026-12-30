import {useContext} from "react";
import {EditorContext, Field} from "./Controls";
import {SEO_LIMITS} from "../../models/seo";

export default function SeoFields({descriptionFallback=""}) {
  const {draft}=useContext(EditorContext);
  const seo=draft.seo || {};
  const title=seo.meta_title?.trim() || draft.title || "Page title";
  const description=seo.meta_description?.trim() || descriptionFallback || "";
  return <>
    <Field path="seo.meta_title" label="Meta title" maxLength={SEO_LIMITS.title} count />
    <Field path="seo.og_image_url" label="Social sharing image URL (optional)" type="url" />
    <Field path="seo.meta_description" label="Meta description" type="textarea" maxLength={SEO_LIMITS.description} count />
    <small className="span">Leave blank to use the page name and description. Aim for clear, unique text that matches the page heading; character counts are editorial limits, not ranking targets.</small>
    <div className="span scms-search" aria-label="Search preview">
      <small>{(import.meta.env.VITE_WEBSITE_URL || "https://tracecrate.com").replace(/\/$/,"")}/{draft.category ? "blog" : "services"}/{draft.slug || "page"}</small>
      <b>{title.replaceAll("**","")}</b><span>{description}</span>
    </div>
  </>;
}
