import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'Do I need to pay the full amount before work starts?',
    a: 'না, শুরুতে পুরো টাকা দিতে হবে না। অর্ডার কনফার্ম করার জন্য মোট মূল্যের ৫০% বিকাশে অ্যাডভান্স নেওয়া হয়। বাকি ৫০% কাজ শেষ হলে ডিসকর্ডে লাইভ রিভিউ দেখে সন্তুষ্ট হওয়ার পর পরিশোধ করবেন।',
  },
  {
    q: 'How long does delivery usually take?',
    a: 'Discord Setup সাধারণত ২৪–৪৮ ঘণ্টার মধ্যে এবং Minecraft Setup বা Full Launch Bundle ৪৮–৭২ ঘণ্টার মধ্যে ডেলিভারি দেওয়া হয়। অতিরিক্ত কাস্টম ফিচার থাকলে অর্ডারের আগেই সময় জানিয়ে দেওয়া হবে।',
  },
  {
    q: 'Does hosting come included with Minecraft Setup?',
    a: 'না, হোস্টিং আলাদাভাবে আপনার নিতে হবে (যেকোনো Pterodactyl/VPS হোস্ট হলেই হবে)। তবে আপনার বর্তমান হোস্টিংয়ে পুরো সেটআপ, অপ্টিমাইজেশন ও ব্যাকআপ কনফিগার করে দেওয়া হবে।',
  },
  {
    q: 'What is Wick anti-nuke protection?',
    a: 'Wick একটি পাওয়ারফুল ডিসকর্ড সিকিউরিটি বট, যা হঠাৎ রেইড, ম্যাস ব্যান/কিক, চ্যানেল বা রোল ডিলিট করার চেষ্টা থেকে সার্ভারকে রক্ষা করে। আমরা আপনার স্টাফ রোল অনুযায়ী নিরাপদ লিমিট ও কোয়ারেন্টাইন রুল সেট করে দিই।',
  },
  {
    q: 'Can I request small changes after delivery?',
    a: 'অবশ্যই। ডেলিভারির পর ছোটখাটো টেক্সট, কালার বা পারমিশন অ্যাডজাস্টমেন্ট বিনা খরচে করে দেওয়া হয়। Full Launch Bundle-এ থাকছে লঞ্চের পর ৭ দিনের ফ্রি বাগ-ফিক্স ও টুইক সাপোর্ট।',
  },
  {
    q: 'What happens if I do not have the bKash number yet?',
    a: 'চিন্তার কিছু নেই। অর্ডার ফর্ম সাবমিট করার সময় TrxID না থাকলেও পাঠাতে পারবেন। ডিসকর্ডে অর্ডার কনফার্ম করার সময় বিকাশ Send Money নম্বর জানিয়ে দেওয়া হবে।',
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-white/[0.07] py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-medium text-violet-300">FAQ</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Common questions before you order.
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            পেমেন্ট, ডেলিভারি আর সিকিউরিটি নিয়ে যে প্রশ্নগুলো সবচেয়ে বেশি আসে।
          </p>
        </div>

        <div className="mt-12 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-violet-200 cursor-pointer"
                >
                  <span className="font-display text-base font-medium text-white sm:text-lg">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-violet-300' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 pr-8 text-sm leading-relaxed text-zinc-300 animate-velora-in">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
