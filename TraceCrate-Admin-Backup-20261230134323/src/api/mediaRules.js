// One upload policy for every admin image picker and the upload client.
// Actual content/codec validation is performed on the Laravel server.
export const rasterAccept = ".jpg,.jpeg,.png,.webp,.gif,.bmp,.avif";
export const imageAccept = folder => folder === "services/icons" ? ".svg" : rasterAccept;
export const imageLimit = folder => folder === "services/icons" ? 100 * 1024 : 1024 * 1024;
export function imageError(file, folder) {
    if (!file) return "Choose an image.";
    const icon = folder === "services/icons";
    if (!imageAccept(folder).split(",").includes("." + file.name.split(".").pop().toLowerCase())) {
        return icon ? "Choose a standalone SVG icon." : "Choose JPG, PNG, WebP, GIF, BMP or AVIF.";
    }
    if (!file.size || file.size > imageLimit(folder)) {
        return icon ? "SVG must be 100 KB or smaller." : "Image must be 1 MB or smaller.";
    }
    return "";
}
