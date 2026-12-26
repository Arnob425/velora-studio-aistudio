import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { PACKAGES, formatBdt } from '../config';
import { trackEvent } from '../lib/tracking';
import type { PackageId } from '../types';

interface PackagesProps {
  selectedPackageId: PackageId;
  onSelectPackage: (id: PackageId) => void;
}

export function Packages({ selectedPackageId, onSelectPackage }: PackagesProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackedViewRef = useRef(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (trackedViewRef.current) return;
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          trackedViewRef.current = true;
          trackEvent('package_view', { metadata: { section: 'packages' } });
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleChoose = (id: PackageId, name: string) => {
    trackEvent('package_click', {
      packageId: id,
      metadata: { package_name: name },
    });
    onSelectPackage(id);
  };

  return (
    <section
      id="packages"
      ref={sectionRef}
      className="border-t border-white/[0.07] bg-[#0c0c12] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-violet-300">Packages</p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Clear pricing for BD gaming communities.
            </h2>
            <p className="mt-3 text-base text-zinc-400">
              সব প্যাকেজেই কোনো হিডেন চার্জ নেই। অর্ডার কনফার্ম করতে মাত্র ৫০% অ্যাডভান্স বিকাশে
              পাঠালেই কাজ শুরু হয়ে যাবে।
            </p>
          </div>
          <p className="text-xs text-zinc-400 whitespace-nowrap shrink-0">
            Currency: BDT (৳) · 50% advance to start
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGES.map((pkg) => {
            const isSelected = selectedPackageId === pkg.id;
            const isBest = Boolean(pkg.highlighted);

            return (
              <div
                key={pkg.id}
                className={`relative flex flex-col rounded-xl p-6 transition-colors ${
                  isBest
                    ? 'bg-[#151423] border border-violet-400/40'
                    : 'velora-surface hover:border-white/15'
                }`}
              >
                {isBest && (
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] rounded-t-xl"
                    style={{
                      backgroundImage:
                        'linear-gradient(90deg, transparent, #a78bfa, #5eead4, transparent)',
                    }}
                    aria-hidden="true"
                  />
                )}

                <div className="min-h-[20px] flex items-center justify-between gap-2 text-xs">
                  <span className={isBest ? 'font-semibold text-teal-300' : 'text-zinc-400'}>
                    {isBest ? pkg.highlightLabel : pkg.delivery}
                  </span>
                  {isBest && <span className="text-zinc-400">{pkg.delivery}</span>}
                </div>

                <h3 className="mt-2 font-display text-xl font-semibold text-white">{pkg.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{pkg.taglineBn}</p>

                <div className="mt-6 border-y border-white/[0.08] py-4">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-3xl font-bold text-white tabular-nums">
                      {formatBdt(pkg.priceBdt)}
                    </span>
                    {pkg.billingSuffix && (
                      <span className="text-sm text-zinc-400">{pkg.billingSuffix}</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-violet-300 tabular-nums">
                    50% advance: {formatBdt(pkg.advanceBdt)}
                  </p>
                </div>

                <ul className="mt-5 flex-1 space-y-2.5 text-xs leading-relaxed text-zinc-300">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-300"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleChoose(pkg.id, pkg.name)}
                  className={`mt-6 w-full rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isBest
                      ? 'aurora-button text-white'
                      : isSelected
                        ? 'border border-violet-400/50 bg-violet-500/20 text-white'
                        : 'border border-white/12 bg-white/[0.04] text-zinc-100 hover:bg-white/[0.08] hover:border-white/20'
                  }`}
                >
                  {isSelected ? 'Selected — Order' : 'Select Package'}
                </button>
              </div>
            );
          })}
        </div>

        {/* 50% advance note */}
        <div className="mt-8 flex flex-col gap-2 rounded-xl border border-white/[0.08] bg-[#101017] px-5 py-4 text-sm text-zinc-300 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong className="font-semibold text-white">50% advance booking:</strong> কাজ শুরুর আগে
            মোট মূল্যের ৫০% বিকাশে অ্যাডভান্স নেওয়া হয়। বাকি ৫০% কাজ ডেলিভারি দেখে সন্তুষ্ট হওয়ার
            পর পরিশোধ করবেন।
          </p>
          <a
            href="#order"
            className="text-sm font-medium text-violet-300 transition-colors hover:text-violet-200 whitespace-nowrap shrink-0"
          >
            Go to payment details
          </a>
        </div>
      </div>
    </section>
  );
}
