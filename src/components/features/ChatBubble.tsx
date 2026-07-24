import React from "react";
import { Sparkles, Heart, RefreshCw, HelpCircle, Shirt } from "lucide-react";
import { sanitize } from "@/lib/sanitize";
import type { ChatMessage, Outfit } from "@/types";

export interface StylistMessage extends ChatMessage {
  outfit?: Outfit;
}

interface ChatBubbleProps {
  message: StylistMessage;
  onSaveOutfit?: (outfit: Outfit) => void;
  onRegenerate?: () => void;
  onExplain?: () => void;
}

const border = "0.5px solid #E5E3DC";

export const ChatBubble = ({
  message,
  onSaveOutfit,
  onRegenerate,
  onExplain,
}: ChatBubbleProps) => {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        {/* SECURITY: XSS sanitization on user-typed chat content */}
        <div className="max-w-[60%] bg-obsidian text-ivory rounded-xl px-[18px] py-3.5 text-[13px] font-sans font-light leading-relaxed">
          {sanitize(message.content)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2.5">
      <div className="w-8 h-8 rounded-full bg-sapphire flex items-center justify-center flex-shrink-0 mt-0.5">
        <Sparkles className="h-4 w-4 text-white" />
      </div>
      <div className="max-w-[65%]">
        <div
          className="bg-white rounded-xl px-[18px] py-3.5"
          style={{ border }}
        >
          <p className="text-[10px] font-sans font-medium text-sapphire mb-1.5 tracking-[0.08em]">
            StyleQuest AI
          </p>
          {/* SECURITY: XSS sanitization - CRITICAL: AI output is untrusted and
              must never reach the DOM unsanitized */}
          <p className="text-[13px] font-sans font-light text-stone leading-relaxed">
            {sanitize(message.content)}
          </p>

          {message.outfit && (
            <div
              className="mt-3 bg-white rounded-lg p-3.5"
              style={{ border }}
            >
              <p className="font-serif italic text-[15px] text-obsidian mb-2.5">
                {sanitize(message.outfit.name)}
              </p>
              <div className="flex gap-2">
                {(message.outfit.items?.slice(0, 3).length
                  ? message.outfit.items.slice(0, 3)
                  : [null, null, null]
                ).map((item, i) => (
                  <div
                    key={item?.id || i}
                    className="w-14 h-14 bg-ivory rounded-md flex items-center justify-center overflow-hidden"
                    style={{ border }}
                  >
                    {item?.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={sanitize(item.name)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Shirt
                        className="h-5 w-5 text-stone"
                        strokeWidth={1.5}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {message.outfit && (
          <div className="flex items-center gap-1 mt-1.5">
            <button
              onClick={() =>
                message.outfit && onSaveOutfit?.(message.outfit)
              }
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-sans text-emerald hover:bg-emerald-light transition-colors"
            >
              <Heart className="h-3 w-3" />
              Save
            </button>
            <button
              onClick={onRegenerate}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-sans text-emerald hover:bg-emerald-light transition-colors"
            >
              <RefreshCw className="h-3 w-3" />
              Another option
            </button>
            <button
              onClick={onExplain}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-sans text-emerald hover:bg-emerald-light transition-colors"
            >
              <HelpCircle className="h-3 w-3" />
              Why this
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
