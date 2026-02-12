"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Bot, User, Phone, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";
import {
  useConversation,
  useMessages,
  useSendMessage,
  useToggleAi,
} from "@/hooks/use-conversations";
import Link from "next/link";

interface ChatWindowProps {
  conversationId: string;
  teamId: string;
  locale: string;
  onBack?: () => void;
}

export function ChatWindow({
  conversationId,
  teamId,
  locale,
  onBack,
}: ChatWindowProps) {
  const t = useTranslations("conversations");
  const { data: conversation, isLoading: convoLoading } = useConversation(
    conversationId,
    teamId
  );
  const { data: messageList, isLoading: messagesLoading } =
    useMessages(conversationId);
  const sendMessage = useSendMessage();
  const toggleAi = useToggleAi();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messageList]);

  if (convoLoading) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b p-4">
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="flex-1 space-y-4 p-4">
          <Skeleton className="ml-auto h-12 w-48" />
          <Skeleton className="h-12 w-48" />
          <Skeleton className="ml-auto h-12 w-48" />
        </div>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Conversation not found
      </div>
    );
  }

  const handleSend = (body: string) => {
    sendMessage.mutate({
      conversationId,
      teamId,
      leadId: conversation.leadId,
      body,
      senderType: "human",
    });
  };

  const handleToggleAi = () => {
    toggleAi.mutate({
      conversationId,
      teamId,
      aiEnabled: !conversation.aiEnabled,
    });
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <Link
              href={`/${locale}/leads/${conversation.leadId}`}
              className="text-sm font-medium hover:underline"
            >
              {conversation.leadName}
            </Link>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Phone className="h-3 w-3" />
              {conversation.leadPhone}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={conversation.aiEnabled ? "default" : "outline"}>
            {conversation.aiEnabled ? (
              <>
                <Bot className="mr-1 h-3 w-3" /> {t("aiHandling")}
              </>
            ) : (
              <>
                <User className="mr-1 h-3 w-3" /> Manual
              </>
            )}
          </Badge>
          <Button variant="outline" size="sm" onClick={handleToggleAi}>
            {conversation.aiEnabled ? t("humanTakeover") : t("handBackToAi")}
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {messagesLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-48" />
            ))}
          </div>
        ) : !messageList || messageList.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No messages yet. Send the first message below.
          </div>
        ) : (
          <div className="space-y-3">
            {messageList.map((msg) => (
              <MessageBubble
                key={msg.id}
                body={msg.body}
                direction={msg.direction}
                senderType={msg.senderType}
                deliveryStatus={msg.deliveryStatus}
                createdAt={msg.createdAt}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <MessageInput
        onSend={handleSend}
        disabled={sendMessage.isPending || conversation.status === "closed"}
      />
    </div>
  );
}
