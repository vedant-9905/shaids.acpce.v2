/// <reference lib="webworker" />

interface CompressRequest {
  id: string;
  file: File;
  maxDimension: number;
}

interface CompressResponse {
  id: string;
  ok: boolean;
  blob?: Blob;
  mimeType?: string;
  error?: string;
}

const MAX_SOURCE_PIXELS = 100_000_000;

self.onmessage = async (event: MessageEvent<CompressRequest>) => {
  const { id, file, maxDimension } = event.data;

  try {
    if (typeof createImageBitmap !== "function" || typeof OffscreenCanvas === "undefined") {
      throw new Error("OffscreenCanvas not supported");
    }

    const bitmap = await createImageBitmap(file);
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > MAX_SOURCE_PIXELS) {
      bitmap.close();
      throw new Error("Image dimensions exceed safe decoding limits.");
    }
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      throw new Error("2D context unavailable");
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    let outputBlob: Blob;
    let outputMime = "image/webp";

    try {
      outputBlob = await canvas.convertToBlob({ type: "image/webp", quality: 0.82 });
      if (outputBlob.type !== "image/webp") {
        outputBlob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.84 });
        outputMime = "image/jpeg";
      }
    } catch {
      outputBlob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.84 });
      outputMime = "image/jpeg";
    }

    const response: CompressResponse = {
      id,
      ok: true,
      blob: outputBlob,
      mimeType: outputMime,
    };
    self.postMessage(response);
  } catch (err) {
    const response: CompressResponse = {
      id,
      ok: false,
      error: err instanceof Error ? err.message : "Worker compression failed",
    };
    self.postMessage(response);
  }
};
