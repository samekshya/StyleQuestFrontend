"use client";

import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  ChevronRight,
  CloudSun,
  Lock,
  MessageSquare,
  Search,
  Shirt,
  Sparkles,
  Sun,
  TrendingUp,
  WandSparkles,
} from "lucide-react";

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const navigation = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
];

const features: Feature[] = [
  {
    icon: Sparkles,
    title: "AI Outfit Generation",
    description:
      "Creates personalised daily outfits from clothes you already own based on weather and occasion",
  },
  {
    icon: Shirt,
    title: "Digital Wardrobe",
    description:
      "Upload and organise all your clothing items with automatic tagging and category management",
  },
  {
    icon: TrendingUp,
    title: "Style DNA",
    description:
      "Discovers your style archetype, colour preferences, and wardrobe patterns over time",
  },
  {
    icon: Search,
    title: "Gap Analysis",
    description:
      "Identifies exactly which items you are missing to unlock more outfit combinations",
  },
  {
    icon: Sun,
    title: "Weather Aware",
    description:
      "Factors in real-time local weather to ensure every suggestion is seasonally appropriate",
  },
  {
    icon: Calendar,
    title: "Plan Ahead",
    description:
      "Prepares tomorrow's outfit tonight based on your schedule, weather forecast, and style",
  },
  {
    icon: MessageSquare,
    title: "AI Stylist Chat",
    description:
      "Ask your personal AI stylist anything about your wardrobe, style, or outfit choices",
  },
  {
    icon: BarChart3,
    title: "Weekly Reports",
    description:
      "Tracks which items you wear most, identifies neglected pieces, and shows style progress",
  },
  {
    icon: Lock,
    title: "Private by Design",
    description:
      "Your wardrobe data and body information remain private and under your full control",
  },
];

const steps = [
  {
    title: "Build your profile",
    description:
      "Tell us your style preferences, body type, occasions, and location in under 3 minutes",
  },
  {
    title: "Upload your wardrobe",
    description:
      "Add photos of your clothing items. StyleQuest automatically tags categories, colours, and occasions",
  },
  {
    title: "Get styled daily",
    description:
      "Open the app each morning and receive AI-generated outfit combinations ready to wear",
  },
];

const stats = [
  { value: "9+", label: "Persona types supported", color: "text-ivory" },
  { value: "50+", label: "User stories implemented", color: "text-emerald" },
  { value: "30+", label: "High-fidelity screens", color: "text-ivory" },
  { value: "100%", label: "Built from user research", color: "text-teal" },
];

const testimonials = [
  {
    quote:
      "I used to spend 20 minutes every morning deciding what to wear. StyleQuest solved that in the first week.",
    initials: "SM",
    name: "Subhi M.",
    role: "MBA Student",
  },
  {
    quote:
      "The gap analysis showed me exactly what I was missing. I bought one jacket and unlocked 12 new outfit combinations.",
    initials: "SB",
    name: "Shubham B.",
    role: "BIT Student",
  },
  {
    quote:
      "Finally an app that actually learns my style instead of showing me things to buy.",
    initials: "SR",
    name: "Susana R.",
    role: "ACCA Student",
  },
];

const planFeatures = [
  "AI outfit generation daily",
  "Unlimited wardrobe items",
  "Style DNA profile",
  "Wardrobe gap analysis",
  "AI stylist chat",
  "Weekly style reports",
  "Plan tomorrow feature",
  "Full privacy controls",
];

