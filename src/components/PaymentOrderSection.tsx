import { useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Send } from 'lucide-react';
import {
  BKASH_NUMBER,
  CONTACT,
  NETLIFY_FORM_NAME,
  PACKAGES,
  formatBdt,
} from '../config';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { getSessionId, trackEvent } from '../lib/tracking';
import type { PackageId } from '../types';

interface PaymentOrderSectionProps {
  selectedPackageId: PackageId;
  onPackageChange: (id: PackageId) => void;
}

interface SubmitReceipt {
  mode: 'supabase' | 'netlify' | 'preview';
  packageName: string;
  totalBdt: number;
  advanceBdt: number;
  discordUsername: string;
  trxId: string;
}

export function PaymentOrderSection({
  selectedPackageId,
  onPackageChange,
}: PaymentOrderSectionProps) {
  const [name, setName] = useState('');
  const [discordUsername, setDiscordUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bkashTrxId, setBkashTrxId] = useState('');
  const [message, setMessage] = useState('');
  const [botField, setBotField] = useState('');

  const [copiedNumber, setCopiedNumber] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmitReceipt | null>(null);

  const orderStartedRef = useRef(false);

  const activePackage =
    PACKAGES.find((pkg) => pkg.id === selectedPackageId) ?? PACKAGES[2];

  const markOrderStart = () => {
    if (!orderStartedRef.current) {
      orderStartedRef.current = true;
      trackEvent('order_start', {
        packageId: selectedPackageId,
        metadata: { package_name: activePackage.name },
      });
    }
  };

  const handleCopyNumber = async () => {
    if (!BKASH_NUMBER) {
      return;
    }
    try {
      await navigator.clipboard.writeText(BKASH_NUMBER);
      setCopiedNumber(true);
      window.setTimeout(() => setCopiedNumber(false), 2000);
    } catch {
      setCopiedNumber(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    markOrderStart();

    if (botField.trim().length > 0) {
      return;
    }

    const cleanName = name.trim();
    const cleanDiscord = discordUsername.trim();
    const cleanEmail = email.trim();
    const cleanTrx = bkashTrxId.trim().toUpperCase();
    const cleanMessage = message.trim();

    if (!cleanName || cleanName.length < 2) {
      setErrorMsg('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }
    if (!cleanDiscord || cleanDiscord.length < 2) {
      setErrorMsg('অনুগ্রহ করে সঠিক Discord username দিন (যেমন: username)।');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('ইমেইল অ্যাড্রেসটি সঠিক নয়। চাইলে ঘরটি ফাঁকা রাখতে পারেন।');
      return;
    }
    if (BKASH_NUMBER && !cleanTrx) {
      setErrorMsg('অনুগ্রহ করে bKash Send Money-এর TrxID লিখুন।');
      return;
    }
    if (cleanTrx && !/^[A-Z0-9]{6,20}$/.test(cleanTrx)) {
      setErrorMsg('TrxID-তে সাধারণত ৬–২০টি ইংরেজি অক্ষর বা সংখ্যা থাকে।');
      return;
    }

    setSubmitting(true);

    try {
      const supabase = getSupabaseClient();

      if (supabase && isSupabaseConfigured) {
        const { error } = await supabase.from('orders').insert({
          name: cleanName.slice(0, 120),
          discord_username: cleanDiscord.slice(0, 80),
          email: cleanEmail ? cleanEmail.slice(0, 160) : null,
          package_id: activePackage.id,
          package_name: activePackage.name,
          total_bdt: activePackage.priceBdt,
          advance_bdt: activePackage.advanceBdt,
          bkash_trx_id: cleanTrx || 'PENDING_CONFIRM',
          message: cleanMessage ? cleanMessage.slice(0, 2000) : null,
          status: 'pending',
          session_id: getSessionId(),
        });

        if (error) {
          throw new Error(error.message);
        }

        setReceipt({
          mode: 'supabase',
          packageName: activePackage.name,
          totalBdt: activePackage.priceBdt,
          advanceBdt: activePackage.advanceBdt,
          discordUsername: cleanDiscord,
          trxId: cleanTrx,
        });
      } else {
        // Fallback to Netlify Forms POST
        const body = new URLSearchParams({
          'form-name': NETLIFY_FORM_NAME,
          'bot-field': '',
          name: cleanName.slice(0, 120),
          discord_username: cleanDiscord.slice(0, 80),
          email: cleanEmail.slice(0, 160),
          package_id: activePackage.id,
          package_name: activePackage.name,
          total_bdt: String(activePackage.priceBdt),
          advance_bdt: String(activePackage.advanceBdt),
          bkash_trx_id: cleanTrx || 'PENDING_CONFIRM',
          message: cleanMessage.slice(0, 2000),
        });

        let deliveredToNetlify = false;
        try {
          const response = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString(),
          });
          deliveredToNetlify = response.ok;
        } catch {
          deliveredToNetlify = false;
        }

        setReceipt({
          mode: deliveredToNetlify ? 'netlify' : 'preview',
          packageName: activePackage.name,
          totalBdt: activePackage.priceBdt,
          advanceBdt: activePackage.advanceBdt,
          discordUsername: cleanDiscord,
          trxId: cleanTrx,
        });
      }

      setName('');
      setDiscordUsername('');
      setEmail('');
      setBkashTrxId('');
      setMessage('');
    } catch {
      setErrorMsg(
        `অর্ডার সাবমিট করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন অথবা Discord-এ (${CONTACT.discord}) সরাসরি মেসেজ করুন।`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="order"
      className="border-t border-white/[0.07] bg-[#0c0c12] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-violet-300">bKash Payment &amp; Order</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Book your setup in under two minutes.
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            প্যাকেজ সিলেক্ট করে ৫০% বিকাশ অ্যাডভান্সের তথ্যসহ ফর্মটি পাঠান — আমি ডিসকর্ডে দ্রুত
            যোগাযোগ করব।
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left column: bKash payment guide */}
          <div className="space-y-6 lg:col-span-5">
            <div className="velora-surface rounded-xl p-6">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-white">
                  50% Advance Amounts
                </h3>
                <span className="text-xs font-medium text-pink-300">bKash Send Money</span>
              </div>

              <div className="mt-4 divide-y divide-white/[0.07]">
                {PACKAGES.map((pkg) => {
                  const selected = pkg.id === activePackage.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => onPackageChange(pkg.id)}
                      className={`flex w-full items-center justify-between py-3 text-left text-sm transition-colors cursor-pointer ${
                        selected ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`h-1.5 w-1.5 rounded-full transition-colors ${
                            selected ? 'bg-violet-400' : 'bg-zinc-700'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={selected ? 'font-semibold' : 'font-normal'}>
                          {pkg.name}
                        </span>
                      </span>
                      <span className="font-mono text-xs tabular-nums">
                        <span className="text-zinc-500">
                          {formatBdt(pkg.priceBdt)}
                          {pkg.billingSuffix}
                        </span>
                        <span className="mx-2 text-zinc-600">→</span>
                        <span className={selected ? 'text-violet-300 font-semibold' : 'text-zinc-300'}>
                          {formatBdt(pkg.advanceBdt)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="velora-surface rounded-xl p-6">
              <h3 className="font-display text-lg font-semibold text-white">
                bKash Personal (Send Money)
              </h3>

              <div className="mt-3 flex flex-col gap-3 rounded-lg border border-white/[0.08] bg-[#09090d] p-4 sm:flex-row sm:items-center sm:justify-between">
                {BKASH_NUMBER ? (
                  <span className="font-mono text-lg font-semibold tracking-wider text-white tabular-nums">
                    {BKASH_NUMBER}
                  </span>
                ) : (
                  <span className="text-sm text-zinc-300">
                    number জানানো হবে order confirm-এর সময়
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleCopyNumber}
                  disabled={!BKASH_NUMBER}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    BKASH_NUMBER
                      ? 'border border-violet-400/35 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25 cursor-pointer'
                      : 'border border-white/10 bg-white/[0.03] text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  {copiedNumber ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{BKASH_NUMBER ? 'Copy Number' : 'Pending'}</span>
                    </>
                  )}
                </button>
              </div>

              <h4 className="mt-6 text-sm font-semibold text-zinc-100">Send Money Steps</h4>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-zinc-400">
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-violet-300 tabular-nums mt-0.5">1.</span>
                  <span>bKash অ্যাপ খুলে অথবা *247# ডায়াল করে Send Money সিলেক্ট করুন।</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-violet-300 tabular-nums mt-0.5">2.</span>
                  <span>
                    উপরের নম্বরে আপনার প্যাকেজের ৫০% অ্যাডভান্স (
                    <span className="font-mono text-zinc-200 tabular-nums">
                      {formatBdt(activePackage.advanceBdt)}
                    </span>
                    ) পাঠান।
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-violet-300 tabular-nums mt-0.5">3.</span>
                  <span>রেফারেন্সে আপনার Discord username লিখে পেমেন্ট সম্পন্ন করুন।</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-violet-300 tabular-nums mt-0.5">4.</span>
                  <span>কনফার্মেশন SMS-এর TrxID কপি করে পাশের অর্ডার ফর্মে বসিয়ে সাবমিট করুন।</span>
                </li>
              </ol>
            </div>
          </div>

          {/* Right column: Order Form */}
          <div className="lg:col-span-7">
            <div className="velora-surface rounded-xl p-6 sm:p-8">
              {receipt ? (
                <div className="py-6 animate-velora-in">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/15 text-teal-300">
                    <Check className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-white">
                    অর্ডার রিকোয়েস্ট রিসিভ হয়েছে
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    ধন্যবাদ! আপনার <strong className="text-white">{receipt.packageName}</strong>{' '}
                    অর্ডারের তথ্য পাওয়া গেছে। আমি খুব শিগগিরই Discord-এ{' '}
                    <span className="font-mono text-violet-300">{receipt.discordUsername}</span>-এর
                    সাথে যোগাযোগ করব।
                  </p>

                  <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-white/[0.08] py-4 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-zinc-400">Total</dt>
                      <dd className="mt-1 font-mono font-semibold text-white tabular-nums">
                        {formatBdt(receipt.totalBdt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-400">50% Advance</dt>
                      <dd className="mt-1 font-mono font-semibold text-violet-300 tabular-nums">
                        {formatBdt(receipt.advanceBdt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-400">TrxID</dt>
                      <dd className="mt-1 font-mono text-xs text-zinc-200">
                        {receipt.trxId || 'Confirm পরে'}
                      </dd>
                    </div>
                  </dl>

                  {receipt.mode === 'preview' && (
                    <p className="mt-4 text-xs leading-relaxed text-amber-300/90">
                      নোট: এই প্রিভিউ মোডে ব্যাকএন্ড/Netlify Forms কানেক্ট করা নেই। দ্রুত কনফার্ম
                      করতে Discord-এ{' '}
                      <span className="font-mono text-amber-200">{CONTACT.discord}</span>-এ মেসেজ
                      করুন।
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="mt-6 rounded-lg border border-white/14 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
                  >
                    Place another order
                  </button>
                </div>
              ) : (
                <form
                  name={NETLIFY_FORM_NAME}
                  method="POST"
                  data-netlify="true"
                  netlify-honeypot="bot-field"
                  onSubmit={handleSubmit}
                  onFocus={markOrderStart}
                  noValidate
                  className="space-y-5"
                >
                  <input type="hidden" name="form-name" value={NETLIFY_FORM_NAME} />
                  <input type="hidden" name="package_name" value={activePackage.name} />
                  <input type="hidden" name="total_bdt" value={String(activePackage.priceBdt)} />
                  <input
                    type="hidden"
                    name="advance_bdt"
                    value={String(activePackage.advanceBdt)}
                  />
                  <div className="hidden" aria-hidden="true">
                    <label>
                      Do not fill this out:
                      <input
                        name="bot-field"
                        value={botField}
                        onChange={(e) => setBotField(e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-name"
                        className="block text-sm font-medium text-zinc-200"
                      >
                        Your name <span className="text-violet-300">*</span>
                      </label>
                      <input
                        id="order-name"
                        name="name"
                        type="text"
                        required
                        maxLength={120}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="আপনার নাম"
                        className="mt-2 w-full rounded-lg border border-white/12 bg-[#09090d] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-violet-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="order-discord"
                        className="block text-sm font-medium text-zinc-200"
                      >
                        Discord username <span className="text-violet-300">*</span>
                      </label>
                      <input
                        id="order-discord"
                        name="discord_username"
                        type="text"
                        required
                        maxLength={80}
                        value={discordUsername}
                        onChange={(e) => setDiscordUsername(e.target.value)}
                        placeholder="e.g. rahim.mc"
                        className="mt-2 w-full rounded-lg border border-white/12 bg-[#09090d] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-email"
                        className="block text-sm font-medium text-zinc-200"
                      >
                        Email <span className="text-xs font-normal text-zinc-500">(optional)</span>
                      </label>
                      <input
                        id="order-email"
                        name="email"
                        type="email"
                        maxLength={160}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-2 w-full rounded-lg border border-white/12 bg-[#09090d] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-violet-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="order-package"
                        className="block text-sm font-medium text-zinc-200"
                      >
                        Select package <span className="text-violet-300">*</span>
                      </label>
                      <select
                        id="order-package"
                        name="package_id"
                        value={selectedPackageId}
                        onChange={(e) => {
                          const next = e.target.value as PackageId;
                          onPackageChange(next);
                        }}
                        className="mt-2 w-full rounded-lg border border-white/12 bg-[#09090d] px-3.5 py-2.5 text-sm text-white transition-colors focus:border-violet-400 focus:outline-none"
                      >
                        {PACKAGES.map((pkg) => (
                          <option key={pkg.id} value={pkg.id} className="bg-[#0d0d14] text-white">
                            {pkg.name} — {formatBdt(pkg.priceBdt)}
                            {pkg.billingSuffix}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Live price summary */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-violet-400/20 bg-violet-500/[0.07] px-4 py-3 text-sm">
                    <span className="text-zinc-300">
                      Selected: <strong className="text-white">{activePackage.name}</strong>
                    </span>
                    <div className="flex items-center gap-5 font-mono tabular-nums">
                      <span className="text-zinc-300">
                        Total:{' '}
                        <strong className="text-white">
                          {formatBdt(activePackage.priceBdt)}
                          {activePackage.billingSuffix}
                        </strong>
                      </span>
                      <span className="text-violet-200">
                        50% Advance: <strong>{formatBdt(activePackage.advanceBdt)}</strong>
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="order-trx"
                      className="block text-sm font-medium text-zinc-200"
                    >
                      bKash TrxID{' '}
                      {!BKASH_NUMBER && (
                        <span className="text-xs font-normal text-zinc-500">
                          (optional until number is shared)
                        </span>
                      )}
                    </label>
                    <input
                      id="order-trx"
                      name="bkash_trx_id"
                      type="text"
                      maxLength={20}
                      value={bkashTrxId}
                      onChange={(e) => setBkashTrxId(e.target.value)}
                      placeholder="e.g. BL98A12XYZ"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#09090d] px-3.5 py-2.5 font-mono text-sm uppercase tracking-wide text-white placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-zinc-500 transition-colors focus:border-violet-400 focus:outline-none"
                    />
                    {!BKASH_NUMBER && (
                      <p className="mt-1.5 text-xs text-zinc-500">
                        বিকাশ নম্বর অর্ডার কনফার্মের সময় জানানো হবে — এখন TrxID ফাঁকা রেখেও অর্ডার
                        পাঠাতে পারবেন।
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="order-message"
                      className="block text-sm font-medium text-zinc-200"
                    >
                      Server details &amp; notes
                    </label>
                    <textarea
                      id="order-message"
                      name="message"
                      rows={4}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="আপনার সার্ভারের নাম, গেমমোড (SMP / Lifesteal / Community), আনুমানিক প্লেয়ার সংখ্যা বা বিশেষ কোনো চাহিদা লিখুন..."
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#09090d] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-violet-400 focus:outline-none"
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="aurora-button inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Submitting order...' : 'Submit Order Request'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
