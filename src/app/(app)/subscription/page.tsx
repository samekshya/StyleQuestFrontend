"use client";

import { useState } from "react";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import type { User } from "@/types";

type SubscriptionDetails = {
  plan?: "free" | "premium";
  status?: "active" | "cancelled" | "past_due" | "trialing";
  startedAt?: string;
  currentPeriodEnd?: string;
};

type UserWithSubscription = User & {
  subscription?: SubscriptionDetails;
};

const premiumFeatures = [
  "AI outfit generation every day",
  "Unlimited wardrobe items",
  "Personal style DNA analysis",
  "Wardrobe gap analysis",
  "AI stylist chat",
  "Weekly style reports",
  "Plan tomorrow feature",
  "Colour profile analysis",
  "Full privacy controls",
  "Priority support",
];

const faqs = [
  {
    question: "Is my wardrobe data private?",
    answer:
      "Yes. Your wardrobe photos and body information are stored securely and never shared with third parties.",
  },
  {
    question: "Can I cancel anytime?",
    answer:
      "Yes. You can cancel your subscription at any time from your account settings.",
  },
  {
    question: "How does the AI styling work?",
    answer:
      "StyleQuest analyses your uploaded wardrobe items and combines them with your style preferences, local weather, and occasion to generate personalised outfit suggestions.",
  },
];

const formatDate = (value?: string) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

export default function SubscriptionPage() {
  const { user } = useAuthContext();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const subscription = (user as UserWithSubscription | null)?.subscription;
  const isPremium =
    subscription?.plan === "premium" &&
    subscription.status !== "cancelled" &&
    subscription.status !== "past_due";

  const statusDate = isPremium
    ? subscription?.currentPeriodEnd
      ? `Next billing date ${formatDate(subscription.currentPeriodEnd)}`
      : `Premium since ${formatDate(subscription?.startedAt || user?.createdAt)}`
    : `Free access since ${formatDate(user?.createdAt)}`;

  return (
    <div className="mx-auto max-w-[1100px]">
      <header className="mb-8">
        <h1 className="font-serif text-[36px] italic leading-none text-obsidian">
          StyleQuest Premium
        </h1>
        <p className="mt-2.5 text-[13px] font-light text-stone">
          Everything you need to dress well every day
        </p>
      </header>

      <section
        aria-labelledby="current-plan-heading"
        className="rounded-2xl border-[0.5px] border-parchment bg-white p-6"
      >
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
              Your current plan
            </p>
            {isPremium ? (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h2
                  id="current-plan-heading"
                  className="font-serif text-[24px] italic leading-tight text-emerald"
                >
                  Premium Plan
                </h2>
                <span className="rounded-full bg-teal-light px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-teal">
                  Active
                </span>
              </div>
            ) : (
              <div className="mt-2">
                <h2
                  id="current-plan-heading"
                  className="font-serif text-[24px] italic leading-tight text-obsidian"
                >
                  Free Plan
                </h2>
                <p className="mt-1 text-[12px] font-light text-stone">
                  Limited features
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-ivory px-4 py-3 sm:text-right">
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-stone">
              Subscription status
            </p>
            <p className="mt-1 text-[12px] font-light text-obsidian">
              {statusDate}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="premium-plan-heading"
        className="relative mx-auto mt-10 max-w-[480px]"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-5 rounded-[32px] bg-gradient-to-b from-emerald/10 via-sapphire/5 to-transparent blur-2xl"
        />
        <div className="relative rounded-[24px] border-2 border-obsidian bg-white p-7 shadow-[0_24px_70px_rgba(13,13,11,0.1)] sm:p-10">
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-light">
              <Sparkles className="h-5 w-5 text-emerald" aria-hidden="true" />
            </div>
            <p className="text-[14px] font-medium uppercase tracking-[0.12em] text-stone">
              StyleQuest Premium
            </p>
            <div className="mt-5 flex items-end justify-center gap-2">
              <h2
                id="premium-plan-heading"
                className="font-serif text-[64px] italic leading-none tracking-[-0.04em] text-obsidian"
              >
                $20
              </h2>
              <span className="mb-1 text-[16px] font-light text-stone">
                /month
              </span>
            </div>
          </div>

          <div className="my-8 h-px bg-parchment" />

          <ul className="space-y-3.5" aria-label="Premium plan features">
            {premiumFeatures.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-light">
                  <Check className="h-4 w-4 text-teal" aria-hidden="true" />
                </span>
                <span className="text-[13px] font-light text-stone">
                  {feature}
                </span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="mt-8 flex h-12 w-full items-center justify-center rounded-xl bg-obsidian px-6 text-[13px] font-medium text-ivory transition-colors hover:bg-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 focus-visible:ring-offset-2"
          >
            {isPremium ? "Manage subscription" : "Upgrade to Premium"}
          </button>
          <p className="mt-4 text-center text-[11px] font-light text-stone">
            Cancel anytime. No hidden fees.
          </p>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="mt-14">
        <div className="text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
            Good to know
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-serif text-[28px] italic text-obsidian"
          >
            Frequently asked questions
          </h2>
        </div>

        <div className="mx-auto mt-7 max-w-[760px] space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            const contentId = `subscription-faq-${index}`;

            return (
              <article
                key={faq.question}
                className="overflow-hidden rounded-xl border-[0.5px] border-parchment bg-white"
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald/40 sm:px-6"
                  >
                    <span className="font-serif text-[17px] italic text-obsidian">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-stone transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={contentId}
                  className={`grid transition-[grid-template-rows] duration-200 ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="border-t-[0.5px] border-parchment px-5 py-4 text-[13px] font-light leading-[1.7] text-stone sm:px-6">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
