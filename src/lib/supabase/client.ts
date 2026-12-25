import { createBrowserClient } from '@supabase/ssr';

export type SupabaseBrowserConfig = {
  url: string;
  key: string;
  keyType: 'publishable' | 'legacy-anon';
};

export type SupabaseConfigCheck =
  | { ok: true; config: SupabaseBrowserConfig }
  | { ok: false; reason: string; detail: string };

/** Read and validate the public browser config before creating the Supabase client. */
export function getSupabaseBrowserConfig(): SupabaseConfigCheck {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
  // Support the older Supabase dashboard's anon key name as well.
  const legacyAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
  const key = publishableKey || legacyAnonKey;

  if (!rawUrl && !key) {
    return {
      ok: false,
      reason: 'Supabase keys are missing',
      detail: 'Add your project URL and publishable (or legacy anon) key to .env.local, then restart the Next.js server.',
    };
  }
  if (!rawUrl) {
    return { ok: false, reason: 'Project URL is missing', detail: 'Set NEXT_PUBLIC_SUPABASE_URL in .env.local.' };
  }
  if (!key) {
    return { ok: false, reason: 'API key is missing', detail: 'Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local. A legacy NEXT_PUBLIC_SUPABASE_ANON_KEY also works.' };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return { ok: false, reason: 'Project URL is invalid', detail: 'Use the Project URL copied from Supabase → Project Settings → API. It should look like https://your-project-ref.supabase.co.' };
  }
  const localHost = ['localhost', '127.0.0.1'].includes(parsedUrl.hostname);
  if ((!localHost && parsedUrl.protocol !== 'https:') || (localHost && !['http:', 'https:'].includes(parsedUrl.protocol))) {
    return { ok: false, reason: 'Project URL must use HTTPS', detail: 'Use the HTTPS Project URL from your Supabase dashboard.' };
  }
  if (key.startsWith('sb_secret_') || key.toLowerCase().includes('service_role')) {
    return { ok: false, reason: 'A secret key was supplied', detail: 'Never use a Supabase secret/service_role key in a NEXT_PUBLIC_ variable. Replace it with the publishable key (sb_publishable_…) or legacy anon key.' };
  }
  if (key.length < 20) {
    return { ok: false, reason: 'API key looks incomplete', detail: 'Copy the entire publishable key or legacy anon key from the Supabase dashboard.' };
  }

  return {
    ok: true,
    config: {
      url: rawUrl.replace(/\/+$/, ''),
      key,
      keyType: publishableKey ? 'publishable' : 'legacy-anon',
    },
  };
}

export function createSupabaseBrowserClient() {
  const check = getSupabaseBrowserConfig();
  if (!check.ok) return null;
  return createBrowserClient(check.config.url, check.config.key);
}
