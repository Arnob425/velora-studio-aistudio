const STEPS = [
  {
    number: '01.',
    title: 'Share your plan & pick a package',
    descBn:
      'অর্ডার ফর্মে আপনার ডিসকর্ড ইউজারনেম, সার্ভারের ধরন (SMP, Lifesteal, Community) আর প্রয়োজনীয় ফিচার লিখে জানান।',
  },
  {
    number: '02.',
    title: 'Confirm with 50% bKash advance',
    descBn:
      'অর্ডার কনফার্ম হলে ৫০% অ্যাডভান্স বিকাশে Send Money করে ট্রানজেকশন আইডি (TrxID) দিয়ে বুকিং নিশ্চিত করুন।',
  },
  {
    number: '03.',
    title: 'Build, optimize & secure',
    descBn:
      'চ্যানেল, রোল, পারমিশন, Minecraft প্লাগইন এবং Wick অ্যান্টি-নিউক সেটআপ করে আমি নিজে সব টেস্ট করি।',
  },
  {
    number: '04.',
    title: 'Review, handover & launch',
    descBn:
      'ডিসকর্ডে লাইভ ওয়াকথ্রু দেখে ফাইনাল পেমেন্ট সম্পন্ন হলে পূর্ণ অ্যাডমিন অ্যাক্সেস ও মালিকানা বুঝিয়ে দেওয়া হয়।',
  },
];

export function Process() {
  return (
    <section id="process" className="border-t border-white/[0.07] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-violet-300">Process</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            From blank server to launch in four simple steps.
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            কোনো জটিল প্রক্রিয়া নেই — প্রতিটি ধাপেই ডিসকর্ডে আপডেট পাবেন।
          </p>
        </div>

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col border-t border-white/[0.12] pt-5 transition-colors hover:border-violet-400/50"
            >
              <span className="font-mono text-xs text-violet-300 tabular-nums">{step.number}</span>
              <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-white">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{step.descBn}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
