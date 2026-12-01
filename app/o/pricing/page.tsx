"use client";

import { useState } from "react";
import Link from "next/link";
import Nav from "@/components/website/Nav";
import Footer from "@/components/website/Footer";
import { getPlans, type BillingFrequency } from "@/lib/plans";
import { useLocale } from "@/contexts/LocaleContext";
import { IS_FULLY_FREE } from "@/lib/features";

const FAQS = [
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel from your dashboard at any time. You keep access until the end of your billing period — no questions asked.",
  },
  {
    q: "What happens to my link if I cancel?",
    a: "Your kloot.io link stays live until your billing period ends. After that it goes inactive — but all your data is preserved, so reactivating is instant.",
  },
  {
    q: "Do you charge GST?",
    a: "Yes, 18% GST is included in the price shown. A proper GST invoice is generated for every payment.",
  },
  {
    q: "Can I switch between monthly and yearly?",
    a: "Yes. You can switch billing frequency anytime from the Plans & Billing page. The change takes effect at the start of your next billing cycle.",
  },
];

const FREE_FAQS = [
  {
    q: "Is Kloot really free?",
    a: "Yes. Every feature, including all themes, dark mode and the work with me button, is free for every creator.",
  },
  {
    q: "Do I need a credit card?",
    a: "No. Sign up with your email, connect Instagram and your media kit is live. No payment details needed.",
  },
];

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
      <path d="M3 8L6.5 11.5L13 5" stroke="#ff7350" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Shown while IS_FULLY_FREE is on. The paid pricing page below stays intact. */
function FreePricingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { country } = useLocale();
  const allPlans = getPlans(country);
  // Every feature from every plan, minus the "Everything in free" line
  const features = Array.from(
    new Set(allPlans.flatMap((p) => p.features).filter((f) => !/^everything in/i.test(f))),
  ).filter((f) => !/^1 theme/i.test(f));

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Nav />

      <main className="pt-32 pb-20 px-4">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4">
            Kloot is free
          </h1>
          <p className="text-gray-500 text-lg">
            Every feature, for every creator. No credit card, no catch.
          </p>
        </div>

        <div className="max-w-md mx-auto bg-white rounded-3xl border border-gray-200 p-8 flex flex-col gap-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">Everything included</h2>
            <p className="text-sm text-gray-400">All features unlocked from day one.</p>
          </div>
          <div>
            <span className="text-5xl font-black text-gray-900">Free</span>
            <p className="text-sm text-gray-400 mt-1">No credit card required</p>
          </div>
          <ul className="space-y-3">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
                <CheckIcon />
                {f}
              </li>
            ))}
          </ul>
          <Link
            href="/app/onboarding"
            className="block w-full bg-primary hover:bg-primary-hover text-white text-sm font-semibold text-center py-3 rounded-xl transition-colors"
          >
            Get started free
          </Link>
        </div>

        <div className="max-w-2xl mx-auto mt-20">
          <h2 className="text-2xl font-black text-gray-900 text-center mb-8">
            Frequently asked questions
          </h2>
          <div className="flex flex-col divide-y divide-gray-100">
            {FREE_FAQS.map((faq, i) => (
              <div key={i} className="py-4">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-gray-900">{faq.q}</span>
                  <svg
                    width="16" height="16" viewBox="0 0 16 16" fill="none"
                    className={`shrink-0 text-gray-400 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`}
                  >
                    <path d="M3 6L8 11L13 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {openFaq === i && (
                  <p className="mt-3 text-sm text-gray-500 leading-relaxed">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function PricingPage() {
  return IS_FULLY_FREE ? <FreePricingPage /> : <PaidPricingPage />;
}

function PaidPricingPage() {
  const [billing, setBilling] = useState<BillingFrequency>("yearly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { country } = useLocale();
  const allPlans = getPlans(country);
  const freePlan = allPlans.find((p) => p.isFree) ?? null;
  const paidPlans = allPlans.filter((p) => !p.isFree);
  const discountPct = paidPlans[0]?.billingOptions.find((b) => b.frequency === "yearly")?.discountPct ?? 15;
  const symbol = paidPlans[0]?.currency === "INR" ? "₹" : "$";

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <Nav />

      <main className="pt-32 pb-20 px-4">
        {/* Header */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-gray-500 text-lg">
            One plan. Everything included. Cancel anytime.
          </p>
        </div>

        {/* Billing toggle */}
        <div className="flex justify-center mb-10">
          <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-1">
            <button
              onClick={() => setBilling("monthly")}
              className={`cursor-pointer px-5 py-2 text-sm font-semibold rounded-lg transition-all ${billing === "monthly" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBilling("yearly")}
              className={`cursor-pointer flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-lg transition-all ${billing === "yearly" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400"}`}
            >
              Yearly
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${billing === "yearly" ? "bg-primary/10 text-primary" : "bg-gray-200 text-gray-400"}`}>
                Save {discountPct}%
              </span>
            </button>
          </div>
        </div>

        {/* Plan cards */}
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-4 justify-center">
          {/* Free plan card */}
          {freePlan && (
            <div className="bg-gray-50 rounded-3xl border border-gray-200 p-8 flex flex-col gap-6 shadow-sm sm:flex-1">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-1">{freePlan.name}</h2>
                <p className="text-sm text-gray-400">{freePlan.description}</p>
              </div>
              <div>
                <div className="flex items-end gap-2 mb-1">
                  <span className="text-5xl font-black text-gray-900">{symbol}0</span>
                  <span className="text-lg text-gray-400 mb-2">/month</span>
                </div>
                <p className="text-sm text-gray-400">No credit card required</p>
              </div>
              <ul className="space-y-3">
                {freePlan.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-gray-600">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
                      <path d="M3 8L6.5 11.5L13 5" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="/app/onboarding"
                className="block w-full border border-gray-200 text-gray-500 text-sm font-semibold text-center py-3 rounded-xl transition-colors hover:border-gray-400"
              >
                Start free
              </a>
            </div>
          )}

          {/* Paid plan cards */}
          {paidPlans.map((plan) => {
            const billingOption = plan.billingOptions.find((b) => b.frequency === billing);
            if (!billingOption) return null;
            const symbol = plan.currency === "INR" ? "₹" : "$";
            return (
              <div
                key={plan.id}
                className="bg-white rounded-3xl border border-gray-200 p-8 flex flex-col gap-6 shadow-sm sm:flex-1"
              >
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-1">{plan.name}</h2>
                  <p className="text-sm text-gray-400">{plan.description}</p>
                </div>

                <div>
                  <div className="flex items-end gap-2 mb-1">
                    <span className="text-5xl font-black text-gray-900">
                      {symbol}{billingOption.effectiveMonthlyAmount}
                    </span>
                    <span className="text-lg text-gray-400 mb-2">/month</span>
                    {billing === "yearly" && billingOption.originalMonthlyAmount && (
                      <span className="text-lg text-gray-300 line-through mb-2">
                        {symbol}{billingOption.originalMonthlyAmount}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400">{billingOption.billingLabel}</p>
                  {billing === "yearly" && billingOption.savingsNote && (
                    <div className="mt-2 inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-semibold px-2.5 py-1 rounded-lg">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="shrink-0">
                        <path d="M8 2l1.5 3 3.5.5-2.5 2.5.5 3.5L8 10l-3 1.5.5-3.5L3 5.5l3.5-.5L8 2z" fill="currentColor" />
                      </svg>
                      {billingOption.savingsNote}
                    </div>
                  )}
                </div>

                <ul className="space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
                        <path d="M3 8L6.5 11.5L13 5" stroke="#ff7350" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>

                <a
                  href="/app/onboarding"
                  className="block w-full bg-primary hover:bg-primary-hover text-white text-sm font-semibold text-center py-3 rounded-xl transition-colors"
                >
                  Get started
                </a>
              </div>
            );
          })}
        </div>

        {/* FAQs */}
        <div className="max-w-2xl mx-auto mt-20">
          <h2 className="text-2xl font-black text-gray-900 text-center mb-8">
            Frequently asked questions
          </h2>
          <div className="flex flex-col divide-y divide-gray-100">
            {FAQS.map((faq, i) => (
              <div key={i} className="py-4">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-gray-900">{faq.q}</span>
                  <svg
                    width="16" height="16" viewBox="0 0 16 16" fill="none"
                    className={`shrink-0 text-gray-400 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`}
                  >
                    <path d="M3 6L8 11L13 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {openFaq === i && (
                  <p className="mt-3 text-sm text-gray-500 leading-relaxed">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
