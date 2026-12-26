import { useState } from 'react';
import { ChevronRight, Shield, X } from 'lucide-react';

const BANGLAVERSE_IMAGE = '/src/assets/images/work_banglaverse_1798271784459.jpg';
const SOLARNODE_IMAGE = '/src/assets/images/work_solarnode_1798271782246.jpg';

const SOLARNODE_CATEGORIES = [
  { name: 'Information & Onboarding', channels: 5 },
  { name: 'Announcements & Updates', channels: 4 },
  { name: 'Status & Maintenance', channels: 3 },
  { name: 'Community Lounge', channels: 5 },
  { name: 'Media & Showcase', channels: 3 },
  { name: 'Client Support & Tickets', channels: 4 },
  { name: 'Billing & Pre-Sales', channels: 3 },
  { name: 'Knowledge Base & Guides', channels: 4 },
  { name: 'Minecraft & Panel Help', channels: 4 },
  { name: 'Events & Giveaways', channels: 3 },
  { name: 'Voice Lounges', channels: 4 },
  { name: 'Staff Workspace', channels: 3 },
  { name: 'Moderation & Wick Logs', channels: 3 },
];

export function RecentWork() {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [blueprintOpen, setBlueprintOpen] = useState(false);

  return (
    <section
      id="work"
      className="border-t border-white/[0.07] bg-[#0c0c12] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-violet-300">Recent Work</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Real structures built for active communities.
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            সাম্প্রতিক দুটি বিল্ডের সংক্ষিপ্ত নমুনা — ক্লিন নেভিগেশন, পরিষ্কার পারমিশন আর নির্ভরযোগ্য
            সিকিউরিটির উদাহরণ।
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Banglaverse community */}
          <article className="velora-surface group flex flex-col overflow-hidden rounded-xl">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-indigo-950 via-[#11111c] to-teal-950/60">
              {!imgErrors.banglaverse && (
                <img
                  src={BANGLAVERSE_IMAGE}
                  alt="Atmospheric voxel community hub illustration for Banglaverse"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((prev) => ({ ...prev, banglaverse: true }))}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101017] via-[#101017]/25 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center gap-2 text-xs text-zinc-200">
                <span>Community Setup</span>
                <span aria-hidden="true">·</span>
                <span>Bangladeshi Gaming Hub</span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <h3 className="font-display text-2xl font-semibold text-white">
                Banglaverse Community
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                বাংলাদেশি প্লেয়ারদের জন্য তৈরি মাল্টি-গেম ও Minecraft কমিউনিটি সার্ভার। বাংলা ও
                ইংরেজি উভয় ভাষার মেম্বারদের জন্য সহজ অনবোর্ডিং, সেলফ-রোল, ইভেন্ট এরিয়া এবং
                অ্যাক্টিভ ভয়েস লাউঞ্জ সাজিয়ে দেওয়া হয়েছে।
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-5 text-xs">
                <div>
                  <span className="block text-zinc-400">Focus</span>
                  <span className="mt-1 block font-medium text-zinc-100">Onboarding &amp; Events</span>
                </div>
                <div>
                  <span className="block text-zinc-400">Language</span>
                  <span className="mt-1 block font-medium text-zinc-100">Bangla + English</span>
                </div>
                <div>
                  <span className="block text-zinc-400">Moderation</span>
                  <span className="mt-1 block font-medium text-zinc-100">Staff-tiered</span>
                </div>
              </div>
            </div>
          </article>

          {/* SolarNode Hosting template */}
          <article className="velora-surface group flex flex-col overflow-hidden rounded-xl">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-violet-950 via-[#10101c] to-slate-950">
              {!imgErrors.solarnode && (
                <img
                  src={SOLARNODE_IMAGE}
                  alt="Minimal obsidian glass node structure representing SolarNode Hosting template"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((prev) => ({ ...prev, solarnode: true }))}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101017] via-[#101017]/25 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center gap-2 text-xs text-zinc-200">
                <span>Hosting Template</span>
                <span aria-hidden="true">·</span>
                <span>Wick Anti-Nuke Hardened</span>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-2xl font-semibold text-white">
                  SolarNode Hosting Template
                </h3>
                <Shield className="mt-1 h-5 w-5 shrink-0 text-violet-300" aria-hidden="true" />
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                হোস্টিং সার্ভিস ও টেকনিক্যাল কমিউনিটির জন্য সম্পূর্ণ প্রোডাকশন-রেডি ডিসকর্ড টেমপ্লেট।
                ক্লায়েন্ট টিকেট, বিলিং সাপোর্ট, নলেজ বেস এবং Wick অ্যান্টি-নিউক প্রোটেকশন আলাদা
                সিকিউরিটি লেয়ারে সাজানো।
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-5 text-xs">
                <div>
                  <span className="block text-zinc-400">Categories</span>
                  <span className="mt-1 block font-mono text-base font-semibold text-white tabular-nums">
                    13
                  </span>
                </div>
                <div>
                  <span className="block text-zinc-400">Channels</span>
                  <span className="mt-1 block font-mono text-base font-semibold text-white tabular-nums">
                    48
                  </span>
                </div>
                <div>
                  <span className="block text-zinc-400">Roles</span>
                  <span className="mt-1 block font-mono text-base font-semibold text-white tabular-nums">
                    47
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBlueprintOpen(true)}
                className="mt-5 inline-flex items-center gap-1 self-start text-sm font-medium text-violet-300 transition-colors hover:text-violet-200 cursor-pointer"
              >
                <span>Inspect 13-category blueprint</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>

      {/* Interactive SolarNode Blueprint Modal */}
      {blueprintOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="solarnode-blueprint-title"
          onClick={() => setBlueprintOpen(false)}
        >
          <div
            className="velora-surface-elevated relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-xl p-6 animate-velora-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <h3
                  id="solarnode-blueprint-title"
                  className="font-display text-xl font-semibold text-white"
                >
                  SolarNode Hosting Blueprint
                </h3>
                <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                  13 categories · 48 channels · 47 roles · Wick anti-nuke configured
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBlueprintOpen(false)}
                aria-label="Close blueprint"
                className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ul className="mt-4 divide-y divide-white/[0.06]">
              {SOLARNODE_CATEGORIES.map((cat, idx) => (
                <li key={cat.name} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-zinc-200">
                    <span className="mr-2 font-mono text-xs text-violet-300 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    {cat.name}
                  </span>
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">
                    {cat.channels} ch
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs text-zinc-400">
              <span>Wick anti-nuke: anti-ban, anti-kick, webhook &amp; channel guards active</span>
              <span className="font-mono text-teal-300 tabular-nums">Total: 48</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
