import { requireTeam } from "@/lib/auth/session";
import { ChatWindow } from "@/components/conversations/chat-window";

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const { teamId } = await requireTeam();

  return (
    <div className="h-[calc(100vh-8rem)]">
      <ChatWindow conversationId={id} teamId={teamId} locale={locale} />
    </div>
  );
}
