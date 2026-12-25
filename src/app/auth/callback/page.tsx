'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { EmailOtpType } from '@supabase/supabase-js';
import { LoaderCircle, ShieldCheck } from 'lucide-react';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState('VERIFYING YOUR PLAYER PROFILE…');

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage('SUPABASE IS NOT CONFIGURED. RETURN TO THE QUEST BOARD.');
      return;
    }

    const finish = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const tokenHash = params.get('token_hash');
      const type = params.get('type');
      let error: { message: string } | null = null;

      if (code) {
        const result = await supabase.auth.exchangeCodeForSession(code);
        error = result.error;
      } else if (tokenHash && type) {
        const result = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
        error = result.error;
      }

      if (error) {
        setMessage(error.message.toUpperCase());
        return;
      }
      setMessage('PLAYER VERIFIED. LOADING YOUR QUEST…');
      router.replace('/');
    };

    void finish();
  }, [router]);

  return (
    <main className="callback-screen">
      <div className="callback-card">
        <div className="callback-icon"><ShieldCheck size={34} /></div>
        <p className="eyebrow">DSA QUEST · PLAYER AUTH</p>
        <h1>SYNCING PROFILE</h1>
        <p>{message}</p>
        <LoaderCircle className="spin" size={22} />
      </div>
    </main>
  );
}
