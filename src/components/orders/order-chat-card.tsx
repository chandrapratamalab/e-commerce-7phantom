"use client";

import { useEffect, useRef, useState } from "react";
import {
  Headset,
  Info,
  Loader2,
  Lock,
  MessageSquare,
  MessageSquarePlus,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { sendOrderMessageAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Order, OrderMessage } from "@/lib/data/types";
import { cn } from "cn";

interface OrderChatCardProps {
  order: Order;
  role?: "customer" | "admin";
  className?: string;
}

const QUICK_SUGGESTIONS = [
  "My in-game Riot ID / Gamer Tag is: ",
  "Can you confirm the estimated delivery time?",
  "Need help with license key activation.",
];

export function OrderChatCard({
  order,
  role = "customer",
  className,
}: OrderChatCardProps) {
  const [messages, setMessages] = useState<OrderMessage[]>(order.messages ?? []);
  const [prevOrderMessages, setPrevOrderMessages] = useState(order.messages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync state during render when props change
  if (order.messages !== prevOrderMessages) {
    setPrevOrderMessages(order.messages);
    setMessages(order.messages ?? []);
  }

  // Auto scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text || isSending) return;

    setIsSending(true);
    setError(null);

    // Optimistic message
    const tempId = `temp_${Date.now()}`;
    const optimisticMsg: OrderMessage = {
      id: tempId,
      orderId: order.id,
      senderId: role === "admin" ? "usr_admin" : order.userId,
      senderName: role === "admin" ? "7PHANTOM Dispatch" : "You",
      senderRole: role,
      message: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setInput("");

    try {
      const res = await sendOrderMessageAction(order.id, text, role);
      if (!res.ok) {
        setError(res.error);
        // Rollback optimistic message on error
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        setInput(text);
      } else {
        // Replace temp with confirmed
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? res.message : m)),
        );
      }
    } catch {
      setError("Failed to send message. Please try again.");
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInput(text);
    } finally {
      setIsSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleApplySuggestion(s: string) {
    setInput(s);
  }

  const isService =
    order.deliveryMethod === "manual" ||
    order.product?.productType === "service";

  return (
    <div
      id="order-chat"
      className={cn(
        "rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm",
        className,
      )}
    >
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <MessageSquare className="size-5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-semibold tracking-tight text-foreground">
              {role === "admin"
                ? "Customer Discussion & Dispatch"
                : "Order Discussion & Dispatch"}
            </h3>
            <p className="text-xs text-muted-foreground">
              Direct line between customer and 7PHANTOM fulfillment operators.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-[11px] font-medium text-success">
            <span className="size-1.5 rounded-full bg-success animate-pulse" />
            Operators Online
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-secondary px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
            <Lock className="size-3" />
            Encrypted
          </span>
        </div>
      </div>

      {/* Notice for Manual Services (e.g. Boosting / Account Coordination) */}
      {isService && role === "customer" ? (
        <div className="mt-4 rounded-xl border border-info/30 bg-info/10 p-3.5 text-xs text-info flex items-start gap-2.5">
          <Info className="size-4 shrink-0 mt-0.5 text-info" />
          <div className="leading-relaxed">
            <p className="font-semibold text-info">
              Fulfillment Coordination Required
            </p>
            <p className="mt-0.5 text-muted-foreground">
              This order involves manual execution or account boosting. Please
              provide your in-game username, Riot ID, or server details in the
              chat below so our operators can initiate delivery.
            </p>
          </div>
        </div>
      ) : null}

      {/* Messages Thread Container */}
      <div className="mt-4 flex flex-col gap-3 max-h-88 min-h-48 overflow-y-auto rounded-xl border border-border/70 bg-secondary/20 p-4">
        {messages.length === 0 ? (
          <div className="my-auto flex flex-col items-center justify-center py-8 text-center text-xs text-muted-foreground">
            <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
              <MessageSquarePlus className="size-5" />
            </div>
            <p className="mt-2.5 font-medium text-foreground">
              No messages yet
            </p>
            <p className="mt-1 max-w-xs text-muted-foreground">
              Have questions regarding activation, delivery status, or custom
              instructions? Leave a message below.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.senderRole === "system") {
              return (
                <div
                  key={msg.id}
                  className="my-1 mx-auto flex items-center gap-2 rounded-full border border-border/70 bg-secondary/80 px-3.5 py-1 text-center font-sans text-[11px] text-muted-foreground"
                >
                  <Sparkles className="size-3 text-info" />
                  <span>{msg.message}</span>
                  <span className="font-mono text-[10px] text-muted-foreground/70">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            }

            const isMe =
              (role === "customer" && msg.senderRole === "customer") ||
              (role === "admin" && msg.senderRole === "admin");

            return (
              <div
                key={msg.id}
                className={cn(
                  "flex flex-col gap-1 max-w-[85%]",
                  isMe ? "ml-auto items-end" : "mr-auto items-start",
                )}
              >
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground px-1">
                  {!isMe ? (
                    msg.senderRole === "admin" ? (
                      <span className="flex items-center gap-1 font-semibold text-primary">
                        <Headset className="size-3" />
                        {msg.senderName}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 font-semibold text-foreground">
                        <User className="size-3 text-muted-foreground" />
                        {msg.senderName}
                      </span>
                    )
                  ) : (
                    <span>You</span>
                  )}
                  <span>·</span>
                  <span className="font-mono text-[10px]">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div
                  className={cn(
                    "rounded-2xl p-3 text-xs leading-relaxed",
                    isMe
                      ? "rounded-br-xs bg-primary/15 text-foreground border border-primary/30"
                      : "rounded-bl-xs bg-card text-foreground border border-border shadow-xs",
                  )}
                >
                  <p className="whitespace-pre-wrap break-words">
                    {msg.message}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts (Customer view only) */}
      {role === "customer" && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Quick prompts:
          </span>
          {QUICK_SUGGESTIONS.map((suggestion, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplySuggestion(suggestion)}
              disabled={isSending}
              className="rounded-lg border border-border/80 bg-secondary/50 px-2.5 py-1 text-[11px] text-muted-foreground transition hover:border-primary/50 hover:bg-secondary hover:text-foreground disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <div className="mt-3 space-y-2">
        {error ? (
          <p className="text-xs text-danger font-medium">{error}</p>
        ) : null}

        <div className="relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              role === "admin"
                ? "Reply to customer as 7PHANTOM Dispatch... (Enter to send)"
                : "Type your message, gamer tag, or delivery inquiry... (Enter to send)"
            }
            maxLength={600}
            rows={2}
            className="min-h-18 resize-none pr-14 text-xs font-sans placeholder:text-muted-foreground"
          />

          <Button
            type="button"
            size="sm"
            onClick={handleSend}
            disabled={!input.trim() || isSending}
            className="absolute bottom-2.5 right-2.5 size-8 p-0 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
            title="Send message"
          >
            {isSending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
          </Button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            {role === "admin"
              ? "Messages will be delivered instantly to the customer's order portal."
              : "Private channel · Encrypted and logged under your order reference."}
          </span>
          <span className="font-mono tabular-nums">
            {input.length} / 600
          </span>
        </div>
      </div>
    </div>
  );
}
