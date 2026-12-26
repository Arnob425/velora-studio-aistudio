import { useEffect, useState, type FormEvent } from 'react';
import { LogOut, Mail, ShieldCheck, X } from 'lucide-react';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { trackEvent } from '../lib/tracking';

interface AuthModalProps {
  open: boolean;
  userEmail: string | null;
  isAdmin: boolean;
  onClose: () => void;
  onAuthUpdated: () => void;
  onOpenAdmin: () => void;
}

const RESEND_COOLDOWN_SECONDS = 60;

export function AuthModal({
  open,
  userEmail,
  isAdmin,
  onClose,
  onAuthUpdated,
  onOpenAdmin,
}: AuthModalProps) {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!open) {
    return null;
  }

  const sendOtpCode = async (targetEmail: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase.auth.signInWithOtp({
      email: targetEmail,
      options: {
        shouldCreateUser: true,
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    setStep('otp');
    setCooldown(RESEND_COOLDOWN_SECONDS);
    setStatusMessage('আপনার ইমেইলে ৬ সংখ্যার OTP কোড পাঠানো হয়েছে। ইনবক্স বা স্প্যাম ফোল্ডার চেক করুন।');
  };

  const handleRequestOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMessage('অনুগ্রহ করে একটি সঠিক ইমেইল অ্যাড্রেস লিখুন।');
      return;
    }

    setLoading(true);
    try {
      await sendOtpCode(cleanEmail);
    } catch {
      setErrorMessage('OTP কোড পাঠানো যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || loading) return;
    setErrorMessage(null);
    setStatusMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;

    setLoading(true);
    try {
      await sendOtpCode(cleanEmail);
    } catch {
      setErrorMessage('কোড পুনরায় পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const cleanEmail = email.trim().toLowerCase();
    const cleanToken = otpCode.replace(/\D/g, '').slice(0, 6);

    if (cleanToken.length !== 6) {
      setErrorMessage('অনুগ্রহ করে পুরো ৬ সংখ্যার কোডটি লিখুন।');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'email',
      });

      if (error) {
        throw new Error(error.message);
      }

      trackEvent('login', { metadata: { method: 'email_otp' } });
      setStatusMessage('সফলভাবে লগইন হয়েছে!');
      setOtpCode('');
      onAuthUpdated();
    } catch {
      setErrorMessage('কোডটি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setLoading(true);
    setErrorMessage(null);
    try {
      await supabase.auth.signOut();
      setStep('email');
      setOtpCode('');
      setStatusMessage('আপনি সফলভাবে লগআউট হয়েছেন।');
      onAuthUpdated();
    } catch {
      setErrorMessage('লগআউট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="velora-surface-elevated relative w-full max-w-md rounded-xl p-6 sm:p-7 animate-velora-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <h2 id="auth-modal-title" className="font-display text-xl font-semibold text-white">
              {userEmail ? 'Account' : 'Login with Email OTP'}
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              {userEmail
                ? 'আপনার বর্তমান অ্যাকাউন্ট তথ্য'
                : 'পাসওয়ার্ড ছাড়াই ইমেইলে ৬ সংখ্যার কোড দিয়ে লগইন করুন।'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login modal"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-amber-400/25 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-100">
              <p className="font-semibold text-amber-200">লগইন সিস্টেম setup হচ্ছে</p>
              <p className="mt-1.5 text-xs text-amber-100/85">
                অ্যাকাউন্ট লগইন এখনো setup হচ্ছে, তবে সাইটের সব কিছু ঠিকভাবে কাজ করছে। আপনি
                সরাসরি অর্ডার ফর্ম ব্যবহার করে বুকিং করতে পারবেন।
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.08] cursor-pointer"
            >
              ঠিক আছে
            </button>
          </div>
        ) : userEmail ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-lg border border-white/[0.08] bg-[#09090d] p-4">
              <p className="text-xs text-zinc-400">Signed in as</p>
              <p className="mt-1 font-mono text-sm text-white break-all">{userEmail}</p>
            </div>

            {statusMessage && (
              <p className="rounded-lg border border-teal-500/25 bg-teal-500/10 px-3.5 py-2.5 text-xs text-teal-200">
                {statusMessage}
              </p>
            )}
            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {errorMessage}
              </p>
            )}

            <div className="flex flex-col gap-2.5 sm:flex-row">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdmin();
                  }}
                  className="aurora-button inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Open Admin Panel</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/14 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? 'লগআউট হচ্ছে...' : 'লগআউট'}</span>
              </button>
            </div>
          </div>
        ) : step === 'email' ? (
          <form onSubmit={handleRequestOtp} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-zinc-200">
                Email address
              </label>
              <div className="relative mt-2">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-white/12 bg-[#09090d] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                />
              </div>
            </div>

            {statusMessage && (
              <p className="rounded-lg border border-teal-500/25 bg-teal-500/10 px-3.5 py-2.5 text-xs text-teal-200">
                {statusMessage}
              </p>
            )}
            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="aurora-button w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {loading ? 'কোড পাঠানো হচ্ছে...' : 'OTP কোড পাঠান'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4" noValidate>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="truncate">{email}</span>
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setOtpCode('');
                  setErrorMessage(null);
                  setStatusMessage(null);
                }}
                className="text-violet-300 hover:text-violet-200 shrink-0 ml-2 cursor-pointer"
              >
                ইমেইল বদলান
              </button>
            </div>

            <div>
              <label htmlFor="auth-otp" className="block text-sm font-medium text-zinc-200">
                6-digit verification code
              </label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="mt-2 w-full rounded-lg border border-white/12 bg-[#09090d] px-4 py-3 text-center font-mono text-2xl tracking-[0.4em] text-white placeholder:text-zinc-600 focus:border-violet-400 focus:outline-none tabular-nums"
              />
            </div>

            {statusMessage && (
              <p className="rounded-lg border border-teal-500/25 bg-teal-500/10 px-3.5 py-2.5 text-xs text-teal-200">
                {statusMessage}
              </p>
            )}
            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="aurora-button w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'যাচাই হচ্ছে...' : 'কোড যাচাই করে লগইন করুন'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0 || loading}
                className={`text-xs transition-colors ${
                  cooldown > 0
                    ? 'text-zinc-500 cursor-not-allowed tabular-nums'
                    : 'text-violet-300 hover:text-violet-200 cursor-pointer'
                }`}
              >
                {cooldown > 0
                  ? `${cooldown} সেকেন্ড পর আবার কোড পাঠাতে পারবেন`
                  : 'কোড পাননি? পুনরায় পাঠান'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
