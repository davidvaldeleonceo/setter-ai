"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MessageSquare } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ConversationList } from "@/components/conversations/conversation-list";
import { ChatWindow } from "@/components/conversations/chat-window";
import { useConversations } from "@/hooks/use-conversations";

interface ConversationsClientProps {
  teamId: string;
  locale: string;
}

export function ConversationsClient({ teamId, locale }: ConversationsClientProps) {
  const t = useTranslations("conversations");
  const { data: conversations, isLoading } = useConversations(teamId);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-8rem)] flex-col">
        <Skeleton className="mb-4 h-8 w-48" />
        <div className="flex flex-1 overflow-hidden rounded-lg border">
          <div className="w-80 shrink-0 border-r p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
          <div className="flex-1" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <h1 className="mb-4 text-2xl font-bold">{t("title")}</h1>

      <div className="flex flex-1 overflow-hidden rounded-lg border">
        {/* Conversation list (desktop sidebar) */}
        <div className="hidden w-80 shrink-0 overflow-y-auto border-r md:block">
          <ConversationList
            conversations={conversations ?? []}
            selectedId={selectedId ?? undefined}
            onSelect={setSelectedId}
          />
        </div>

        {/* Mobile: show list or chat */}
        <div className="flex flex-1 flex-col md:hidden">
          {selectedId ? (
            <ChatWindow
              conversationId={selectedId}
              teamId={teamId}
              locale={locale}
              onBack={() => setSelectedId(null)}
            />
          ) : (
            <div className="overflow-y-auto">
              <ConversationList
                conversations={conversations ?? []}
                onSelect={setSelectedId}
              />
            </div>
          )}
        </div>

        {/* Desktop: chat area */}
        <div className="hidden flex-1 md:flex">
          {selectedId ? (
            <ChatWindow
              conversationId={selectedId}
              teamId={teamId}
              locale={locale}
            />
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <div className="text-center">
                <MessageSquare className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  Select a conversation to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
