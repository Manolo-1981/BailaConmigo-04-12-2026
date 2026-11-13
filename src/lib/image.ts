const MAX_EDGE = 1024;
const JPEG_QUALITY = 0.84;
const MAX_INPUT_BYTES = 12 * 1024 * 1024;
const IMAGE_NAME =
  /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i;

export async function compressImage(file: File): Promise<string> {
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("La foto pesa demasiado. Usa una de menos de 12 MB.");
  }
  if (!looksLikeImage(file)) {
    throw new Error("Elige una imagen (JPG, PNG o WEBP).");
  }

  try {
    const bitmap = await createImageBitmap(file);
    return rasterize(bitmap);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("La foto")) throw err;
    const url = await readAsDataUrl(file);
    if (url.startsWith("data:image/")) return maybeDownscale(url);
    const fromBlob = await rasterizeViaImg(file);
    if (fromBlob) return fromBlob;
    throw new Error("No se pudo leer la foto. Prueba JPG o PNG.");
  }
}

function looksLikeImage(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  if (file.type === "" || file.type === "application/octet-stream") {
    return IMAGE_NAME.test(file.name) || !file.name.includes(".");
  }
  return false;
}

function rasterize(bitmap: ImageBitmap): string {
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo preparar la foto.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

async function maybeDownscale(dataUrl: string): Promise<string> {
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const bitmap = await createImageBitmap(blob);
    return rasterize(bitmap);
  } catch {
    return dataUrl;
  }
}

function rasterizeViaImg(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      URL.revokeObjectURL(url);
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la foto."));
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  });
}
