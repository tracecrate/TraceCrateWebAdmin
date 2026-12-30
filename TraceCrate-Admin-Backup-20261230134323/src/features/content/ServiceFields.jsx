import SeoFields from "./SeoFields";
import BulletInput from "./BulletInput";
import { useContext } from "react";
import { EditorContext, Field, Media } from "./Controls";

export default function ServiceFields() {
    const { draft } = useContext(EditorContext);
    return (
        <>
            <small className="span">
                Service ID · {draft.uuid || "UUID assigned on save"}
            </small>
            <Field path="title" label="Service name" required />
            <Field path="media.short_title" label="Short title for timeline" />
            <Field path="slug" label="Slug (automatic)" />
            <Field path="sort_order" label="Sort order" type="number" />
            <Field
                path="summary"
                label="Short description"
                type="textarea"
                required
            />
            <Field
                path="description"
                label="Full description"
                type="textarea"
            />
            <Field path="is_active" type="checkbox" label="Active" />
            <Field
                path="is_featured"
                type="checkbox"
                label="Show first on Services page"
            />
            <Media
                label="SVG icon"
                path="media.icon_svg_url"
                folder="services/icons"
            />
            <Media
                label="Service image"
                path="media.banner_image_url"
                folder="services/banners"
            />
            <BulletInput path="sub_services" master />
            <h3 className="span">Service page SEO</h3>
            <SeoFields descriptionFallback={draft.summary}/>
            <h3 className="span">Services overview · result cards</h3>
            <small className="span">
                Leave both fields blank to hide a card. These cards appear below
                the service image.
            </small>
            {["Conversion rate", "Lead generation"].map((name, index) => (
                <section className="span repeat" key={name}>
                    <h3>{name}</h3>
                    <div className="fields">
                        <Field
                            path={`highlight_stats.${index}.metric`}
                            label={
                                index
                                    ? "Headline (e.g. Lead Generation)"
                                    : "Value (e.g. +45%)"
                            }
                        />
                        <Field
                            path={`highlight_stats.${index}.label`}
                            label="Caption"
                        />
                    </div>
                </section>
            ))}
        </>
    );
}
