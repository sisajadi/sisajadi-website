const MAX_SIDE_PX = 640;
export const MAX_FILE_MB = 5;

// Menggambar foto ke canvas maksimal 640 px agar hemat penyimpanan.
export function toJpeg(source, width, height) {
  const scale = Math.min(1, MAX_SIDE_PX / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas
    .getContext("2d")
    .drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.75);
}

// File gambar -> data URL JPEG kecil. Melempar Error dengan pesan siap tampil.
export function fileToJpeg(file) {
  return new Promise((resolve, reject) => {
    if (
      !file.type.startsWith("image/") ||
      file.size > MAX_FILE_MB * 1024 * 1024
    ) {
      reject(new Error(`Pilih file gambar maksimal ${MAX_FILE_MB} MB.`));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(toJpeg(img, img.width, img.height));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      reject(new Error("Gambar tidak bisa dibaca. Coba file JPG atau PNG."));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}
