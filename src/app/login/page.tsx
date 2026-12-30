'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, KeyRound, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaStep, setMfaStep] = useState<{
    factorId: string;
    challengeId: string;
  } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Kiem tra neu phien da qua buoc mat khau (AAL1) nhung can xac thuc MFA (AAL2)
  useEffect(() => {
    async function checkPendingMfa() {
      try {
        const supabase = createBrowserSupabaseClient();
        const { data: aal } =
          await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
          await prepareMfaChallenge();
        }
      } catch {
        // Ignore unconfigured env on initial load
      }
    }
    checkPendingMfa();
  }, []);

  async function prepareMfaChallenge(): Promise<boolean> {
    const supabase = createBrowserSupabaseClient();
    const { data: factorsData, error: factorsErr } =
      await supabase.auth.mfa.listFactors();
    if (factorsErr) {
      setError(factorsErr.message);
      return false;
    }

    const verifiedTotp = factorsData?.totp?.find(
      (f) => f.status === 'verified'
    );
    if (!verifiedTotp) {
      return false;
    }

    const { data: challenge, error: challengeErr } =
      await supabase.auth.mfa.challenge({
        factorId: verifiedTotp.id,
      });

    if (challengeErr || !challenge) {
      setError(challengeErr?.message ?? 'Không thể khởi tạo phiên xác thực MFA.');
      return false;
    }

    setMfaStep({
      factorId: verifiedTotp.id,
      challengeId: challenge.id,
    });
    return true;
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr) {
        setError('Email hoặc mật khẩu không chính xác.');
        return;
      }

      const { data: aal } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
        await prepareMfaChallenge();
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi đăng nhập.');
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaStep) return;

    setError(null);
    setLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId: mfaStep.factorId,
        challengeId: mfaStep.challengeId,
        code: mfaCode.trim(),
      });

      if (verifyErr) {
        setError('Mã xác thực 6 chữ số không đúng hoặc đã hết hạn.');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi xác thực mã MFA.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Về trang công khai
        </Link>

        <Card className="p-7 shadow-md">
          <div className="mb-6 flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              {mfaStep ? (
                <KeyRound className="h-6 w-6" />
              ) : (
                <ShieldCheck className="h-6 w-6" />
              )}
            </span>
            <h1 className="mt-4 text-xl font-bold tracking-tight text-foreground">
              {mfaStep ? 'Xác thực Bảo mật 2 lớp (MFA)' : 'Cổng Quản trị viên'}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              {mfaStep
                ? 'Nhập mã TOTP 6 chữ số từ Google Authenticator / 1Password.'
                : 'Hệ thống Single-Admin — chỉ chủ sở hữu mới có quyền đăng nhập.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              {error}
            </div>
          )}

          {!mfaStep ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Email Quản trị
                </label>
                <Input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Mật khẩu
                </label>
                <Input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                Đăng nhập Quản trị
              </Button>
            </form>
          ) : (
            <form onSubmit={handleMfaVerify} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Mã xác thực TOTP (6 chữ số)
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456"
                  className="text-center font-mono text-lg tracking-[0.4em]"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Xác nhận & Vào trang Admin
              </Button>
            </form>
          )}
        </Card>
      </div>
    </main>
  );
}
