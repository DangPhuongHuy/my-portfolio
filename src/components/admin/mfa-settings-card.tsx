'use client';

import { useEffect, useState } from 'react';
import { Loader2, ShieldAlert, ShieldCheck, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

export function MfaSettingsCard() {
  const [loading, setLoading] = useState(true);
  const [verifiedFactorId, setVerifiedFactorId] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState<{
    factorId: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadMfaStatus() {
    setLoading(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const { data } = await supabase.auth.mfa.listFactors();
      const verified = data?.totp?.find((f) => f.status === 'verified');
      setVerifiedFactorId(verified?.id ?? null);
    } catch {
      // Ignore client errors when unconfigured
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMfaStatus();
  }, []);

  async function handleStartEnroll() {
    setError(null);
    setMessage(null);
    const supabase = createBrowserSupabaseClient();

    // Don cac factor chua xac minh truoc do (neu co)
    const { data: existing } = await supabase.auth.mfa.listFactors();
    for (const f of existing?.all ?? []) {
      if (f.status === 'unverified') {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
    }

    const { data, error: enrollErr } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Portfolio Admin Authenticator',
    });

    if (enrollErr || !data) {
      setError(enrollErr?.message ?? 'Không thể khởi tạo mã QR MFA.');
      return;
    }

    setEnrolling({
      factorId: data.id,
      qrCode: data.totp.qr_code,
      secret: data.totp.secret,
    });
  }

  async function handleVerifyEnroll(e: React.FormEvent) {
    e.preventDefault();
    if (!enrolling) return;
    setError(null);

    const supabase = createBrowserSupabaseClient();
    const { data: challenge, error: chalErr } =
      await supabase.auth.mfa.challenge({
        factorId: enrolling.factorId,
      });

    if (chalErr || !challenge) {
      setError(chalErr?.message ?? 'Lỗi tạo phiên kiểm tra MFA.');
      return;
    }

    const { error: verErr } = await supabase.auth.mfa.verify({
      factorId: enrolling.factorId,
      challengeId: challenge.id,
      code: verifyCode.trim(),
    });

    if (verErr) {
      setError('Mã 6 chữ số chưa chính xác. Vui lòng kiểm tra lại ứng dụng Authenticator.');
      return;
    }

    setVerifiedFactorId(enrolling.factorId);
    setEnrolling(null);
    setVerifyCode('');
    setMessage('Đã kích hoạt bảo mật 2 lớp (MFA/TOTP) thành công!');
  }

  async function handleUnenroll() {
    if (!verifiedFactorId) return;
    setError(null);
    const supabase = createBrowserSupabaseClient();
    const { error: err } = await supabase.auth.mfa.unenroll({
      factorId: verifiedFactorId,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setVerifiedFactorId(null);
    setMessage('Đã tắt xác thực 2 lớp trên tài khoản này.');
  }

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              verifiedFactorId
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
            }`}
          >
            {verifiedFactorId ? (
              <ShieldCheck className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5" />
            )}
          </span>
          <div>
            <h2 className="text-base font-bold text-foreground">
              Bảo mật Lớp 1 — Xác thực 2 lớp (MFA / TOTP)
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading
                ? 'Đang kiểm tra trạng thái MFA...'
                : verifiedFactorId
                ? 'Tài khoản Admin đang được bảo vệ bằng mã TOTP 6 số (Google Authenticator / 1Password).'
                : 'Khuyến nghị bật xác thực 2 lớp để khóa chặt cổng đăng nhập /login.'}
            </p>
          </div>
        </div>

        {!loading && !enrolling && (
          <div>
            {verifiedFactorId ? (
              <Button variant="outline" size="sm" onClick={handleUnenroll}>
                Hủy liên kết MFA
              </Button>
            ) : (
              <Button size="sm" onClick={handleStartEnroll}>
                <Smartphone className="h-4 w-4" />
                Thiết lập MFA ngay
              </Button>
            )}
          </div>
        )}
      </div>

      {message && (
        <p className="mt-4 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      {enrolling && (
        <form
          onSubmit={handleVerifyEnroll}
          className="mt-5 space-y-4 rounded-xl border border-border bg-muted/30 p-4"
        >
          <p className="text-sm font-medium text-foreground">
            Quét mã QR bên dưới bằng Google Authenticator hoặc 1Password, sau đó nhập mã 6 chữ số:
          </p>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <img
              src={enrolling.qrCode}
              alt="MFA TOTP QR Code"
              className="h-40 w-40 rounded-lg border border-border bg-white p-2"
            />
            <div className="space-y-2 text-xs text-muted-foreground">
              <p>Mã khóa thủ công (nếu không quét được QR):</p>
              <code className="block rounded bg-background px-2.5 py-1.5 font-mono text-foreground border border-border">
                {enrolling.secret}
              </code>
              <div className="pt-2 flex items-center gap-2">
                <Input
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="Nhập 6 chữ số (VD: 123456)"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  required
                  className="w-48 font-mono tracking-widest"
                />
                <Button type="submit" size="sm">
                  Xác nhận kích hoạt
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEnrolling(null)}
                >
                  Đóng
                </Button>
              </div>
            </div>
          </div>
        </form>
      )}

      {loading && (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Đang tải...
        </div>
      )}
    </Card>
  );
}
