import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

interface HeroProps {
  onOrderClick: () => void;
}

const HERO_IMAGE = '/src/assets/images/velora_hero_aurora_1798271782699.jpg';

const CHECKLIST_TABS = {
  discord: {
    label: 'Discord Build',
    subtitleBn: 'অ্যান্টি-নিউক, রোল হায়ারার্কি ও কমিউনিটি ফ্লো প্রস্তুত',
    items: [
      { title: 'Categories & channels structured', detail: 'Info, chat, voice, staff & logs' },
      { title: 'Roles & permissions audited', detail: 'No accidental @everyone leaks' },
      { title: 'Verification & onboarding flow', detail: 'Rules gate, welcome & self-roles' },
      { title: 'Ticket & moderation logging', detail: 'Clean staff workflow ready' },
      { title: 'Wick anti-nuke baseline armed', detail: 'Anti-raid, limits & panic rules' },
    ],
  },
  minecraft: {
    label: 'Minecraft Build',
    subtitleBn: 'ল্যাগ-ফ্রি কোর টিউনিং, প্লাগইন ও সিকিউরিটি কনফিগ',
    items: [
      { title: 'Paper / Purpur core tuned', detail: 'Optimized TPS for BD players' },
      { title: 'LuckPerms rank system', detail: 'Staff, VIP & member prefixes' },
      { title: 'Essential plugins configured', detail: 'SMP, lobby, economy or lifesteal' },
      { title: 'Grief & anti-cheat baseline', detail: 'Claim rules & exploit patches' },
      { title: 'Scheduled backup & restart', detail: 'Zero-drama recovery setup' },
    ],
  },
} as const;

type TabKey = keyof typeof CHECKLIST_TABS;

export function Hero({ onOrderClick }: HeroProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('discord');
  const [imageFailed, setImageFailed] = useState(false);

  const currentChecklist = CHECKLIST_TABS[activeTab];

  return (
    <section id="top" className="relative overflow-hidden border-b border-white/[0.07]">
      {/* Atmospheric background layer */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {!imageFailed && (
          <img
            src={HERO_IMAGE}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-center opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090d]/70 via-[#09090d]/85 to-[#09090d]" />
        <div
          className="absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              'radial-gradient(60% 70% at 22% 10%, rgba(139, 92, 246, 0.22), transparent 68%), radial-gradient(45% 60% at 85% 15%, rgba(45, 212, 191, 0.10), transparent 70%)',
          }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial headline block */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-sm font-medium text-violet-300 tracking-wide">
              Velora Studio by Arnob · Bangladesh
            </p>

            <h1
              className="mt-4 font-display text-[clamp(2.35rem,4.6vw,3.9rem)] font-bold leading-[1.06] tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Your Minecraft + Discord server,{' '}
              <span className="aurora-text">launch-ready.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-[17px]">
              বাংলাদেশের গেমিং কমিউনিটির জন্য প্রফেশনাল Minecraft ও Discord সার্ভার সেটআপ।
              চ্যানেল, রোল, পারমিশন, প্লাগইন আর Wick অ্যান্টি-নিউক — সবকিছু একদম গুছিয়ে তৈরি
              করে দিই, যেন আপনি শুধু কমিউনিটি আর গেমপ্লেতে ফোকাস করতে পারেন।
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOrderClick}
                className="aurora-button inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Order a Setup</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href="#packages"
                className="inline-flex items-center justify-center rounded-lg border border-white/14 bg-white/[0.03] px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-violet-400/40 hover:bg-white/[0.06] hover:text-white whitespace-nowrap shrink-0"
              >
                View Packages
              </a>
            </div>

            <p className="mt-5 text-xs text-zinc-400">
              50% advance via bKash · Direct handover on Discord · Bangla &amp; English support
            </p>
          </div>

          {/* Right interactive Launch Checklist Panel */}
          <div className="flex flex-col lg:col-span-5">
            <div className="velora-surface flex h-full flex-col rounded-xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-white">
                    Launch Checklist
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">{currentChecklist.subtitleBn}</p>
                </div>

                <div
                  role="tablist"
                  aria-label="Checklist view"
                  className="inline-flex rounded-lg bg-[#09090d] p-1 border border-white/[0.07] shrink-0"
                >
                  {(Object.keys(CHECKLIST_TABS) as TabKey[]).map((key) => {
                    const active = activeTab === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(key)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-violet-500/20 text-violet-200'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {key === 'discord' ? 'Discord' : 'Minecraft'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <ul className="mt-4 flex-1 space-y-3.5">
                {currentChecklist.items.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-500/15 text-violet-300">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-100 leading-snug">
                        {item.title}
                      </p>
                      <p className="text-xs text-zinc-400 leading-snug mt-0.5">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-xs text-zinc-400">
                <span>Handover tested before delivery</span>
                <span className="font-mono text-teal-300 tabular-nums">5/5 ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width stats strip immediately below hero split */}
        <dl className="mt-12 grid grid-cols-1 divide-y divide-white/[0.08] border-y border-white/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-5 sm:pr-8">
            <dt className="text-xs text-zinc-400">Channels in recent build</dt>
            <dd className="mt-1.5 font-display text-3xl font-semibold text-white tabular-nums">
              48
            </dd>
          </div>
          <div className="py-5 sm:px-8">
            <dt className="text-xs text-zinc-400">Roles configured</dt>
            <dd className="mt-1.5 font-display text-3xl font-semibold text-white tabular-nums">
              47
            </dd>
          </div>
          <div className="py-5 sm:pl-8">
            <dt className="text-xs text-zinc-400">Typical delivery window</dt>
            <dd className="mt-1.5 font-display text-3xl font-semibold text-white tabular-nums">
              24–72h
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
