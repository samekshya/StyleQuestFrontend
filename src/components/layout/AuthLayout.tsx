import React from "react";
import { Sparkles, Sun, Lock } from "lucide-react";

interface AuthLayoutProps {
  children: React.ReactNode;
  heroHeading: React.ReactNode;
  heroSubtext?: string;
}

const features = [
  { icon: Sparkles, text: "AI generates outfits from clothes you already own" },
  { icon: Sun, text: "Weather and occasion aware recommendations" },
  { icon: Lock, text: "Your data stays private and on your device" },
];

const gemDots = ["#0F7B6F", "#1E56A0", "#C4314B", "#14B8A6"];

export const AuthLayout = ({
  children,
  heroHeading,
  heroSubtext,
}: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-[42%] bg-[#0D0D0B] flex-col p-12">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-emerald flex-shrink-0" />
          <span className="text-[11px] font-sans font-medium text-ivory/50 uppercase tracking-[0.15em]">
            StyleQuest
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-center">
          <h1 className="font-serif italic text-[48px] leading-[1.15]">
            {heroHeading}
          </h1>
          <div className="h-8" />
          {heroSubtext && (
            <p className="text-[13px] font-sans font-light text-ivory/40 max-w-[280px] leading-relaxed">
              {heroSubtext}
            </p>
          )}
        </div>

        <div>
          <div
            className="w-6"
            style={{
              borderTop: "0.5px solid rgba(15,123,111,0.3)",
            }}
          />
          <div className="h-5" />
          <div className="space-y-3.5">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <Icon className="h-3.5 w-3.5 text-emerald flex-shrink-0" />
                <span className="text-[12px] font-sans font-light text-ivory/40">
                  {text}
                </span>
              </div>
            ))}
          </div>
          <div className="h-8" />
          <div className="flex items-center gap-2">
            {gemDots.map((color) => (
              <div
                key={color}
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-[58%] bg-ivory flex items-center justify-center p-8">
        <div className="w-full max-w-[380px] mx-auto">{children}</div>
      </div>
    </div>
  );
};
