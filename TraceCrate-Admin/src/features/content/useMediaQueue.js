import {saveIcon} from "./iconSave";
import { useEffect, useRef } from "react";
import { uploadImage } from "../../api/media";

// Use object URLs as stable references even when blocks move or are deleted.
export function useMediaQueue() {
    const files = useRef(new Map());
    useEffect(() => {
        const queue = files.current;
        return () => {
            for (const url of queue.keys()) URL.revokeObjectURL(url);
            queue.clear();
        };
    }, []);
    function stage(file, folder) {
        const key = URL.createObjectURL(file);
        files.current.set(key, { file, folder });
        return key;
    }
    async function resolveMedia(data) {
        const used = new Set();
        JSON.stringify(data, (_, v) => {
            if (files.current.has(v)) used.add(v);
            return v;
        });
        for (const key of used) {
            const item = files.current.get(key);
            if (item.url) continue;
            try {
                const result = item.folder==="services/icons" ? await saveIcon(item.file,key,uploadImage) : await uploadImage(item.file,item.folder);
                const url = result?.url || result?.data?.url;
                if (!url) throw new Error("Missing image URL");
                item.url = url;
            } catch (error) {
                const paths=[]
                function locate(obj,prefix=""){
                    for(const [name,value] of Object.entries(obj)){
                        if(value===key)paths.push(prefix+name)
                        else if(value&&typeof value==="object")locate(value,prefix+name+".")
                    }
                }
                locate(data)
                const failure=new Error(
                    item.file.name +
                        " — " +
                        (error.fields?.file?.[0] || error.message),
                );
                failure.fields=Object.fromEntries(paths.map(path=>[(Array.isArray(data)?"detail.sections.":"")+path,failure.message]))
                throw failure
            }
        }
        return JSON.parse(
            JSON.stringify(data, (_, v) => files.current.get(v)?.url || v),
        );
    }
    return { stage, resolveMedia };
}
