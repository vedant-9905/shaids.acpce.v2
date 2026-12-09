import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-ref.supabase.co'
);

export const supabase = isSupabaseConfigured
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

/**
 * Checks if a string is a valid UUID v4
 */
export function isValidUUID(id: string): boolean {
    if (!id) return false;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
}

/**
 * Generates a standard UUID v4
 */
export function generateUUID(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0,
            v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

export const MAX_DIRECT_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_WORKER_UPLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_BROCHURE_BYTES = 15 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 1600;
const BYPASS_COMPRESSION_BYTES = 80 * 1024;

export const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
};

/**
 * Validates raster image MIME type (explicitly banning SVG script payloads) and size cap.
 */
export function validateUploadImageFile(
    file: File,
    maxBytes = MAX_WORKER_UPLOAD_BYTES
): { valid: true; ext: string } | { valid: false; error: string } {
    if (!file || !(file instanceof File)) {
        return { valid: false, error: 'No image file provided.' };
    }
    if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
        return {
            valid: false,
            error: 'SVG files are blocked for security. Upload PNG, JPG, WebP, or GIF.',
        };
    }
    const ext = ALLOWED_IMAGE_MIME_TO_EXT[file.type];
    if (!ext) {
        return {
            valid: false,
            error: `Unsupported image format (${file.type || 'unknown'}). Use JPG, PNG, WebP, or GIF.`,
        };
    }
    if (file.size > maxBytes) {
        const maxMb = Math.round(maxBytes / (1024 * 1024));
        return { valid: false, error: `Image exceeds ${maxMb} MB maximum upload limit.` };
    }
    return { valid: true, ext };
}

function compressImageViaWorker(file: File): Promise<File> {
    return new Promise((resolve, reject) => {
        if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
            reject(new Error('Web Worker compression unavailable'));
            return;
        }

        let settled = false;
        const worker = new Worker(new URL('./image-compression.worker.ts', import.meta.url));
        const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        const cleanup = () => {
            worker.terminate();
        };

        worker.onmessage = (
            event: MessageEvent<{ id: string; ok: boolean; blob?: Blob; mimeType?: string; error?: string }>
        ) => {
            if (settled || event.data?.id !== requestId) return;
            settled = true;
            cleanup();

            if (!event.data.ok || !event.data.blob) {
                reject(new Error(event.data.error || 'Worker compression failed'));
                return;
            }

            const outBlob = event.data.blob;
            if (outBlob.size >= file.size) {
                resolve(file);
                return;
            }

            const outMime = event.data.mimeType || outBlob.type || 'image/webp';
            const outExt = ALLOWED_IMAGE_MIME_TO_EXT[outMime] || 'webp';
            const baseName = file.name.replace(/\.[^/.]+$/, '') || 'upload';
            resolve(new File([outBlob], `${baseName}.${outExt}`, { type: outMime }));
        };

        worker.onerror = () => {
            if (settled) return;
            settled = true;
            cleanup();
            reject(new Error('Image worker crashed'));
        };

        worker.postMessage({
            id: requestId,
            file,
            maxDimension: MAX_IMAGE_DIMENSION,
        });
    });
}

async function compressImageOnMainThread(file: File): Promise<File> {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
        return file;
    }

    const objectUrl = URL.createObjectURL(file);
    try {
        const img = new window.Image();
        await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject(new Error('Could not decode image for compression.'));
            img.src = objectUrl;
        });

        const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return file;

        ctx.drawImage(img, 0, 0, width, height);

        const toBlobWithMime = (mime: string, quality: number) =>
            new Promise<Blob | null>((resolve) => {
                canvas.toBlob((blob) => resolve(blob), mime, quality);
            });

        let outBlob = await toBlobWithMime('image/webp', 0.82);
        let outMime = 'image/webp';
        if (!outBlob || outBlob.type !== 'image/webp') {
            outBlob = await toBlobWithMime('image/jpeg', 0.84);
            outMime = 'image/jpeg';
        }

        if (!outBlob || outBlob.size >= file.size) {
            return file;
        }

        const outExt = ALLOWED_IMAGE_MIME_TO_EXT[outMime] || 'webp';
        const baseName = file.name.replace(/\.[^/.]+$/, '') || 'upload';
        return new File([outBlob], `${baseName}.${outExt}`, { type: outMime });
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

/**
 * Validates and compresses raster images (Web Worker + OffscreenCanvas with main-thread fallback).
 * Preserves GIF animation, bypasses files <= 80 KB, and never returns a blob larger than input.
 */
