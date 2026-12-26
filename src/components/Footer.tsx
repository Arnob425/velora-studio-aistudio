import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { CONTACT } from '../config';

export function Footer() {
  const [copiedDiscord, setCopiedDiscord] = useState(false);

  const handleCopyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.discord);
      setCopiedDiscord(true);
      window.setTimeout(() => setCopiedDiscord(false), 2000);
    } catch {
      setCopiedDiscord(false);
    }
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#09090d]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <a
              href="#top"
              className="font-display text-lg font-semibold tracking-tight text-white"
            >
              {CONTACT.fullBrand}
            </a>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-zinc-400">
              বাংলাদেশের গেমিং কমিউনিটির জন্য পরিষ্কার, নিরাপদ ও লঞ্চ-রেডি Minecraft এবং Discord
              সার্ভার সেটআপ স্টুডিও।
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-medium text-zinc-400">Navigation</h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-300">
              <li>
                <a href="#services" className="transition-colors hover:text-white">
                  Services
                </a>
              </li>
              <li>
                <a href="#packages" className="transition-colors hover:text-white">
                  Packages
                </a>
              </li>
              <li>
                <a href="#work" className="transition-colors hover:text-white">
                  Recent Work
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-white">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#order" className="transition-colors hover:text-white">
                  Order
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-medium text-zinc-400">Direct Contact</h3>
            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#101017] px-3.5 py-2.5">
                <div className="min-w-0">
                  <span className="block text-xs text-zinc-400">Discord</span>
                  <span className="block font-mono text-sm text-white truncate">
                    {CONTACT.discord}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyDiscord}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/12 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedDiscord ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#101017] px-3.5 py-2.5 transition-colors hover:border-violet-400/35"
              >
                <div>
                  <span className="block text-xs text-zinc-400">Instagram</span>
                  <span className="block font-mono text-sm text-white">
                    {CONTACT.instagramHandle}
                  </span>
                </div>
                <ExternalLink className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/[0.07] pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Velora Studio by Arnob. All rights reserved.</p>
          <p>Made for Bangladeshi gaming communities.</p>
        </div>
      </div>
    </footer>
  );
}