export default function Home() {
  return (
    <main className="overflow-x-hidden bg-ivory font-sans text-obsidian">
      <nav
        aria-label="Primary navigation"
        className="fixed inset-x-0 top-0 z-50 border-b-[0.5px] border-parchment bg-white"
      >
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <a href="#" className="flex items-center gap-2.5" aria-label="StyleQuest home">
            <span className="h-2 w-2 rounded-full bg-emerald shadow-[0_0_0_4px_rgba(15,123,111,0.1)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-obsidian">
              StyleQuest
            </span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-[13px] font-normal text-stone transition-colors hover:text-obsidian focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="/login"
              className="hidden h-9 items-center justify-center rounded-full px-4 text-[12px] font-medium text-stone transition-colors hover:bg-ivory hover:text-obsidian sm:flex"
            >
              Sign in
            </a>
            <a
              href="/signup"
              className="flex h-9 items-center justify-center rounded-full bg-obsidian px-4 text-[12px] font-medium text-ivory transition-all hover:bg-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 focus-visible:ring-offset-2 sm:px-5"
            >
              Get started
            </a>
          </div>
        </div>
      </nav>

      <section className="relative flex min-h-screen items-center overflow-hidden bg-ivory pb-16 pt-28 sm:pt-32 lg:pb-20 lg:pt-24">
        <div
          aria-hidden="true"
          className="absolute -right-48 top-16 h-[540px] w-[540px] rounded-full opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(20,184,166,0.16) 0%, rgba(247,245,240,0) 68%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute -left-52 bottom-0 h-[480px] w-[480px] rounded-full opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(30,86,160,0.1) 0%, rgba(247,245,240,0) 68%)",
          }}
        />

        <div className="relative mx-auto grid w-full max-w-[1240px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:px-10 xl:gap-20">
          <div className="max-w-[680px]">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald/10 bg-emerald-light px-3.5 py-2">
              <Sparkles className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
              <span className="text-[11px] font-medium tracking-[0.02em] text-emerald">
                AI-powered styling
              </span>
            </div>

            <h1 className="font-serif text-[46px] italic leading-[1.05] tracking-[-0.03em] text-obsidian sm:text-[58px] lg:text-[64px]">
              <span className="block">Your wardrobe.</span>
              <span className="block">Reimagined by AI.</span>
            </h1>

            <p className="mt-7 max-w-[520px] text-[15px] font-light leading-[1.75] text-stone sm:text-[16px]">
              StyleQuest analyses your existing clothes and generates personalised
              daily outfit combinations based on your style, body type, weather, and
              occasion. No shopping required.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="/signup"
                className="group flex h-12 items-center justify-center gap-2 rounded-full bg-obsidian px-8 text-[13px] font-medium text-ivory transition-all hover:-translate-y-0.5 hover:bg-emerald hover:shadow-[0_12px_28px_rgba(13,13,11,0.15)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 focus-visible:ring-offset-2"
              >
                Start styling for free
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#how-it-works"
                className="flex h-12 items-center justify-center rounded-full border border-parchment bg-white/40 px-8 text-[13px] font-medium text-obsidian transition-all hover:border-stone/40 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40"
              >
                See how it works
              </a>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3">
              {[
                "No credit card required",
                "Setup in 3 minutes",
                "Private by design",
              ].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                  <span className="text-[12px] font-light text-stone">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[530px] lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute -inset-5 rounded-[28px] bg-gradient-to-br from-sapphire/10 via-white/20 to-emerald/10 blur-2xl"
            />
            <div className="animate-landing-float relative rounded-[18px] border-[0.5px] border-parchment bg-white p-3 shadow-[0_30px_80px_rgba(13,13,11,0.12)] sm:p-5">
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-sapphire px-4 py-3 text-white">
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-normal leading-relaxed sm:text-[12px]">
                  AI generated 6 outfit combinations from your 12 items
                </span>
              </div>

              <div className="rounded-[14px] border-[0.5px] border-parchment bg-ivory/60 p-4 sm:p-5">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.14em] text-stone">
                      Today&apos;s edit
                    </p>
                    <h2 className="font-serif text-[25px] italic text-obsidian">
                      Quiet confidence
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-emerald-light px-2.5 py-1.5">
                    <WandSparkles
                      className="h-3 w-3 text-emerald"
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap text-[10px] font-medium text-emerald">
                      94% match
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <div
                    className="group relative flex aspect-[0.78] items-center justify-center overflow-hidden rounded-xl bg-[#DDE5EC]"
                    aria-label="Navy overshirt wardrobe item"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-white/50 to-sapphire/10"
                    />
                    <Shirt
                      className="relative h-12 w-12 text-sapphire sm:h-16 sm:w-16"
                      strokeWidth={1}
                      aria-hidden="true"
                    />
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/85 px-2 py-1 text-[8px] font-medium text-sapphire backdrop-blur-sm sm:text-[9px]">
                      Overshirt
                    </span>
                  </div>
                  <div
                    className="group relative flex aspect-[0.78] items-center justify-center overflow-hidden rounded-xl bg-[#ECE5D8]"
                    aria-label="Ivory knit wardrobe item"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-white/50 to-[#B69B6B]/10"
                    />
                    <Shirt
                      className="relative h-12 w-12 text-[#9D8153] sm:h-16 sm:w-16"
                      strokeWidth={1}
                      aria-hidden="true"
                    />
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/85 px-2 py-1 text-[8px] font-medium text-[#765E38] backdrop-blur-sm sm:text-[9px]">
                      Knit
                    </span>
                  </div>
                  <div
                    className="group relative flex aspect-[0.78] items-center justify-center overflow-hidden rounded-xl bg-[#DDE9E4]"
                    aria-label="Emerald trouser wardrobe item"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-white/50 to-emerald/10"
                    />
                    <div className="relative flex h-14 w-12 gap-1 sm:h-[72px] sm:w-16">
                      <span className="h-full flex-1 rounded-b-lg rounded-t-sm bg-emerald/85" />
                      <span className="h-full flex-1 rounded-b-lg rounded-t-sm bg-emerald" />
                    </div>
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/85 px-2 py-1 text-[8px] font-medium text-emerald backdrop-blur-sm sm:text-[9px]">
                      Trousers
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {["Smart casual", "18°C", "Campus"].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-parchment bg-white px-2.5 py-1 text-[9px] font-normal text-stone"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="flex items-center gap-1 text-[10px] font-medium text-obsidian"
                  >
                    View outfit
                    <ChevronRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl border-[0.5px] border-parchment p-3.5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[9px] uppercase tracking-[0.12em] text-stone">
                      Style DNA
                    </span>
                    <TrendingUp className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                  </div>
                  <p className="font-serif text-[16px] italic text-obsidian">
                    Modern Classic
                  </p>
                </div>
                <div className="rounded-xl border-[0.5px] border-parchment p-3.5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[9px] uppercase tracking-[0.12em] text-stone">
                      Weather
                    </span>
                    <CloudSun className="h-3.5 w-3.5 text-sapphire" aria-hidden="true" />
                  </div>
                  <p className="font-serif text-[16px] italic text-obsidian">
                    Light layers
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-16 bg-white py-20">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
              What StyleQuest does
            </p>
            <h2 className="mt-4 font-serif text-[34px] italic leading-tight tracking-[-0.02em] text-obsidian sm:text-[40px]">
              Everything your wardrobe needs
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[13px] font-light leading-relaxed text-stone">
              A considered toolkit that turns the clothes you own into a wardrobe
              that works harder every day.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="group rounded-2xl border-[0.5px] border-parchment bg-white p-7 transition-all duration-300 hover:scale-[1.02] hover:bg-ivory hover:shadow-[0_16px_40px_rgba(13,13,11,0.06)]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-light transition-colors group-hover:bg-emerald">
                    <Icon
                      className="h-6 w-6 text-emerald transition-colors group-hover:text-white"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-6 font-serif text-[19px] italic text-obsidian">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-[13px] font-light leading-[1.65] text-stone">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-16 overflow-hidden bg-ivory py-20"
      >
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
          <div className="text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
              How it works
            </p>
            <h2 className="mt-4 font-serif text-[34px] italic tracking-[-0.02em] text-obsidian sm:text-[40px]">
              Styled in three steps
            </h2>
          </div>

          <div className="relative mt-14 grid gap-10 lg:grid-cols-3 lg:gap-14">
            <div
              aria-hidden="true"
              className="absolute left-[16.66%] right-[16.66%] top-[76px] hidden h-px bg-parchment lg:block"
            />
            {steps.map((step, index) => (
              <article
                key={step.title}
                className="relative flex flex-col items-center text-center"
              >
                <span
                  aria-hidden="true"
                  className="font-serif text-[80px] italic leading-none text-emerald opacity-[0.15]"
                >
                  0{index + 1}
                </span>
                <span className="relative -mt-8 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian text-[14px] font-medium text-ivory ring-8 ring-ivory">
                  {index + 1}
                </span>
                <h3 className="mt-7 font-serif text-[22px] italic text-obsidian">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[310px] text-[13px] font-light leading-[1.7] text-stone">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-16 bg-obsidian py-[60px]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 px-5 sm:px-8 md:grid-cols-4 lg:px-10">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`px-3 py-6 text-center sm:px-6 md:py-2 ${
                index > 0 ? "md:border-l md:border-parchment/20" : ""
              } ${index > 1 ? "border-t border-parchment/20 md:border-t-0" : ""}`}
            >
              <p
                className={`font-serif text-[42px] italic leading-none sm:text-[48px] ${stat.color}`}
              >
                {stat.value}
              </p>
              <p className="mt-3 text-[11px] font-light leading-relaxed text-stone sm:text-[13px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
                Early voices
              </p>
              <h2 className="mt-4 font-serif text-[34px] italic tracking-[-0.02em] text-obsidian sm:text-[40px]">
                What our testers said
              </h2>
            </div>
            <p className="max-w-[330px] text-[12px] font-light leading-relaxed text-stone">
              Real feedback from the people who helped shape the StyleQuest
              experience.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <article
                key={testimonial.name}
                className="flex min-h-[260px] flex-col rounded-2xl border-[0.5px] border-parchment bg-white p-7 transition-shadow hover:shadow-[0_16px_40px_rgba(13,13,11,0.06)]"
              >
                <span
                  aria-hidden="true"
                  className="h-8 font-serif text-[48px] italic leading-none text-emerald"
                >
                  “
                </span>
                <blockquote className="mt-3 flex-1 font-serif text-[17px] italic leading-[1.65] text-obsidian">
                  {testimonial.quote}
                </blockquote>
                <div className="mt-7 border-t border-parchment pt-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-obsidian text-[10px] font-medium text-ivory">
                      {testimonial.initials}
                    </div>
                    <div>
                      <p className="text-[13px] font-medium text-obsidian">
                        {testimonial.name}
                      </p>
                      <p className="mt-0.5 text-[11px] font-light text-stone">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="scroll-mt-16 bg-ivory py-20">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
          <div className="text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
              Pricing
            </p>
            <h2 className="mt-4 font-serif text-[34px] italic tracking-[-0.02em] text-obsidian sm:text-[40px]">
              One plan. Everything included.
            </h2>
          </div>

          <div className="relative mx-auto mt-12 max-w-[440px]">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[28px] bg-gradient-to-b from-emerald/10 to-transparent blur-xl"
            />
            <div className="relative rounded-[20px] border-2 border-obsidian bg-white p-7 shadow-[0_24px_60px_rgba(13,13,11,0.09)] sm:p-10">
              <div className="text-center">
                <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-stone sm:text-[14px]">
                  StyleQuest Premium
                </p>
                <div className="mt-5 flex items-end justify-center gap-2">
                  <span className="font-serif text-[58px] italic leading-none tracking-[-0.04em] text-obsidian sm:text-[64px]">
                    $20
                  </span>
                  <span className="mb-1 text-[15px] font-light text-stone sm:text-[16px]">
                    /month
                  </span>
                </div>
                <p className="mx-auto mt-5 max-w-[280px] text-[13px] font-light leading-relaxed text-stone">
                  Everything you need to dress well every day
                </p>
              </div>

              <div className="my-7 h-px bg-parchment" />

              <div className="space-y-3.5">
                {planFeatures.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-light">
                      <Check className="h-4 w-4 text-teal" aria-hidden="true" />
                    </span>
                    <span className="text-[13px] font-light text-stone">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              <a
                href="/signup"
                className="mt-8 flex h-12 w-full items-center justify-center rounded-full bg-obsidian px-8 text-[13px] font-medium text-ivory transition-all hover:bg-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 focus-visible:ring-offset-2"
              >
                Get started free
              </a>
              <p className="mt-4 text-center text-[11px] font-light text-stone">
                No credit card required. Cancel anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="cta" className="relative overflow-hidden bg-obsidian py-24 sm:py-[100px]">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-0 h-[320px] w-[640px] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(20,184,166,0.35) 0%, rgba(13,13,11,0) 70%)",
          }}
        />
        <div className="relative mx-auto max-w-[760px] px-5 text-center sm:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-teal">
            Your wardrobe, evolved
          </p>
          <h2 className="mt-5 font-serif text-[38px] italic leading-tight tracking-[-0.025em] text-ivory sm:text-[48px]">
            Start building your style profile
          </h2>
          <p className="mx-auto mt-5 max-w-[560px] text-[14px] font-light leading-[1.7] text-ivory/50">
            Join thousands of users getting smarter outfit suggestions every
            morning.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="/signup"
              className="group flex h-12 items-center justify-center gap-2 rounded-full bg-emerald px-8 text-[13px] font-medium text-white transition-all hover:bg-teal hover:shadow-[0_12px_30px_rgba(20,184,166,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
            >
              Get started free
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
            <a
              href="#features"
              className="flex h-12 items-center justify-center rounded-full border border-ivory/40 px-8 text-[13px] font-medium text-ivory transition-colors hover:border-ivory hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/60"
            >
              Learn more
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-parchment bg-white py-10">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-7 px-5 text-center sm:px-8 lg:flex-row lg:px-10 lg:text-left">
          <div>
            <div className="flex items-center justify-center gap-2.5 lg:justify-start">
              <span className="h-2 w-2 rounded-full bg-emerald" />
              <span className="text-[13px] font-medium text-obsidian">StyleQuest</span>
            </div>
            <p className="mt-2 text-[12px] font-light text-stone">
              AI-powered wardrobe styling
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-x-7 gap-y-3">
            <a
              href="/privacy"
              className="text-[12px] font-light text-stone transition-colors hover:text-obsidian"
            >
              Privacy
            </a>
            <a
              href="/privacy#terms"
              className="text-[12px] font-light text-stone transition-colors hover:text-obsidian"
            >
              Terms
            </a>
            <a
              href="#about"
              className="text-[12px] font-light text-stone transition-colors hover:text-obsidian"
            >
              About
            </a>
            <a
              href="#cta"
              className="text-[12px] font-light text-stone transition-colors hover:text-obsidian"
            >
              Contact
            </a>
          </div>

          <p className="max-w-[330px] text-[11px] font-light leading-relaxed text-stone sm:text-[12px]">
            2026 StyleQuest. Built for UX Design module ST6012CEM
          </p>
        </div>
      </footer>
    </main>
  );
}

// Sprint check: sprint-1 item 7

// Sprint check: sprint-2 item 7

// Sprint check: sprint-3 item 7

// Sprint check: sprint-4 item 7

// Sprint check: sprint-5 item 7

// Sprint check: sprint-6 item 7

// Sprint check: sprint-7 item 7

// Sprint check: sprint-8 item 7

// Sprint check: sprint-9 item 7