export async function compressImageFile(file: File): Promise<File> {
    const check = validateUploadImageFile(file, MAX_WORKER_UPLOAD_BYTES);
    if (!check.valid) {
        throw new Error(check.error);
    }

    if (file.type === 'image/gif' || file.size <= BYPASS_COMPRESSION_BYTES) {
        if (file.size > MAX_DIRECT_UPLOAD_BYTES) {
            throw new Error('GIF exceeds 10 MB upload limit.');
        }
        return file;
    }

    try {
        const compressed = await compressImageViaWorker(file);
        if (compressed.size <= MAX_DIRECT_UPLOAD_BYTES) return compressed;
    } catch {
        // Fallback cleanly to main-thread canvas compression
    }

    const fallbackCompressed = await compressImageOnMainThread(file);
    if (fallbackCompressed.size > MAX_DIRECT_UPLOAD_BYTES) {
        throw new Error('Compressed image still exceeds 10 MB upload limit.');
    }
    return fallbackCompressed;
}

/**
 * Validates, compresses, and uploads a raster image to Supabase Storage (`shaids-assets/uploads/`).
 */
export async function uploadMediaFile(file: File, bucket = 'shaids-assets'): Promise<string> {
    const processedFile = await compressImageFile(file);
    const check = validateUploadImageFile(processedFile, MAX_DIRECT_UPLOAD_BYTES);
    if (!check.valid) {
        throw new Error(check.error);
    }

    if (isSupabaseConfigured && supabase) {
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${check.ext}`;
        const filePath = `uploads/${fileName}`;

        const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, processedFile, {
            cacheControl: '3600',
            upsert: false,
            contentType: processedFile.type || undefined,
        });

        if (uploadError) {
            console.error('Supabase Storage Upload Error:', uploadError);
            throw new Error(uploadError.message || 'File upload failed');
        }

        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
        return data.publicUrl;
    } else {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (err) => reject(err);
            reader.readAsDataURL(processedFile);
        });
    }
}

/**
 * Validates `%PDF-` magic bytes and uploads an event brochure PDF to `shaids-assets/brochures/`.
 */
export async function uploadBrochureFile(file: File, bucket = 'shaids-assets'): Promise<string> {
    if (!file || file.type !== 'application/pdf') {
        throw new Error('Only valid PDF files (application/pdf) are allowed.');
    }
    if (file.size > MAX_BROCHURE_BYTES) {
        throw new Error('PDF brochure exceeds 15 MB limit.');
    }

    const headerBytes = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    const isPdfMagic =
        headerBytes.length === 5 &&
        headerBytes[0] === 0x25 && // %
        headerBytes[1] === 0x50 && // P
        headerBytes[2] === 0x44 && // D
        headerBytes[3] === 0x46 && // F
        headerBytes[4] === 0x2d; // -

    if (!isPdfMagic) {
        throw new Error('Invalid PDF signature: file header does not start with %PDF-.');
    }

    if (isSupabaseConfigured && supabase) {
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.pdf`;
        const filePath = `brochures/${fileName}`;

        const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: 'application/pdf',
        });

        if (uploadError) {
            throw new Error(uploadError.message || 'Brochure upload failed.');
        }

        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
        return data.publicUrl;
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
    });
}

const STORAGE_PUBLIC_MARKER = '/storage/v1/object/public/shaids-assets/';

/**
 * Deletes a file from the 'shaids-assets' bucket if the URL belongs to it.
 * External URLs (e.g. Unsplash, data URLs) are ignored silently.
 */
export async function deleteMediaFile(url?: string | null, bucket = 'shaids-assets'): Promise<void> {
    if (!url || !isSupabaseConfigured || !supabase) return;
    const markerIndex = url.indexOf(STORAGE_PUBLIC_MARKER);
    if (markerIndex === -1) return;

    const rawPath = url.slice(markerIndex + STORAGE_PUBLIC_MARKER.length).split('?')[0];
    if (!rawPath) return;

    try {
        const decodedPath = decodeURIComponent(rawPath);
        const { error } = await supabase.storage.from(bucket).remove([decodedPath]);
        if (error) {
            console.warn('Supabase Storage Delete Warning:', error.message);
        }
    } catch (err) {
        console.warn('Supabase Storage Delete Error:', err);
    }
}

/**
 * Removes storage objects for any URLs present in oldUrls that are absent from newUrls.
 */
export async function cleanupRemovedMedia(
    oldUrls: Array<string | undefined | null>,
    newUrls: Array<string | undefined | null> = []
): Promise<void> {
    const keepSet = new Set(newUrls.filter((u): u is string => Boolean(u)));
    const toRemove = Array.from(
        new Set(oldUrls.filter((u): u is string => typeof u === 'string' && u.length > 0 && !keepSet.has(u)))
    );
    await Promise.all(toRemove.map((url) => deleteMediaFile(url)));
}
