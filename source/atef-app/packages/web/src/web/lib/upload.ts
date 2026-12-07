import { client } from "./api";

/** Uploads straight to storage with progress. Returns a private media key or a public image URL. */
export async function uploadFile(
  file: File,
  folder: "videos" | "pdfs" | "images" | "previews",
  onProgress?: (p: number) => void,
): Promise<string> {
  const contentType = file.type || "application/octet-stream";
  const { url, value } = await client.admin.upload({ filename: file.name, contentType, folder });
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    if (folder === "images" || folder === "previews") xhr.setRequestHeader("x-amz-acl", "public-read");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error("فشل رفع الملف")));
    xhr.onerror = () => reject(new Error("فشل رفع الملف"));
    xhr.send(file);
  });
  return value;
}
