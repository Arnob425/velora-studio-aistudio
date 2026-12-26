import { useState } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { CONTACT } from '../config';

interface NavbarProps {
  userEmail: string | null;
  isAdmin: boolean;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOrderClick: () => void;
}

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#packages', label: 'Packages' },
  { href: '#work', label: 'Work' },
  { href: '#faq', label: 'FAQ' },
];

export function Navbar({
  userEmail,
  isAdmin,
  onOpenAuth,
  onOpenAdmin,
  onOrderClick,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#09090d]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 transition-colors hover:text-violet-200"
        >
          {CONTACT.brand}
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-white underline-offset-4 hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {userEmail ? 'Account' : 'Login'}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/35 bg-violet-500/12 px-3.5 py-2 text-sm font-medium text-violet-200 transition-colors hover:bg-violet-500/20 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOrderClick}
            className="aurora-button rounded-lg px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-200 transition-colors hover:bg-white/5 md:hidden shrink-0 cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#0d0d14] px-4 py-4 md:hidden animate-velora-in">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth();
              }}
              className="flex-1 min-w-[96px] rounded-lg border border-white/12 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/5 whitespace-nowrap cursor-pointer"
            >
              {userEmail ? 'Account' : 'Login'}
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAdmin();
                }}
                className="flex-1 min-w-[96px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-violet-400/35 bg-violet-500/12 px-4 py-2.5 text-sm font-medium text-violet-200 whitespace-nowrap cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOrderClick();
              }}
              className="aurora-button w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              Order Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
