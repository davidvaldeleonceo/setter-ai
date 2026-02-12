import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { teams, leads, conversations, messages } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import {
  extractMessages,
  type WhatsAppWebhookPayload,
} from "@/lib/whatsapp/webhook-handler";
import { aiQueue } from "@/lib/jobs/queue";
import { verifyHmacSha256 } from "@/lib/crypto";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  // WhatsApp webhook verification
  const searchParams = request.nextUrl.searchParams;
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && token && expectedToken && token === expectedToken) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(request: NextRequest) {
  // Rate limit: 100 requests per minute per IP
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const rl = rateLimit(`wa-webhook:${ip}`, 100, 60_000);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  try {
    const rawBody = await request.text();

    // Verify signature if WHATSAPP_APP_SECRET is configured
    const appSecret = process.env.WHATSAPP_APP_SECRET;
    if (appSecret) {
      const signature = request.headers.get("x-hub-signature-256") ?? "";
      if (!signature || !verifyHmacSha256(rawBody, signature, appSecret)) {
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 }
        );
      }
    }

    const payload: WhatsAppWebhookPayload = JSON.parse(rawBody);
    const extracted = extractMessages(payload);

    for (const msg of extracted) {
      // 1. Resolve team by phone_number_id
      const team = await db.query.teams.findFirst({
        where: eq(teams.whatsappPhoneNumberId, msg.phoneNumberId),
      });

      if (!team) continue;

      // 2. Process lead + conversation + message in a transaction
      const phone = msg.from.startsWith("+") ? msg.from : `+${msg.from}`;

      const { lead, conversation } = await db.transaction(async (tx) => {
        // Find lead by phone
        let lead = await tx.query.leads.findFirst({
          where: and(eq(leads.teamId, team.id), eq(leads.phone, phone)),
        });

        // If no lead exists, create one from the incoming message
        if (!lead) {
          const [newLead] = await tx
            .insert(leads)
            .values({
              teamId: team.id,
              name: msg.contactName,
              phone,
              source: "api",
              stage: "new",
            })
            .returning();
          lead = newLead;
        }

        // Find or create conversation
        let conversation = await tx.query.conversations.findFirst({
          where: and(
            eq(conversations.teamId, team.id),
            eq(conversations.leadId, lead.id),
            eq(conversations.status, "active")
          ),
        });

        if (!conversation) {
          const [newConvo] = await tx
            .insert(conversations)
            .values({
              teamId: team.id,
              leadId: lead.id,
              status: "active",
              aiEnabled: true,
              aiMode: "qualification",
            })
            .returning();
          conversation = newConvo;
        }

        // Insert inbound message
        await tx.insert(messages).values({
          teamId: team.id,
          conversationId: conversation.id,
          leadId: lead.id,
          direction: "inbound",
          senderType: "lead",
          body: msg.body,
          deliveryStatus: "delivered",
          whatsappMessageId: msg.messageId,
        });

        // Update conversation timestamp and 24-hour window
        await tx
          .update(conversations)
          .set({
            updatedAt: new Date(),
            customerWindowExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          })
          .where(eq(conversations.id, conversation.id));

        // Update lead stage if still "new"
        if (lead.stage === "new") {
          await tx
            .update(leads)
            .set({ stage: "contacted", updatedAt: new Date() })
            .where(eq(leads.id, lead.id));
        }

        return { lead, conversation };
      });

      // Queue AI response if enabled (outside transaction)
      if (conversation.aiEnabled) {
        await aiQueue.add("process-message", {
          conversationId: conversation.id,
          teamId: team.id,
          leadId: lead.id,
          messageBody: msg.body,
        });
      }
    }

    // Process status updates (delivery receipts)
    for (const entry of payload.entry) {
      for (const change of entry.changes) {
        if (!change.value.statuses) continue;
        for (const status of change.value.statuses) {
          await db
            .update(messages)
            .set({
              deliveryStatus: status.status as "sent" | "delivered" | "read" | "failed",
            })
            .where(eq(messages.whatsappMessageId, status.id));
        }
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("WhatsApp webhook error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
