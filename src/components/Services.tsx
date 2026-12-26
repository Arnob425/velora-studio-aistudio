export function Services() {
  return (
    <section id="services" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-violet-300">Services</p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Built clean from day one, easy for your staff to run.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-400">
            কোনো অগোছালো টেমপ্লেট কপি নয় — আপনার কমিউনিটির সাইজ, গেমমোড আর স্টাফ টিম অনুযায়ী
            প্রতিটি সার্ভার কাস্টমাইজ করে তৈরি করা হয়।
          </p>
        </div>

        {/* Asymmetric bento layout */}
        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <article className="velora-surface flex flex-col justify-between rounded-xl p-6 sm:p-8 lg:col-span-7">
            <div>
              <span className="font-mono text-xs text-violet-300 tabular-nums">01.</span>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                Discord Server Setup
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                একটা নতুন বা পুরনো ডিসকর্ড সার্ভারকে পরিষ্কার স্ট্রাকচার, ভেরিফিকেশন, টিকেট সিস্টেম
                ও Wick অ্যান্টি-নিউক সিকিউরিটি দিয়ে সাজিয়ে দেওয়া হয় — রেইড বা পারমিশন লিকের
                চিন্তা ছাড়াই।
              </p>
            </div>

            <div className="mt-8 grid gap-4 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
              <div>
                <h4 className="text-sm font-semibold text-zinc-100">Architecture &amp; Roles</h4>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Balanced categories, staff tiers, color hierarchy, and channel-level permission
                  matrix verified one by one.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-zinc-100">Wick Anti-Nuke Security</h4>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Action limits, quarantine rules, anti-raid verification, and clean mod-log
                  channels to protect your server.
                </p>
              </div>
            </div>
          </article>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <article className="velora-surface flex-1 rounded-xl p-6 sm:p-7">
              <span className="font-mono text-xs text-violet-300 tabular-nums">02.</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">
                Minecraft Server Setup
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                SMP, Lifesteal, Skyblock বা Lobby — Paper/Purpur কোর অপ্টিমাইজেশন, LuckPerms
                র‍্যাংক, প্রয়োজনীয় প্লাগইন ও অ্যান্টি-চিটের বেসলাইন কনফিগারেশন।
              </p>
              <p className="mt-4 text-xs text-zinc-400">
                Paper / Purpur · LuckPerms · Grief prevention · Scheduled backups
              </p>
            </article>

            <article className="velora-surface flex-1 rounded-xl p-6 sm:p-7">
              <span className="font-mono text-xs text-teal-300 tabular-nums">03.</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">Monthly Care</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                লঞ্চের পরও ঝামেলাহীন থাকতে প্লাগইন আপডেট, ব্যাকআপ চেক, নতুন ইভেন্ট রুম আর
                যেকোনো ছোট-বড় ফিক্সের জন্য মাসিক সাপোর্ট।
              </p>
              <p className="mt-4 text-xs text-zinc-400">
                Updates · Backup audits · Event setup · Priority Bangla support
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
