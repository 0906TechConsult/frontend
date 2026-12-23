"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  ChatConversation,
  ChatStatus,
  ChatThreadDetail,
} from "@/lib/api/chat";
import { cn } from "@/lib/cn";
import { adminApi } from "./portalApi";

const CHAT_STATUS_STYLE: Record<ChatStatus, string> = {
  bot: "border-line bg-surface-card text-light-muted",
  open: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  assigned: "border-signal/30 bg-signal-soft text-signal",
  resolved: "border-emerald/30 bg-emerald/10 text-emerald",
};

export function LiveSupportTab({
  onError,
}: {
  onError: (msg: string) => void;
}) {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [channelFilter, setChannelFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [thread, setThread] = useState<ChatThreadDetail | null>(null);
  const [replyText, setReplyText] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [sendingReply, setSendingReply] = useState(false);

  const loadConversations = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (channelFilter !== "all") params.set("channel", channelFilter);
      const data = await adminApi<ChatConversation[]>(
        `chat/conversations?${params.toString()}`
      );
      setConversations(Array.isArray(data) ? data : []);
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to load support threads."
      );
    } finally {
      setLoadingList(false);
    }
  }, [statusFilter, channelFilter, onError]);

  const loadThread = useCallback(
    async (id: string) => {
      try {
        const data = await adminApi<ChatThreadDetail>(
          `chat/conversations/${id}`
        );
        setThread(data);
      } catch (err) {
        onError(
          err instanceof Error ? err.message : "Failed to load conversation."
        );
      }
    },
    [onError]
  );

  useEffect(() => {
    let active = true;
    async function syncList() {
      if (!active) return;
      await loadConversations();
    }
    void syncList();
    const timer = setInterval(() => {
      void loadConversations();
      if (selectedId) {
        void loadThread(selectedId);
      }
    }, 6000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [loadConversations, loadThread, selectedId]);

  const handleSelectConversation = (id: string) => {
    setSelectedId(id);
    void loadThread(id);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !replyText.trim() || sendingReply) return;
    setSendingReply(true);
    try {
      const updated = await adminApi<ChatThreadDetail>(
        `chat/conversations/${selectedId}/reply`,
        {
          method: "POST",
          body: JSON.stringify({ body: replyText.trim() }),
        }
      );
      setThread(updated);
      setReplyText("");
      void loadConversations();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to send reply.");
    } finally {
      setSendingReply(false);
    }
  };

  const handleStatusChange = async (nextStatus: ChatStatus) => {
    if (!selectedId) return;
    try {
      const updatedConv = await adminApi<ChatConversation>(
        `chat/conversations/${selectedId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      setThread((prev) =>
        prev ? { ...prev, conversation: updatedConv } : prev
      );
      void loadConversations();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Conversation Queue */}
      <div className="flex flex-col rounded-2xl border border-line bg-surface lg:col-span-5">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-light">
                Live Support &amp; WhatsApp
              </h2>
              <p className="mt-0.5 text-xs text-light-muted">
                Web concierge escalations and WhatsApp Cloud API threads.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadConversations()}
              className="cursor-pointer rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-mono text-[11px] text-light-muted transition-colors hover:border-signal hover:text-light"
            >
              Refresh
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <div className="relative">
              <select
                aria-label="Filter by channel"
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                className="appearance-none rounded-lg border border-line bg-canvas py-1.5 pl-2.5 pr-8 text-xs text-light focus:border-signal focus:outline-none"
              >
                <option value="all">All Channels</option>
                <option value="web">Web Chat</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-light-muted"
              >
                <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="relative">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none rounded-lg border border-line bg-canvas py-1.5 pl-2.5 pr-8 text-xs text-light focus:border-signal focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open Queue</option>
                <option value="assigned">Assigned</option>
                <option value="bot">Automated Bot</option>
                <option value="resolved">Resolved</option>
              </select>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-light-muted"
              >
                <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && "Notification" in window) {
                  void Notification.requestPermission();
                }
              }}
              className="cursor-pointer rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-light transition-colors hover:border-signal hover:text-signal"
            >
              Enable Alerts
            </button>
          </div>
        </div>

        <div className="max-h-136 flex-1 divide-y divide-line overflow-y-auto">
          {loadingList && conversations.length === 0 ? (
            <p className="p-6 text-center text-xs text-light-muted">
              Loading live conversations...
            </p>
          ) : conversations.length === 0 ? (
            <p className="p-6 text-center text-xs text-light-muted">
              No live support or WhatsApp conversations yet.
            </p>
          ) : (
            conversations.map((conv) => {
              const isSelected = conv.id === selectedId;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => handleSelectConversation(conv.id)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1.5 p-4 text-left transition-colors",
                    isSelected ? "bg-signal-soft/40" : "hover:bg-canvas/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase",
                          conv.channel === "whatsapp"
                            ? "bg-emerald/15 text-emerald"
                            : "bg-signal-soft text-signal"
                        )}
                      >
                        {conv.channel}
                      </span>
                      <span className="text-sm font-semibold text-light">
                        {conv.visitor_name || "Website Visitor"}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                        CHAT_STATUS_STYLE[conv.status]
                      )}
                    >
                      {conv.status}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-xs text-light-muted">
                    {conv.last_message || conv.topic || "New conversation"}
                  </p>

                  <div className="flex items-center justify-between font-mono text-[10px] text-light-muted">
                    <span>{conv.visitor_email || conv.visitor_phone || "Anonymous"}</span>
                    <div className="flex items-center gap-2">
                      {(conv.status === "open" || conv.status === "assigned") && (() => {
                        const mins = Math.max(
                          0,
                          Math.floor(
                            (Date.now() - new Date(conv.last_message_at).getTime()) /
                              60000
                          )
                        );
                        const tone =
                          mins >= 5
                            ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                            : mins >= 2
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
                        return (
                          <span
                            className={cn(
                              "rounded-full border px-1.5 py-0.5 text-[9px] font-semibold",
                              tone
                            )}
                          >
                            {mins === 0 ? "Just now" : `${mins}m SLA`}
                          </span>
                        );
                      })()}
                      <span>
                        {new Date(conv.last_message_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Active Thread & Reply Composer */}
      <div className="flex min-h-136 flex-col rounded-2xl border border-line bg-surface lg:col-span-7">
        {!thread ? (
          <div className="flex flex-1 items-center justify-center p-8 text-center">
            <div>
              <p className="text-sm font-semibold text-light">
                Select a conversation
              </p>
              <p className="mt-1 text-xs text-light-muted">
                Inspect visitor history and reply directly via Web SSE or
                WhatsApp Cloud API.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Thread Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:p-5">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-light">
                    {thread.conversation.visitor_name || "Website Visitor"}
                  </h3>
                  <span className="rounded-md bg-canvas px-2 py-0.5 font-mono text-[10px] text-light-muted uppercase">
                    {thread.conversation.channel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-light-muted">
                  {[
                    thread.conversation.company_name,
                    thread.conversation.visitor_email,
                    thread.conversation.visitor_phone,
                  ]
                    .filter(Boolean)
                    .join(" • ") || "Visitor details not yet captured"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {thread.conversation.status !== "resolved" ? (
                  <button
                    type="button"
                    onClick={() => void handleStatusChange("resolved")}
                    className="cursor-pointer rounded-lg border border-emerald/30 bg-emerald/10 px-3 py-1.5 text-xs font-medium text-emerald transition-colors hover:bg-emerald/20"
                  >
                    Mark Resolved
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleStatusChange("open")}
                    className="cursor-pointer rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-light-muted hover:text-light"
                  >
                    Reopen
                  </button>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              {thread.messages.map((msg) => {
                const isAgent = msg.sender_type === "agent";
                const isSystem = msg.sender_type === "system";
                if (isSystem) {
                  return (
                    <div
                      key={msg.id}
                      className="rounded-lg border border-line bg-canvas px-3 py-2 text-center text-xs text-light-muted"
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
                      isAgent ? "items-end" : "items-start"
                    )}
                  >
                    <span className="mb-1 font-mono text-[10px] text-light-muted">
                      {msg.sender_name} •{" "}
                      {new Date(msg.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed sm:text-sm",
                        isAgent
                          ? "rounded-br-sm bg-signal text-white"
                          : "rounded-bl-sm border border-line bg-canvas text-light"
                      )}
                    >
                      {msg.body}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply Composer */}
            <form
              onSubmit={handleSendReply}
              className="flex items-center gap-2 border-t border-line p-4"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={
                  thread.conversation.channel === "whatsapp"
                    ? "Reply to customer on WhatsApp..."
                    : "Reply to visitor live..."
                }
                className="min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-light placeholder:text-light-muted focus:border-signal focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                disabled={sendingReply || !replyText.trim()}
                className="cursor-pointer rounded-xl bg-signal px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
              >
                {sendingReply ? "Sending..." : "Send Reply"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
