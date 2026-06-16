import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const featurePills = [
  "AI-powered",
  "Weather-aware",
  "Privacy-first",
  "3 min setup",
];

const gemDots = ["#0F7B6F", "#1E56A0", "#C4314B", "#14B8A6", "#E6F7F5"];

export const AuthLayout = ({ children, title, subtitle }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-[#0A5950] flex-col justify-between p-12 relative overflow-hidden">
        <div>
          <h1 className="text-white text-2xl font-semibold tracking-wide">
            StyleQuest
          </h1>
        </div>

        <div>
          <h2 className="text-white text-4xl font-bold leading-tight mb-3">
            Dress with intention.
          </h2>
          <p className="text-white/60 text-base mb-8">
            Your personal AI stylist that learns your taste and curates outfits
            for every occasion.
          </p>
          <div className="flex flex-wrap gap-2 mb-12">
            {featurePills.map((pill) => (
              <span
                key={pill}
                className="px-4 py-1.5 bg-white/10 text-white/90 rounded-full text-sm border border-white/20"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          {gemDots.map((color) => (
            <div
              key={color}
              className="w-6 h-6 rounded-full border-2 border-white/20"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-emerald/20 rounded-full blur-3xl" />
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-sapphire/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-[340px]">
          <div className="mb-7">
            <h2 className="text-2xl font-bold text-[#111518]">{title}</h2>
            {subtitle && (
              <p className="text-[#6B7280] text-sm mt-1">{subtitle}</p>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};
