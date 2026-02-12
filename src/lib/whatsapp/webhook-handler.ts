export interface WhatsAppWebhookPayload {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        contacts?: Array<{
          profile: { name: string };
          wa_id: string;
        }>;
        messages?: Array<{
          from: string;
          id: string;
          timestamp: string;
          text?: { body: string };
          type: string;
        }>;
        statuses?: Array<{
          id: string;
          status: string;
          timestamp: string;
        }>;
      };
      field: string;
    }>;
  }>;
}

export function extractMessages(payload: WhatsAppWebhookPayload) {
  const messages: Array<{
    phoneNumberId: string;
    from: string;
    messageId: string;
    body: string;
    contactName: string;
  }> = [];

  for (const entry of payload.entry) {
    for (const change of entry.changes) {
      if (change.field !== "messages") continue;

      const { value } = change;
      const phoneNumberId = value.metadata.phone_number_id;

      if (!value.messages) continue;

      for (const msg of value.messages) {
        if (msg.type !== "text" || !msg.text) continue;

        const contact = value.contacts?.find((c) => c.wa_id === msg.from);

        messages.push({
          phoneNumberId,
          from: msg.from,
          messageId: msg.id,
          body: msg.text.body,
          contactName: contact?.profile.name ?? "Unknown",
        });
      }
    }
  }

  return messages;
}
