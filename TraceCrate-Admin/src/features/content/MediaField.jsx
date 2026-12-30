import { imageAccept, imageError } from "../../api/mediaRules";
import { useRef, useState } from "react";

export default function MediaField({ label, folder, value, onChange, stage }) {
    const input = useRef(null);
    const [error, showError] = useState("");

    const icon = folder === "services/icons";
    const accept = imageAccept(folder);
    function upload(file) {
        if (!file) return;
        showError("");
        const invalid = imageError(file, folder);
        if (invalid) return showError(invalid);
        onChange(stage(file, folder));
    }
    return (
        <div
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
                e.preventDefault();
                upload(e.dataTransfer.files[0]);
            }}
        >
            <input
                hidden
                ref={input}
                type="file"
                accept={accept}
                aria-label={label}
                onChange={(e) => {
                    upload(e.target.files[0]);
                    e.target.value = "";
                }}
            />
            {value && icon ? (
                <span className="service-icon">
                    <img
                        src={value}
                        alt={label}
                        onError={() =>
                            showError(
                                "Cannot load SVG. Check the public storage URL.",
                            )
                        }
                    />
                </span>
            ) : (
                value && (
                    <img
                        className={icon ? "badge-icon" : "preview"}
                        alt={label}
                        src={value}
                    />
                )
            )}
            <div>
                <strong>{label}</strong><small>Alt text and title required with an image</small>
                <small>
                    {value?.startsWith("blob:")
                        ? "Ready to upload on Save all"
                        : icon
                          ? "Drop SVG · 100 KB"
                          : "Drop JPG, PNG, WebP, GIF, BMP or AVIF · 1 MB"}
                </small>
                <button
                    type="button"

                    onClick={() => input.current.click()}
                >
                    {value ? "Replace" : "Choose file"}
                </button>
                {value && <button type="button" onClick={()=>{showError("");onChange(null)}}>Remove</button>}
                {error && <p role="alert">{error}</p>}
            </div>
        </div>
    );
}
