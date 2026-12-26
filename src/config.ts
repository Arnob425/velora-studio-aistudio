import type { OrderStatus, PackageItem } from './types';

/**
 * Runtime configuration constants.
 * Leave BKASH_NUMBER empty until you are ready to display it publicly.
 * Leave SUPABASE_URL and SUPABASE_ANON_KEY empty to use Netlify Forms fallback
 * and show the Bengali "setup হচ্ছে" notice on Login.
 */
export const BKASH_NUMBER =
  (import.meta.env.VITE_BKASH_NUMBER as string | undefined)?.trim() || '+8801891669706';
export const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  'https://ukgpzognypxstjcxpnzl.supabase.co';
export const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  'sb_publishable_KcoHBLVbxfS7dYsA5zckqw_L9xVbtTy';

export const NETLIFY_FORM_NAME = 'server-setup-order';

export const CONTACT = {
  brand: 'Velora Studio',
  fullBrand: 'Velora Studio by Arnob',
  owner: 'Arnob',
  discord: 'arnob.exe__',
  instagramHandle: '@arnob.exe_',
  instagramUrl: 'https://instagram.com/arnob.exe_',
} as const;

export const PACKAGES: PackageItem[] = [
  {
    id: 'discord-setup',
    name: 'Discord Setup',
    taglineBn: 'নতুন বা রিব্র্যান্ড কমিউনিটির জন্য পরিষ্কার, সুরক্ষিত ডিসকর্ড স্ট্রাকচার।',
    priceBdt: 499,
    advanceBdt: 250,
    billingSuffix: '',
    delivery: '24–48h delivery',
    features: [
      'Categories, text & voice channels organized cleanly',
      'Role hierarchy with strict permission auditing',
      'Welcome, rules, verification & reaction-role flows',
      'Ticket bot & moderation logs ready to use',
      'Wick anti-nuke baseline setup & raid protection',
    ],
  },
  {
    id: 'minecraft-setup',
    name: 'Minecraft Setup',
    taglineBn: 'ল্যাগ-ফ্রি Paper/Purpur সার্ভার, র‍্যাংক আর প্রোটেকশনসহ খেলার জন্য প্রস্তুত।',
    priceBdt: 999,
    advanceBdt: 500,
    billingSuffix: '',
    delivery: '48–72h delivery',
    features: [
      'Optimized Paper / Purpur core configuration',
      'LuckPerms ranks, prefixes & balanced permissions',
      'Essential SMP / Lifesteal / Lobby plugin setup',
      'Basic anti-cheat, grief protection & spawn setup',
      'Automated backup schedule & crash tuning',
    ],
  },
  {
    id: 'full-launch-bundle',
    name: 'Full Launch Bundle',
    taglineBn: 'একসাথে সম্পূর্ণ Minecraft + Discord লঞ্চ প্যাকেজ — সবচেয়ে সেরা ভ্যালু।',
    priceBdt: 1999,
    advanceBdt: 1000,
    billingSuffix: '',
    delivery: '48–72h priority',
    highlighted: true,
    highlightLabel: 'Best value',
    features: [
      'Everything in Discord Setup + Minecraft Setup',
      'Cross-link bridge (Discord ↔ Minecraft chat & roles)',
      'Custom announcement templates & launch checklist',
      'Full Wick anti-nuke hardening & staff permissions',
      '7 days post-launch tweak & bug-fix support',
    ],
  },
  {
    id: 'monthly-care',
    name: 'Monthly Care',
    taglineBn: 'লঞ্চের পরও সার্ভার স্মুথ রাখতে মাসিক মেইনটেন্যান্স আর সাপোর্ট।',
    priceBdt: 499,
    advanceBdt: 250,
    billingSuffix: '/month',
    delivery: 'Ongoing care',
    features: [
      'Plugin & core version updates without downtime',
      'Weekly backup verification & health checks',
      'Discord channel, role & automod adjustments',
      'Event & giveaway room prep on request',
      'Priority Bangla & English support via Discord',
    ],
  },
];

export const ORDER_STATUSES: { value: OrderStatus; label: string; toneClass: string }[] = [
  {
    value: 'pending',
    label: 'Pending',
    toneClass: 'text-amber-300 bg-amber-500/10 border-amber-400/25',
  },
  {
    value: 'confirmed',
    label: 'Confirmed',
    toneClass: 'text-sky-300 bg-sky-500/10 border-sky-400/25',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    toneClass: 'text-violet-300 bg-violet-500/10 border-violet-400/25',
  },
  {
    value: 'done',
    label: 'Done',
    toneClass: 'text-teal-300 bg-teal-500/10 border-teal-400/25',
  },
  {
    value: 'cancelled',
    label: 'Cancelled',
    toneClass: 'text-rose-300 bg-rose-500/10 border-rose-400/25',
  },
];

export function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}
