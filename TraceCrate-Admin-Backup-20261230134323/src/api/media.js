import { imageError } from "./mediaRules";
import { request } from "./client";

export async function uploadImage(file, folder) {
  const error = imageError(file, folder);
  if (error) throw new Error(error);
  const formData = new FormData();

  formData.append("file", file);
  formData.append("folder", folder);

  const response = await request("/media/upload", {
    method: "POST",
    body: formData,
  });

  const result = response?.data ?? response;

  if (!result?.url) {
    console.error("Invalid upload response:", response);

    throw new Error(
      "Upload API did not return an image URL."
    );
  }

  return result;
}