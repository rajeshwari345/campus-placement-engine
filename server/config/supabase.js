import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY;

export const hasServiceKey = Boolean(
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
);

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    '[Supabase] Warning: SUPABASE_URL or SUPABASE_SECRET_KEY is missing in server/.env.'
  );
} else if (!hasServiceKey) {
  console.warn(
    '[Supabase] Warning: Running with publishable key only. Set SUPABASE_SECRET_KEY in server/.env for full read/write/storage access.'
  );
} else {
  console.log('[Supabase] Admin client initialized for', supabaseUrl);
}

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null;

export const ensureSupabase = () => {
  if (!supabase) {
    const err = new Error(
      'Supabase is not configured. Please set SUPABASE_URL and SUPABASE_SECRET_KEY in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }
  return supabase;
};

/**
 * Upload a Multer memory buffer to a Supabase Storage bucket.
 * @param {Object} file - Multer file object (buffer, originalname, mimetype)
 * @param {string} bucket - Bucket name ('resumes' | 'company-logos')
 * @param {string} folderPrefix - Folder prefix (e.g. Clerk user ID or 'logos')
 * @returns {Promise<{ path: string, url: string }>}
 */
export const uploadToStorage = async (file, bucket = 'resumes', folderPrefix = 'uploads') => {
  const client = ensureSupabase();
  const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `${folderPrefix}/${Date.now()}-${safeName}`;

  const { error } = await client.storage.from(bucket).upload(filePath, file.buffer, {
    contentType: file.mimetype,
    upsert: true,
  });

  if (error) {
    const err = new Error(`Supabase Storage upload failed: ${error.message}`);
    err.statusCode = 500;
    throw err;
  }

  if (bucket === 'company-logos') {
    const { data } = client.storage.from(bucket).getPublicUrl(filePath);
    return { path: filePath, url: data.publicUrl };
  }

  // Private bucket ('resumes') — generate signed URL valid for 1 hour
  const { data: signed, error: signErr } = await client.storage
    .from(bucket)
    .createSignedUrl(filePath, 3600);

  if (signErr) {
    return { path: filePath, url: '' };
  }

  return { path: filePath, url: signed.signedUrl };
};

/**
 * Generates a fresh 1-hour signed URL for a private resume path in Supabase Storage.
 */
export const getSignedResumeUrl = async (resumePath, fallbackUrl = '') => {
  if (!resumePath || !supabase) return fallbackUrl;
  const { data, error } = await supabase.storage
    .from('resumes')
    .createSignedUrl(resumePath, 3600);
  if (error || !data?.signedUrl) return fallbackUrl;
  return data.signedUrl;
};

/**
 * Deletes an old file from a Supabase Storage bucket (best-effort cleanup).
 */
export const deleteFromStorage = async (bucket, filePath) => {
  if (!filePath || !supabase) return;
  try {
    await supabase.storage.from(bucket).remove([filePath]);
  } catch (err) {
    console.warn(`[Supabase Storage] Failed to remove ${bucket}/${filePath}:`, err.message);
  }
};
