import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-ref.supabase.co'
);

export const supabase = isSupabaseConfigured
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
            persistSession: typeof window !== 'undefined',
            storage: typeof window !== 'undefined' ? window.sessionStorage : undefined,
            autoRefreshToken: false,
            detectSessionInUrl: false,
        },
    })
    : null;

/**
 * Purges all admin session indicators and Supabase JWT keys from both
 * localStorage (including legacy tokens) and sessionStorage immediately.
 */
export function clearAuthStorage(): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.removeItem('shaids_admin_session');
        const purgeFrom = (store: Storage) => {
            for (let i = store.length - 1; i >= 0; i--) {
                const key = store.key(i);
                if (key && key.startsWith('sb-')) {
                    store.removeItem(key);
                }
            }
        };
        purgeFrom(window.sessionStorage);
        purgeFrom(window.localStorage);
    } catch {
        // Ignore restricted storage environments
    }
}

/**
 * Checks if a string is a valid UUID v4
 */
export function isValidUUID(id: string): boolean {
    if (!id) return false;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
}

/**
 * Generates a cryptographically strong UUID v4.
 */
export function generateUUID(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    throw new Error('Cryptographically secure random generator unavailable.');
}

export const MAX_DIRECT_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_WORKER_UPLOAD_BYTES = 25 * 1024 * 1024;
export const MAX_BROCHURE_BYTES = 15 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 2400;
export const MAX_SOURCE_PIXELS = 100_000_000; // Decompression-bomb guard (100 MP max decoded raster)
const BYPASS_COMPRESSION_BYTES = 200 * 1024;

export const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/heic': 'heic',
    'image/heif': 'heif',
};

const HEIC_BRANDS = new Set([
    'heic',
    'heix',
    'hevc',
    'hevx',
    'heim',
    'heis',
    'hevm',
    'hevs',
    'mif1',
    'msf1',
]);

export function isHeicFile(file: File): boolean {
    const type = (file.type || '').toLowerCase();
    const name = (file.name || '').toLowerCase();
    return (
        type === 'image/heic' ||
        type === 'image/heif' ||
        name.endsWith('.heic') ||
        name.endsWith('.heif')
    );
}

