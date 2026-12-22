"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChatMessage, ChatThreadDetail } from "@/lib/api/chat";
import { cn } from "@/lib/cn";

const STORAGE_KEY = "0906-chat-token";
const WHATSAPP_NUMBER = "2348086392101";

const QUICK_TOPICS = [
  "Websites & Portals",
  "Standalone Mobile App",
  "Workflow Automation",
  "Pricing & Timelines",
] as const;

export function SupportChatWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [thread, setThread] = useState<ChatThreadDetail | null>(null);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showEscalation, setShowEscalation] = useState(false);
  const [escName, setEscName] = useState("");
  const [escEmail, setEscEmail] = useState("");
  const [escPhone, setEscPhone] = useState("");
  const [escCompany, setEscCompany] = useState("");
  const [escError, setEscError] = useState("");
  const [isEscalating, setIsEscalating] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const isPortalRoute = pathname?.startsWith("/portal") ?? false;

  const initSession = useCallback(async () => {
    if (thread) return;
    try {
      const savedToken =
        typeof window !== "undefined"
          ? window.localStorage.getItem(STORAGE_KEY) ?? ""
          : "";
      const res = await fetch("/api/chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorToken: savedToken }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        thread?: ChatThreadDetail;
      };
      if (json.ok && json.thread) {
        setThread(json.thread);
        if (json.thread.conversation.visitor_token) {
          window.localStorage.setItem(
            STORAGE_KEY,
            json.thread.conversation.visitor_token
          );
        }
      }
    } catch {
      // Handled gracefully when user retries sending
    }
  }, [thread]);

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen && !thread) {
      void initSession();
    }
  };

  // Real-time SSE stream for live agent replies
  useEffect(() => {
    const token = thread?.conversation.visitor_token;
    if (!isOpen || !token || token.startsWith("local_")) return;

    const es = new EventSource(
      `/api/chat/stream?token=${encodeURIComponent(token)}`
    );
    es.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data) as {
          type?: string;
          message?: ChatMessage;
          status?: ChatThreadDetail["conversation"]["status"];
        };
        if (parsed.message) {
          const incoming = parsed.message;
          setThread((prev) => {
            if (!prev) return prev;
            if (prev.messages.some((m) => m.id === incoming.id)) return prev;
            return {
              conversation: parsed.status
                ? { ...prev.conversation, status: parsed.status }
                : prev.conversation,
              messages: [...prev.messages, incoming],
            };
          });
        }
      } catch {
        // Ignore heartbeat / malformed frames
      }
    };

    return () => {
      es.close();
    };
  }, [isOpen, thread?.conversation.visitor_token]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thread?.messages.length, showEscalation, isOpen]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    let activeToken = thread?.conversation.visitor_token ?? "";
    if (!activeToken) {
      await initSession();
      activeToken =
        window.localStorage.getItem(STORAGE_KEY) ?? `local_${crypto.randomUUID()}`;
    }

    const optimisticMsg: ChatMessage = {
      id: `opt_${crypto.randomUUID()}`,
      conversation_id: thread?.conversation.id ?? "pending",
      sender_type: "visitor",
      sender_name: thread?.conversation.visitor_name || "You",
      body: trimmed,
      created_at: new Date().toISOString(),
    };

    setThread((prev) =>
      prev
        ? { ...prev, messages: [...prev.messages, optimisticMsg] }
        : prev
    );
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorToken: activeToken, body: trimmed }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        thread?: ChatThreadDetail;
        localReply?: ChatMessage;
      };
      if (json.ok && json.thread) {
        setThread(json.thread);
      } else if (json.ok && json.localReply) {
        setThread((prev) =>
          prev
            ? { ...prev, messages: [...prev.messages, json.localReply!] }
            : prev
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleEscalate = async (e: React.FormEvent) => {
    e.preventDefault();
    setEscError("");
    if (escName.trim().length < 2 || (!escEmail.trim() && !escPhone.trim())) {
      setEscError("Enter your name and either an email or WhatsApp number.");
      return;
    }

    const token = thread?.conversation.visitor_token ?? "";
    setIsEscalating(true);
    try {
      const res = await fetch("/api/chat/escalate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorToken: token,
          name: escName.trim(),
          email: escEmail.trim(),
          phone: escPhone.trim(),
          company: escCompany.trim(),
          topic: thread?.conversation.topic || "Live Support",
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        thread?: ChatThreadDetail;
      };
      if (!res.ok || !json.ok) {
        setEscError(json.error ?? "Unable to connect right now. Try WhatsApp below.");
        return;
      }
      if (json.thread) {
        setThread(json.thread);
      }
      setShowEscalation(false);
    } catch {
      setEscError("Connection issue. You can continue directly on WhatsApp below.");
    } finally {
      setIsEscalating(false);
    }
  };

  const whatsappHref = useMemo(() => {
    const lastUserMsg = [...(thread?.messages ?? [])]
      .reverse()
      .find((m) => m.sender_type === "visitor")?.body;
    const summary = lastUserMsg
      ? `Hello 0906 Technologies, I need help with: ${lastUserMsg}`
      : "Hello 0906 Technologies, I would like to speak with your team.";
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summary)}`;
  }, [thread?.messages]);

  if (isPortalRoute) return null;

  const statusLabel =
    thread?.conversation.status === "open" ||
    thread?.conversation.status === "assigned"
      ? "Live Support Active"
      : thread?.conversation.status === "resolved"
        ? "Resolved"
        : "Automated Concierge";

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {isOpen && (
        <div
          role="dialog"
          aria-label="0906 Technologies Live Support"
          className="mb-3 flex h-[32rem] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-lg"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line bg-canvas px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-signal font-mono text-[10px] font-bold text-white">
                0906
              </span>
              <div>
                <p className="text-xs font-semibold text-light">
                  0906 Live Support
                </p>
                <p className="flex items-center gap-1.5 font-mono text-[10px] text-emerald">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
                  {statusLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close support chat"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-line text-xs text-light-muted transition-colors hover:border-line-strong hover:text-light"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {(thread?.messages ?? []).map((msg) => {
              const isVisitor = msg.sender_type === "visitor";
              const isSystem = msg.sender_type === "system";
              if (isSystem) {
                return (
                  <div
                    key={msg.id}
                    className="rounded-lg border border-emerald/25 bg-emerald/10 px-3 py-2 text-center text-[11px] text-emerald"
                  >
                    {msg.body}
                  </div>
                );
              }
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex flex-col",
                    isVisitor ? "items-end" : "items-start"
                  )}
                >
                  <span className="mb-1 font-mono text-[9px] tracking-wider text-light-muted uppercase">
                    {msg.sender_name}
                  </span>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                      isVisitor
                        ? "rounded-br-sm bg-signal text-white"
                        : "rounded-bl-sm border border-line bg-canvas text-light"
                    )}
                  >
                    {msg.body}
                  </div>
                </div>
              );
            })}

            {/* Quick Topic Chips (shown early in bot mode) */}
            {(thread?.messages.length ?? 0) <= 2 &&
              thread?.conversation.status === "bot" && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => void sendMessage(topic)}
                      className="cursor-pointer rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-medium text-light-muted transition-colors hover:border-signal hover:text-signal"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              )}

            {/* Inline Live Agent Escalation Form */}
            {showEscalation && (
              <form
                onSubmit={handleEscalate}
                className="space-y-2.5 rounded-xl border border-line bg-canvas p-3.5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-light">
                    Connect with Live Support
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowEscalation(false)}
                    className="cursor-pointer text-[11px] text-light-muted hover:text-light"
                  >
                    Cancel
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={escName}
                  onChange={(e) => setEscName(e.target.value)}
                  placeholder="Your full name *"
                  className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none"
                />
                <input
                  type="email"
                  value={escEmail}
                  onChange={(e) => setEscEmail(e.target.value)}
                  placeholder="Work email (or WhatsApp below)"
                  className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="tel"
                    value={escPhone}
                    onChange={(e) => setEscPhone(e.target.value)}
                    placeholder="WhatsApp / Phone"
                    className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none"
                  />
                  <input
                    type="text"
                    value={escCompany}
                    onChange={(e) => setEscCompany(e.target.value)}
                    placeholder="Company (optional)"
                    className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none"
                  />
                </div>
                {escError && (
                  <p className="text-[11px] text-amber-500">{escError}</p>
                )}
                <button
                  type="submit"
                  disabled={isEscalating}
                  className="w-full cursor-pointer rounded-lg bg-signal px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {isEscalating ? "Connecting..." : "Start Live Chat"}
                </button>
              </form>
            )}
          </div>

          {/* Escalation & WhatsApp Bar */}
          <div className="flex items-center justify-between gap-2 border-t border-line bg-canvas/70 px-3.5 py-2">
            {thread?.conversation.status === "bot" && !showEscalation ? (
              <button
                type="button"
                onClick={() => setShowEscalation(true)}
                className="cursor-pointer font-mono text-[10px] font-semibold text-signal uppercase hover:underline"
              >
                Connect to Live Agent &rarr;
              </button>
            ) : (
              <span className="font-mono text-[10px] text-light-muted">
                Direct Support
              </span>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald transition-colors hover:bg-emerald/20"
            >
              WhatsApp &nearr;
            </a>
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-line bg-surface p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write a message..."
              aria-label="Chat message"
              className="min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="cursor-pointer rounded-xl bg-signal px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-label="Open live support chat"
        className="flex cursor-pointer items-center gap-2.5 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-xs font-semibold text-light shadow-md transition-transform hover:scale-[1.02]"
      >
        <span className="h-2 w-2 rounded-full bg-emerald" />
        <span>{isOpen ? "Hide Support" : "Live Support"}</span>
      </button>
    </div>
  );
}
