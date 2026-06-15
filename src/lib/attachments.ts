import { API_ORIGIN, api } from "./api";

const MAX_BYTES = 800 * 1024;

export function readFileAsDataUrl(file: File): Promise<{ name: string; data: string; mime: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, data: String(reader.result), mime: file.type || "application/octet-stream" });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function prepareUploadFile(file: File): Promise<{ name: string; data: string; mime: string }> {
  if (file.size > MAX_BYTES && !file.type.startsWith("image/")) {
    throw new Error("FILE_TOO_LARGE");
  }
  if (file.type.startsWith("image/") && file.size > 400_000) {
    const compressed = await compressImage(file);
    return compressed;
  }
  if (file.size > MAX_BYTES) {
    throw new Error("FILE_TOO_LARGE");
  }
  return readFileAsDataUrl(file);
}

function compressImage(file: File): Promise<{ name: string; data: string; mime: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxW = 800;
      const scale = img.width > maxW ? maxW / img.width : 1;
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("CANVAS"));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      const data = canvas.toDataURL("image/jpeg", 0.72);
      resolve({ name: file.name.replace(/\.\w+$/, "") + ".jpg", data, mime: "image/jpeg" });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("IMAGE_LOAD"));
    };
    img.src = url;
  });
}

export function resolveFileUrl(ref: string) {
  if (!ref) return "";
  if (ref.startsWith("http") || ref.startsWith("data:")) return ref;
  return `${API_ORIGIN}${ref.startsWith("/") ? ref : `/${ref}`}`;
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  if (!dataUrl) return;
  if (dataUrl.startsWith("/api/files/") || (dataUrl.startsWith("/") && !dataUrl.startsWith("/data"))) {
    const link = document.createElement("a");
    link.href = resolveFileUrl(dataUrl);
    link.download = filename || "download";
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }
  const link = document.createElement("a");
  link.href = dataUrl.startsWith("data:") ? dataUrl : resolveFileUrl(dataUrl);
  link.download = filename || "download";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function uploadFileToServer(file: File) {
  const att = await prepareUploadFile(file);
  try {
    const uploaded = await api.uploadFile({ name: att.name, data: att.data, mime: att.mime });
    return { ...uploaded, fullUrl: resolveFileUrl(uploaded.url) };
  } catch {
    if (att.data.length < 400_000) {
      return { url: att.data, name: att.name, mime: att.mime, fullUrl: att.data };
    }
    throw new Error("FILE_UPLOAD_UNAVAILABLE");
  }
}

export function isImageAttachment(mime?: string, data?: string) {
  if (mime?.startsWith("image/")) return true;
  return Boolean(data?.startsWith("data:image/"));
}
