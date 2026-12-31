import UploadArea from "./UploadArea";
import { imageError } from "../../api/mediaRules";
import { useState } from "react";

export default function MediaField({ label, folder, value, onChange, stage }) {

    const [error, showError] = useState("");

    const icon = folder === "services/icons";

    function upload(file) {
        if (!file) return;
        showError("");
        const invalid = imageError(file, folder);
        if (invalid) return showError(invalid);
        onChange(stage(file, folder));
    }
    return (
        <div className="span tc-media">
            <UploadArea label={label} folder={folder} onFile={upload} selected={value?.startsWith("blob:")}>
                {value && <span className={icon?"service-icon":"tc-preview"}>
                    <img src={value} alt={label} onError={()=>showError("Cannot load image. Check the public storage URL.")}/>
                </span>}
            </UploadArea>
            {value && <button type="button" className="tc-remove" onClick={()=>{showError("");onChange(null)}}>Remove</button>}
            {error && <p role="alert" className="issue">{error}</p>}
        </div>
    );
}