async function convertHeicToJpeg(file: File): Promise<File> {
    if (typeof window === 'undefined') {
        throw new Error('HEIC conversion is only supported in the browser.');
    }
    const mod = await import('heic2any');
    const heic2any = mod.default;
    const converted = await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.95,
    });
    const jpegBlob = Array.isArray(converted) ? converted[0] : converted;
    if (!jpegBlob || jpegBlob.size === 0) {
        throw new Error('Could not convert HEIC/HEIF photo to JPEG.');
    }
    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'upload';
    return new File([jpegBlob], `${baseName}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
    });
}

/**
 * Verifies actual file header magic bytes match the declared raster MIME type
 * (including ISO BMFF `ftyp` brands for HEIC/HEIF) so spoofed payloads are rejected.
 */
export async function validateImageMagicBytes(file: File): Promise<void> {
    if (typeof file.slice !== 'function') return;
    const buffer = await file.slice(0, 12).arrayBuffer();
    const b = new Uint8Array(buffer);

    let matches = false;
    if (file.type === 'image/jpeg') {
        matches = b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    } else if (file.type === 'image/png') {
        matches =
            b.length >= 8 &&
            b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
            b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a;
    } else if (file.type === 'image/gif') {
        const sig = String.fromCharCode(...b.slice(0, 6));
        matches = sig === 'GIF87a' || sig === 'GIF89a';
    } else if (file.type === 'image/webp') {
        const riff = String.fromCharCode(...b.slice(0, 4));
        const webp = String.fromCharCode(...b.slice(8, 12));
        matches = b.length >= 12 && riff === 'RIFF' && webp === 'WEBP';
    } else if (isHeicFile(file)) {
        const ftyp = String.fromCharCode(...b.slice(4, 8));
        const brand = String.fromCharCode(...b.slice(8, 12)).toLowerCase();
        matches = b.length >= 12 && ftyp === 'ftyp' && HEIC_BRANDS.has(brand);
    }

    if (!matches) {
        throw new Error('File contents do not match a valid JPG, PNG, WebP, GIF, or HEIC image.');
    }
}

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
            error: 'SVG files are blocked for security. Upload PNG, JPG, WebP, GIF, or HEIC.',
        };
    }
    const ext =
        ALLOWED_IMAGE_MIME_TO_EXT[file.type] ||
        (isHeicFile(file) ? 'heic' : undefined);
    if (!ext) {
        return {
            valid: false,
            error: `Unsupported image format (${file.type || 'unknown'}). Use JPG, PNG, WebP, GIF, or HEIC.`,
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
        const requestId = generateUUID();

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

        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        if (!srcW || !srcH || srcW * srcH > MAX_SOURCE_PIXELS) {
            throw new Error('Image dimensions exceed safe decoding limits.');
        }

        const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(srcW, srcH));
        const width = Math.max(1, Math.round(srcW * scale));
        const height = Math.max(1, Math.round(srcH * scale));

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

        let outBlob = await toBlobWithMime('image/webp', 0.92);
        let outMime = 'image/webp';
        if (!outBlob || outBlob.type !== 'image/webp') {
            outBlob = await toBlobWithMime('image/jpeg', 0.92);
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
 * Preserves GIF animation, bypasses files <= 200 KB, and never returns a blob larger than input.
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
    } catch (err) {
        if (err instanceof Error && err.message.includes('safe decoding limits')) {
            throw err;
        }
        // Fallback cleanly to main-thread canvas compression
    }

    const fallbackCompressed = await compressImageOnMainThread(file);
    if (fallbackCompressed.size > MAX_DIRECT_UPLOAD_BYTES) {
        throw new Error('Compressed image still exceeds 10 MB upload limit.');
    }
    return fallbackCompressed;
}

let driveConfiguredCache: boolean | null = null;

async function getAdminAccessToken(): Promise<string | null> {
    if (!isSupabaseConfigured || !supabase) return null;
    try {
        const { data } = await supabase.auth.getSession();
        return data.session?.access_token || null;
    } catch {
        return null;
    }
}

async function isGoogleDriveUploadAvailable(): Promise<boolean> {
    if (driveConfiguredCache !== null) return driveConfiguredCache;
    if (typeof window === 'undefined') return false;
    const token = await getAdminAccessToken();
    if (!token) return false;
    try {
        const res = await fetch('/api/admin/drive/status', {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
        });
        if (!res.ok) return false;
        const data = (await res.json()) as { configured?: boolean };
        driveConfiguredCache = Boolean(data.configured);
        return driveConfiguredCache;
    } catch {
        return false;
    }
}

async function uploadToGoogleDrive(file: File, folderPath: string): Promise<string> {
    const token = await getAdminAccessToken();
    if (!token) {
        throw new Error('Admin session expired. Please sign in again.');
    }

    const sessionRes = await fetch('/api/admin/drive/upload-session', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            fileName: file.name || `upload_${Date.now()}`,
            mimeType: file.type,
            size: file.size,
            folderPath,
        }),
    });

    const sessionJson = (await sessionRes.json().catch(() => ({}))) as {
        uploadUrl?: string;
        error?: string;
    };
    if (!sessionRes.ok || !sessionJson.uploadUrl) {
        throw new Error(sessionJson.error || 'Could not initialize Google Drive upload.');
    }

    const uploadRes = await fetch(sessionJson.uploadUrl, {
        method: 'PUT',
        headers: {
            'Content-Type': file.type,
        },
        body: file,
    });

    if (!uploadRes.ok) {
        throw new Error(`Direct Google Drive upload failed (${uploadRes.status}).`);
    }

    const created = (await uploadRes.json().catch(() => ({}))) as { id?: string };
    if (!created.id) {
        throw new Error('Google Drive did not return a file ID.');
    }
    return `/api/media/${created.id}`;
}

/**
 * Validates, compresses, and uploads a raster image.
 * Uploads directly to Google Drive (`/api/media/<id>`) when configured, otherwise
 * falls back seamlessly to Supabase Storage (`shaids-assets/uploads/`).
 */
export async function uploadMediaFile(
    file: File,
    bucket = 'shaids-assets',
    folderPath = '04-events/uploads'
): Promise<string> {
    const initialCheck = validateUploadImageFile(file, MAX_WORKER_UPLOAD_BYTES);
    if (!initialCheck.valid) {
        throw new Error(initialCheck.error);
    }
    await validateImageMagicBytes(file);
    const normalizedFile = isHeicFile(file) ? await convertHeicToJpeg(file) : file;
    const processedFile = await compressImageFile(normalizedFile);
    const check = validateUploadImageFile(processedFile, MAX_DIRECT_UPLOAD_BYTES);
    if (!check.valid || check.ext === 'heic' || check.ext === 'heif') {
        throw new Error(
            check.valid ? 'HEIC conversion failed to produce a web-safe raster format.' : check.error
        );
    }

    if (await isGoogleDriveUploadAvailable()) {
        return uploadToGoogleDrive(processedFile, folderPath);
    }

    if (isSupabaseConfigured && supabase) {
        const fileName = `${Date.now()}_${generateUUID()}.${check.ext}`;
        const filePath = `uploads/${fileName}`;

        const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, processedFile, {
            cacheControl: '31536000',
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
 * Validates `%PDF-` magic bytes and uploads an event brochure PDF.
 * Uses Google Drive (`/api/media/<id>`) when configured, otherwise Supabase Storage.
 */
export async function uploadBrochureFile(
    file: File,
    bucket = 'shaids-assets',
    folderPath = '04-events/brochures'
): Promise<string> {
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

    if (await isGoogleDriveUploadAvailable()) {
        return uploadToGoogleDrive(file, folderPath);
    }

    if (isSupabaseConfigured && supabase) {
        const fileName = `${Date.now()}_${generateUUID()}.pdf`;
        const filePath = `brochures/${fileName}`;

        const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
            cacheControl: '31536000',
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
const DRIVE_MEDIA_MARKER = '/api/media/';

/**
 * Deletes a managed file from Google Drive (moves to Trash) or Supabase Storage.
 * External URLs (e.g. Unsplash, data URLs, static /images/) are ignored silently.
 */
export async function deleteMediaFile(url?: string | null, bucket = 'shaids-assets'): Promise<void> {
    if (!url) return;

    if (url.startsWith(DRIVE_MEDIA_MARKER)) {
        const fileId = url.slice(DRIVE_MEDIA_MARKER.length).split('?')[0]?.trim();
        if (!fileId) return;
        const token = await getAdminAccessToken();
        if (!token) return;
        try {
            await fetch(`/api/admin/drive/file/${encodeURIComponent(fileId)}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
        } catch (err) {
            console.warn('Google Drive Trash Warning:', err);
        }
        return;
    }

    if (!isSupabaseConfigured || !supabase) return;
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
