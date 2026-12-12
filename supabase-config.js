/**
 * Supabase — HANYA untuk Storage (foto)
 * Database tetap Firebase Realtime Database.
 *
 * 1. Buat bucket PUBLIC bernama: osis-media
 * 2. Isi SUPABASE_URL dari Dashboard → Settings → API
 * 3. Publishable key sudah terisi (aman di frontend)
 * 4. Secret key JANGAN dimasukkan ke frontend
 */
const SUPABASE_URL = 'https://bfjledipybrgkhgnoglj.supabase.co'; // <-- GANTI ini
const SUPABASE_ANON_KEY = 'sb_publishable_fXm32A54nOZ_scOcl797_g_uX4NNKE6';

let supabaseClient = null;
try {
  if (typeof supabase !== 'undefined' && SUPABASE_URL && !SUPABASE_URL.includes('YOUR_PROJECT')) {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('[Supabase] Storage client siap.');
  } else {
    console.info('[Supabase] Isi SUPABASE_URL di supabase-config.js');
  }
} catch (e) {
  console.warn('[Supabase]', e);
}

function getPublicPhotoUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const clean = String(path).replace(/^\//, '');
  if (supabaseClient) {
    const { data } = supabaseClient.storage.from('osis-media').getPublicUrl(clean);
    return data?.publicUrl || '';
  }
  return `${SUPABASE_URL}/storage/v1/object/public/osis-media/${clean}`;
}

/** Upload file ke bucket osis-media, return public URL */
async function uploadToSupabase(file, folder = 'uploads') {
  if (!supabaseClient) {
    throw new Error('Supabase belum dikonfigurasi. Isi SUPABASE_URL di supabase-config.js');
  }
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const safeName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `${folder}/${safeName}`;
  const { data, error } = await supabaseClient.storage
    .from('osis-media')
    .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type || 'image/jpeg' });
  if (error) throw error;
  return getPublicPhotoUrl(path);
}
