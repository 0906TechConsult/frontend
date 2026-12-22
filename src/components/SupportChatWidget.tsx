"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChatMessage, ChatThreadDetail } from "@/lib/api/chat";
import { cn } from "@/lib/cn";

const STORAGE_KEY = "0906-chat-token";
const WHATSAPP_NUMBER = "2348086392101";

const QUICK_TOPICS = [
  { key: "1", label: "Websites & Portals", escalate: false },
  { key: "2", label: "Standalone Mobile App", escalate: false },
  { key: "3", label: "Billing & Renewals", escalate: false },
  { key: "4", label: "Report an Issue", escalate: false },
  { key: "5", label: "Connect to Live Support", escalate: true },
] as const;

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("h-3.5 w-3.5 shrink-0", className)}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.75 14.08c-.24.68-1.4 1.3-1.95 1.38-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.03.9 2.18.08.15.13.32.03.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1.01 2.08 1.32 2.38 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.49.22.56.34.07.13.07.72-.17 1.4Z" />
    </svg>
  );
}

function ChatBubbleIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-4 w-4 shrink-0", className)}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
    </svg>
  );
}

function SendPaperPlaneIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-3.5 w-3.5 shrink-0", className)}
    >
      <path d="M22 2 11 13" />
      <path d="m22 2-7 20-4-9-9-4Z" />
    </svg>
  );
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-3.5 w-3.5 shrink-0", className)}
    >
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </svg>
  );
}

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
  const [sessionEnded, setSessionEnded] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [isEscalating, setIsEscalating] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const isPortalRoute = pathname?.startsWith("/portal") ?? false;

  const initSession = useCallback(
    async (forceFresh = false) => {
      if (thread && !forceFresh) return;
      try {
        const savedToken =
          !forceFresh && typeof window !== "undefined"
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
        // Handled gracefully on retry
      }
    },
    [thread]
  );

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen && !thread) {
      void initSession();
    }
  };

  const handleResetChat = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setThread(null);
    setShowEscalation(false);
    setEscError("");
    setSessionEnded(false);
    setRating(0);
    setRatingSubmitted(false);
    void initSession(true);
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
        // Ignore heartbeat frames
      }
    };

    // Fallback live sync every 3s so agent replies always arrive even if SSE drops or is buffered
    const syncTimer = window.setInterval(() => {
      void fetch("/api/chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorToken: token }),
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: { ok?: boolean; thread?: ChatThreadDetail } | null) => {
          if (!json?.ok || !json.thread) return;
          const incoming = json.thread;
          setThread((prev) => {
            if (!prev) return incoming;
            if (
              prev.messages.length === incoming.messages.length &&
              prev.conversation.status === incoming.conversation.status
            ) {
              return prev;
            }
            return incoming;
          });
        })
        .catch(() => {
          // Next tick will retry silently
        });
    }, 3000);

    return () => {
      es.close();
      window.clearInterval(syncTimer);
    };
  }, [isOpen, thread?.conversation.visitor_token]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thread?.messages.length, showEscalation, isOpen, isSending]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    let activeToken = thread?.conversation.visitor_token ?? "";
    if (!activeToken) {
      await initSession();
      activeToken =
        window.localStorage.getItem(STORAGE_KEY) ??
        `local_${crypto.randomUUID()}`;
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
      prev ? { ...prev, messages: [...prev.messages, optimisticMsg] } : prev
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

    if (escEmail.trim()) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,24}$/.test(escEmail.trim());
      if (!emailOk) {
        setEscError("Please enter a valid email address.");
        return;
      }
    }

    if (escPhone.trim()) {
      const compactPhone = escPhone.replace(/[\s\-().]/g, "");
      if (!/^\+?[0-9]{7,15}$/.test(compactPhone)) {
        setEscError(
          "Enter a valid international phone number (7–15 digits, optional + country code)."
        );
        return;
      }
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
        setEscError(
          json.error ?? "Unable to connect right now. Try WhatsApp below."
        );
        return;
      }
      if (json.thread) {
        setThread(json.thread);
      }
      setShowEscalation(false);
    } catch {
      setEscError(
        "Connection issue. You can continue directly on WhatsApp below."
      );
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
          className="panel-fade-in mb-3 flex h-132 w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-xl"
        >
          {/* Executive Header */}
          <div className="flex items-center justify-between border-b border-line bg-canvas px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-signal text-white">
                <ChatBubbleIcon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-tight text-light">
                  0906 Live Support
                </p>
                <p className="flex items-center gap-1.5 font-mono text-[10px] text-emerald">
                  <span className="status-dot-pulse h-1.5 w-1.5 rounded-full bg-emerald" />
                  {statusLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetChat}
                title="Start new conversation"
                aria-label="Start new conversation"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-line text-light-muted transition-colors hover:border-line-strong hover:text-light"
              >
                <RefreshIcon />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close support chat"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-line text-xs text-light-muted transition-colors hover:border-line-strong hover:text-light"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4"
          >
            {(thread?.messages ?? []).map((msg) => {
              const isVisitor = msg.sender_type === "visitor";
              const isSystem = msg.sender_type === "system";
              if (isSystem) {
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-emerald/25 bg-emerald/10 px-3 py-2 text-center text-[11px] text-emerald"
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
                  <div className="mb-1 flex items-center gap-1.5 font-mono text-[9px] tracking-wider text-light-muted uppercase">
                    <span>{msg.sender_name}</span>
                    <span>•</span>
                    <span>
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed",
                      isVisitor
                        ? "rounded-br-sm bg-signal text-white"
                        : "rounded-bl-sm border border-line bg-canvas text-light"
                    )}
                  >
                    {msg.body}
                    {msg.metadata?.suggest_escalation &&
                      thread?.conversation.status === "bot" &&
                      !showEscalation && (
                        <button
                          type="button"
                          onClick={() => setShowEscalation(true)}
                          className="mt-2 block cursor-pointer font-mono text-[10px] font-semibold text-signal uppercase hover:underline"
                        >
                          Speak with our team &rarr;
                        </button>
                      )}
                  </div>
                </div>
              );
            })}

            {isSending && (
              <div className="flex flex-col items-start">
                <span className="mb-1 font-mono text-[9px] tracking-wider text-light-muted uppercase">
                  0906 Concierge
                </span>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-line bg-canvas px-3.5 py-2.5">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-light-muted" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-light-muted [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-light-muted [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {/* Quick Topic Chips */}
            {(thread?.messages.length ?? 0) <= 2 &&
              thread?.conversation.status === "bot" && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic.key}
                      type="button"
                      onClick={() => {
                        if (topic.escalate) {
                          setShowEscalation(true);
                        } else {
                          void sendMessage(topic.label);
                        }
                      }}
                      className="flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-medium text-light-muted transition-colors hover:border-signal hover:text-signal"
                    >
                      <span className="font-mono text-[10px] font-semibold text-signal">
                        {topic.key}.
                      </span>
                      <span>{topic.label}</span>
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
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-light-muted">
                  Direct Support
                </span>
                {thread?.conversation.status !== "resolved" && !sessionEnded && (
                  <button
                    type="button"
                    onClick={() => setSessionEnded(true)}
                    className="cursor-pointer rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-rose-400 transition-colors hover:bg-rose-500/20"
                  >
                    End Chat
                  </button>
                )}
              </div>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-emerald/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald transition-colors hover:bg-emerald/20"
            >
              <WhatsAppIcon />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Composer or Banking-Grade Session Ended & Rating Card */}
          {sessionEnded || thread?.conversation.status === "resolved" ? (
            <div className="space-y-3 border-t border-line bg-canvas/80 p-4 text-center">
              <p className="font-mono text-[10px] uppercase tracking-widest text-light-muted">
                Conversation Ended
              </p>
              {ratingSubmitted ? (
                <p className="text-xs font-medium text-emerald">
                  Thank you for rating your experience ({rating}/5 stars).
                </p>
              ) : (
                <>
                  <p className="text-xs text-light">
                    How was your support experience today?
                  </p>
                  <div className="flex items-center justify-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} out of 5`}
                        onClick={() => {
                          setRating(star);
                          setRatingSubmitted(true);
                        }}
                        className="cursor-pointer rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs font-semibold text-light transition-colors hover:border-signal hover:text-signal"
                      >
                        {star} ★
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={handleResetChat}
                className="w-full cursor-pointer rounded-xl bg-signal px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                Start New Conversation
              </button>
            </div>
          ) : (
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
                aria-label="Send message"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-signal px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Send</span>
                <SendPaperPlaneIcon />
              </button>
            </form>
          )}
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-label="Open live support chat"
        className="flex cursor-pointer items-center gap-2.5 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-xs font-semibold text-light shadow-lg transition-transform hover:scale-[1.02]"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
        </span>
        <ChatBubbleIcon className="h-4 w-4 text-signal" />
        <span>{isOpen ? "Hide Support" : "Live Support"}</span>
      </button>
    </div>
  );
}
