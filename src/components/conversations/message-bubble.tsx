"use client";

import { Bot, User, Check, CheckCheck, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  body: string;
  direction: "inbound" | "outbound";
  senderType: "lead" | "ai" | "human";
  deliveryStatus: string;
  createdAt: Date;
}

const STATUS_ICONS = {
  pending: Clock,
  sent: Check,
  delivered: CheckCheck,
  read: CheckCheck,
  failed: AlertCircle,
};

export function MessageBubble({
  body,
  direction,
  senderType,
  deliveryStatus,
  createdAt,
}: MessageBubbleProps) {
  const isOutbound = direction === "outbound";
  const StatusIcon = STATUS_ICONS[deliveryStatus as keyof typeof STATUS_ICONS] ?? Clock;

  return (
    <div
      className={cn(
        "flex gap-2",
        isOutbound ? "justify-end" : "justify-start"
      )}
    >
      {!isOutbound && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
          <User className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      )}

      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2",
          isOutbound
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md bg-muted"
        )}
      >
        {isOutbound && senderType !== "human" && (
          <div className="mb-1 flex items-center gap-1 text-[10px] opacity-70">
            <Bot className="h-3 w-3" />
            <span>AI</span>
          </div>
        )}
        <p className="whitespace-pre-wrap text-sm">{body}</p>
        <div
          className={cn(
            "mt-1 flex items-center justify-end gap-1 text-[10px]",
            isOutbound ? "text-primary-foreground/60" : "text-muted-foreground"
          )}
        >
          <span>{formatTime(createdAt)}</span>
          {isOutbound && (
            <StatusIcon
              className={cn(
                "h-3 w-3",
                deliveryStatus === "read" && "text-blue-400",
                deliveryStatus === "failed" && "text-red-400"
              )}
            />
          )}
        </div>
      </div>

      {isOutbound && senderType === "human" && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <User className="h-3.5 w-3.5 text-primary" />
        </div>
      )}
      {isOutbound && senderType === "ai" && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Bot className="h-3.5 w-3.5 text-primary" />
        </div>
      )}
    </div>
  );
}

function formatTime(date: Date) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
