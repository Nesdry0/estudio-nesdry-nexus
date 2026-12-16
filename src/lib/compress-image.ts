export async function compressPaymentProof(file: File): Promise<File> {
  if (
    typeof window === "undefined" ||
    file.type === "application/pdf" ||
    !file.type.startsWith("image/") ||
    file.size <= 180 * 1024
  ) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const encode = (mime: string, quality: number) =>
      new Promise<Blob | null>((resolve) =>
        canvas.toBlob((blob) => resolve(blob), mime, quality)
      );

    let blob = await encode("image/webp", 0.78);
    let ext = "webp";
    let mime = "image/webp";

    if (!blob || blob.size === 0) {
      blob = await encode("image/jpeg", 0.8);
      ext = "jpg";
      mime = "image/jpeg";
    }

    if (!blob || blob.size >= file.size) {
      return file;
    }

    return new File([blob], `comprobante.${ext}`, {
      type: mime,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

export async function compressImageToDataUrl(
  file: File,
  maxDim = 960
): Promise<string> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) {
    throw new Error("Selecciona un archivo de imagen válido (JPG, PNG o WebP).");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("No se pudo procesar la imagen en el navegador.");
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const webp = canvas.toDataURL("image/webp", 0.8);
  if (webp.startsWith("data:image/webp")) {
    return webp;
  }
  return canvas.toDataURL("image/jpeg", 0.82);
}
