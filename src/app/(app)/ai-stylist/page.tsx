"use client";

import React, { useState, useRef, useEffect } from "react";
import { ArrowUp, Camera, Sparkles } from "lucide-react";
import { ChatBubble, StylistMessage } from "@/components/features/ChatBubble";
import api from "@/lib/api";
import type { Outfit } from "@/types";
import toast from "react-hot-toast";

const quickPrompts = [
  "What should I wear today?",
  "Style my blue jeans differently",
  "What am I missing in my wardrobe?",
  "Create an outfit for a job interview",
  "I have dinner tonight, help me dress",
];

interface ChatResponse {
  message: string;
  outfit?: Outfit;
  intent: string;
}

interface HistoryMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

const border = "0.5px solid #E5E3DC";

export default function AIStylistPage() {
  const [messages, setMessages] = useState<StylistMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get<{ success: boolean; sessions: { _id: string; lastMessage: string; updatedAt: string }[] }>(
        "/chat/sessions"
      )
      .then(async (r) => {
        const sessions = r.data.sessions || [];
        // Sessions are sorted most-recent-first; resume that one, or start a
        // fresh session for a user with no prior conversation.
        const mostRecentSessionId = sessions[0]?._id;
        if (!mostRecentSessionId) {
          setSessionId(crypto.randomUUID());
          setMessages([]);
          return;
        }

        setSessionId(mostRecentSessionId);
        const history = await api.get<{ success: boolean; messages: HistoryMessage[] }>(
          `/chat/history/${mostRecentSessionId}`
        );
        const raw: HistoryMessage[] = Array.isArray(history.data)
          ? history.data
          : history.data?.messages || [];
        setMessages(
          raw.map((m, i) => ({
            id: m.id || `history-${i}`,
            role: m.role,
            content: m.content,
            timestamp: m.timestamp || new Date().toISOString(),
          }))
        );
      })
      .catch(() => {
        setSessionId(crypto.randomUUID());
        setMessages([]);
      });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: StylistMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);
    try {
      const response = await api.post<ChatResponse>("/chat/message", {
        message: text.trim(),
        sessionId,
      });
      const assistantMsg: StylistMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.data.message,
        outfit: response.data.outfit,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      toast.error("Something went wrong. Please try again.");
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
      setInputValue(text);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputValue(prompt);
    sendMessage(prompt);
  };

  const handleSaveOutfit = async (outfit: Outfit) => {
    try {
      await api.patch(`/outfits/${outfit.id}/favourite`);
      toast.success("Saved to favourites");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div
      className="flex flex-col bg-ivory rounded-xl overflow-hidden"
      style={{ border, height: "calc(100vh - 64px - 80px)" }}
    >
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 min-h-0">
        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            onSaveOutfit={handleSaveOutfit}
            onRegenerate={() => sendMessage("Show me another option")}
            onExplain={() => sendMessage("Why does this outfit work?")}
          />
        ))}

        {isLoading && (
          <div className="flex gap-2.5">
            <div className="w-8 h-8 rounded-full bg-sapphire flex items-center justify-center flex-shrink-0 mt-0.5">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div
              className="bg-white rounded-xl px-[18px] py-3.5"
              style={{ border }}
            >
              <p className="text-[10px] font-sans font-medium text-sapphire mb-1.5 tracking-[0.08em]">
                StyleQuest AI
              </p>
              <div className="flex gap-1 items-center h-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-sapphire animate-typing-dot"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length <= 1 && (
        <div className="px-6 pb-3 flex gap-2 flex-wrap flex-shrink-0">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleQuickPrompt(prompt)}
              disabled={isLoading}
              className="px-3 py-1.5 text-[12px] font-sans text-stone bg-white hover:bg-parchment rounded-lg transition-colors disabled:opacity-40"
              style={{ border }}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <div
        className="bg-white flex items-center gap-3 flex-shrink-0"
        style={{ borderTop: border, padding: "16px 20px" }}
      >
        <button
          className="text-stone hover:text-obsidian transition-colors flex-shrink-0"
          aria-label="Attach a photo"
          onClick={() => toast("Photo upload coming soon")}
        >
          <Camera className="h-[18px] w-[18px]" />
        </button>
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage(inputValue);
            }
          }}
          placeholder="Ask your AI stylist anything"
          className="flex-1 text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none bg-transparent border-none"
        />
        <button
          onClick={() => sendMessage(inputValue)}
          disabled={!inputValue.trim() || isLoading}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors flex-shrink-0 ${
            isLoading
              ? "bg-stone/30 text-stone"
              : "bg-obsidian text-ivory hover:bg-obsidian/90 disabled:opacity-40"
          }`}
          aria-label="Send message"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// Sprint check: sprint-1 item 9

// Sprint check: sprint-2 item 9

// Sprint check: sprint-3 item 9

// Sprint check: sprint-4 item 9

// Sprint check: sprint-5 item 9

// Sprint check: sprint-6 item 9

// Sprint check: sprint-7 item 9

// Sprint check: sprint-8 item 9

// Sprint check: sprint-9 item 9
