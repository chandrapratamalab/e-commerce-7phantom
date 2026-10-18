import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Secret-key client — KHUSUS server (bypass RLS).
 * Jangan pernah di-import dari Client Component.
 * Dipakai untuk mutasi saldo/stok, fulfillment, dan webhook.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY / NEXT_PUBLIC_SUPABASE_URL belum di-set.",
    );
  }

  return createSupabaseClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
