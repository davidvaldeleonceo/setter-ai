"use client";

import { useTranslations } from "next-intl";
import { MessageSquare, Bot, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ConversationItem {
  id: string;
  leadName: string;
  leadPhone: string;
  status: string;
  aiEnabled: boolean;
  lastMessage: {
    body: string;
    senderType: string;
    createdAt: Date;
  } | null;
  updatedAt: Date;
}

interface ConversationListProps {
  conversations: ConversationItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
}: ConversationListProps) {
  const t = useTranslations("conversations");

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <MessageSquare className="mb-3 h-10 w-10 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">{t("noConversations")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {conversations.map((convo) => (
        <button
          key={convo.id}
          onClick={() => onSelect(convo.id)}
          className={cn(
            "flex flex-col gap-1 border-b px-4 py-3 text-left transition-colors hover:bg-muted/50",
            selectedId === convo.id && "bg-muted"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{convo.leadName}</span>
            <div className="flex items-center gap-1.5">
              {convo.aiEnabled && (
                <Bot className="h-3 w-3 text-primary" />
              )}
              <Badge
                variant={convo.status === "active" ? "default" : "secondary"}
                className="h-5 text-[10px]"
              >
                {convo.status}
              </Badge>
            </div>
          </div>
          <span className="text-xs text-muted-foreground">
            {convo.leadPhone}
          </span>
          {convo.lastMessage && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              {convo.lastMessage.senderType === "ai" ? (
                <Bot className="h-3 w-3 shrink-0" />
              ) : convo.lastMessage.senderType === "human" ? (
                <User className="h-3 w-3 shrink-0" />
              ) : null}
              <span className="truncate">{convo.lastMessage.body}</span>
            </div>
          )}
          <span className="text-[10px] text-muted-foreground/60">
            {formatRelativeTime(convo.updatedAt)}
          </span>
        </button>
      ))}
    </div>
  );
}

function formatRelativeTime(date: Date) {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
