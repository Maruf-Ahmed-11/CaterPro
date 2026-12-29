"use client";

import { FormEvent, Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

interface RecommendedPackage {
  _id: string;
  title: string;
  category: string;
  pricePerGuest: number;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  recommendations?: RecommendedPackage[];
  isError?: boolean;
}

const QUICK_PROMPTS = [
  "Birthday party for 80 guests, budget 40,000 BDT",
  "Suggest a wedding package for 200 guests",
  "Best corporate lunch option under ৳1,000/guest?",
  "How do booking & payments work?",
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I'm **CaterPro Assistant**. Tell me your event type, guest count, budget, or food preferences, and I'll recommend the best catering packages from our live menu — or answer any booking & payment questions.",
};

function renderInlineFormatting(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function MessageContent({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        if (/^[-*•]\s+/.test(trimmed)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{renderInlineFormatting(trimmed.replace(/^[-*•]\s+/, ""))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

export default function CaterProAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastUserPrompt, setLastUserPrompt] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, loading]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const sendMessage = async (rawText: string, appendUserMessage = true) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setLastUserPrompt(text);

    const historyForApi = [
      ...messages
        .filter((m) => m.id !== "welcome" && !m.isError)
        .map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          text: m.text,
        })),
      ...(appendUserMessage ? [{ role: "user", text }] : []),
    ];

    if (appendUserMessage) {
      setMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}`,
          role: "user",
          text,
        },
      ]);
      setInput("");
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyForApi }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.message || data.error || `Request failed (${res.status})`
        );
      }

      setMessages((prev) => [
        ...prev.filter((m) => !m.isError),
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: data.reply,
          recommendations: Array.isArray(data.recommendations)
            ? data.recommendations
            : [],
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to reach CaterPro Assistant right now.";

      setMessages((prev) => [
        ...prev.filter((m) => !m.isError),
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          text: message,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage(input, true);
  };

  const handleRetry = () => {
    if (!lastUserPrompt || loading) return;
    sendMessage(lastUserPrompt, false);
  };

  const handleClear = () => {
    if (loading) return;
    setMessages([WELCOME_MESSAGE]);
    setLastUserPrompt(null);
  };

  const showQuickPrompts = messages.length <= 1 && !loading;

  return (
    <div className="fixed bottom-10 right-5 z-[60] flex flex-col items-end gap-3 sm:bottom-14 sm:right-8">
      {/* Chat Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="CaterPro Assistant chat"
          className="surface-surreal flex h-[min(580px,calc(100vh-7rem))] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl border border-border shadow-2xl sm:w-[400px]"
        >
          {/* Header */}
          <header className="flex items-center justify-between border-b border-border bg-card/95 px-4 py-3.5 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <div className="glow-amethyst flex h-9 w-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-bold text-foreground">
                    CaterPro Assistant
                  </h2>
                  <span className="h-2 w-2 rounded-full bg-success" />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  AI catering guide · Live package data
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClear}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close CaterPro Assistant"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-background/60 px-4 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                      msg.isError
                        ? "bg-destructive/15 text-destructive"
                        : "bg-accent text-accent-foreground"
                    }`}
                  >
                    {msg.isError ? (
                      <AlertCircle className="h-3.5 w-3.5" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                  </span>
                )}

                <div className="max-w-[82%] space-y-2">
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-primary text-primary-foreground shadow-sm"
                        : msg.isError
                          ? "rounded-bl-sm border border-destructive/30 bg-destructive/10 text-destructive"
                          : "rounded-bl-sm border border-border bg-card text-card-foreground shadow-sm"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap leading-relaxed">
                        {msg.text}
                      </p>
                    ) : (
                      <MessageContent text={msg.text} />
                    )}
                  </div>

                  {msg.isError && lastUserPrompt && (
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Try again
                    </button>
                  )}

                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.recommendations.map((pkg) => (
                        <Link
                          key={pkg._id}
                          href={`/services/${pkg._id}`}
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-accent/70 px-2.5 py-1 text-[11px] font-semibold text-accent-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        >
                          <span>
                            {pkg.title} · ৳{pkg.pricePerGuest.toLocaleString()}/guest
                          </span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Quick Prompt Chips */}
            {showQuickPrompts && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Try asking
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt, true)}
                      className="cursor-pointer rounded-full border border-border bg-card px-3 py-1.5 text-left text-[11px] font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-accent hover:text-accent-foreground"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Bot className="h-3.5 w-3.5" />
                </span>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 shadow-sm">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-card p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask about packages, menus, budget..."
              aria-label="Message CaterPro Assistant"
              className="h-10 flex-1 rounded-full border border-input bg-background px-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:opacity-60 sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="glow-amethyst flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:opacity-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Chat Trigger (eye-catching pill when closed, compact X when open) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
        className={`group relative flex cursor-pointer items-center justify-center rounded-full border border-[#D8CAFF]/50 bg-gradient-to-r from-[#6E3AE0] to-[#9463FF] text-white shadow-[0_12px_32px_-6px_rgba(110,58,224,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_16px_38px_-4px_rgba(148,99,255,0.9)] active:scale-95 ${
          isOpen ? "h-14 w-14" : "h-14 gap-2.5 px-5"
        }`}
      >
        {!isOpen && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 animate-ping rounded-full bg-[#8B5CF6]/35 [animation-duration:2.6s]"
          />
        )}
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <>
            <span className="relative flex items-center justify-center">
              <MessageCircle className="h-5.5 w-5.5" />
              <Sparkles className="absolute -right-1.5 -top-1.5 h-3 w-3 text-[#CFE3AC]" />
            </span>
            <span className="text-sm font-bold tracking-tight">Ask AI</span>
            <span className="h-2 w-2 rounded-full bg-[#CFE3AC] shadow-[0_0_8px_#CFE3AC]" />
          </>
        )}
      </button>
    </div>
  );
}
