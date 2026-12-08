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

/**
 * Uploads a file directly to Supabase Storage bucket 'shaids-assets'.
 */
export async function uploadMediaFile(file: File, bucket = 'shaids-assets'): Promise<string> {
    if (isSupabaseConfigured && supabase) {
        const fileExt = file.name.split('.').pop() || 'png';
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type || undefined,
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
            reader.readAsDataURL(file);
        });
    }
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
