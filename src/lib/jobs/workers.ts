import { Worker } from "bullmq";
import { db } from "@/lib/db";
import {
  conversations,
  messages,
  leads,
  qualificationConfigs,
} from "@/lib/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { qualifyLead } from "@/lib/ai/qualify";
import { sendWhatsAppMessage } from "@/lib/whatsapp/client";
import { teams } from "@/lib/db/schema";
import { triggerNotification } from "@/actions/notifications";
import { getDecryptedApiKey } from "@/actions/team-settings";

const connection = {
  host: new URL(process.env.REDIS_URL ?? "redis://localhost:6379").hostname,
  port: parseInt(
    new URL(process.env.REDIS_URL ?? "redis://localhost:6379").port || "6379"
  ),
};

// WhatsApp message sending worker
export const whatsappWorker = new Worker(
  "whatsapp",
  async (job) => {
    const { teamId, leadId, body } = job.data;

    const apiKey = await getDecryptedApiKey(teamId);

    const lead = await db.query.leads.findFirst({
      where: eq(leads.id, leadId),
      columns: { id: true, name: true, phone: true },
    });

    if (!apiKey || !lead?.phone) {
      throw new Error("Missing WhatsApp config or lead phone");
    }

    let messageBody = body;

    // For greeting jobs, load the template from qualification config
    if (job.name === "send-greeting") {
      const config = await db.query.qualificationConfigs.findFirst({
        where: eq(qualificationConfigs.teamId, teamId),
        columns: { greetingTemplate: true },
      });

      messageBody =
        config?.greetingTemplate?.replace("{name}", lead.name) ??
        `Hi ${lead.name}! Thanks for your interest.`;

      // Create a conversation for this lead
      let conversation = await db.query.conversations.findFirst({
        where: and(
          eq(conversations.teamId, teamId),
          eq(conversations.leadId, leadId),
          eq(conversations.status, "active")
        ),
      });

      if (!conversation) {
        const [newConvo] = await db
          .insert(conversations)
          .values({
            teamId,
            leadId,
            status: "active",
            aiEnabled: true,
            aiMode: "qualification",
          })
          .returning();
        conversation = newConvo;
      }

      // Save greeting as outbound message
      await db.insert(messages).values({
        teamId,
        conversationId: conversation.id,
        leadId,
        direction: "outbound",
        senderType: "ai",
        body: messageBody,
        deliveryStatus: "pending",
      });

      // Update lead stage to contacted
      await db
        .update(leads)
        .set({ stage: "contacted", updatedAt: new Date() })
        .where(eq(leads.id, leadId));
    }

    await sendWhatsAppMessage({ apiKey, to: lead.phone, body: messageBody });
  },
  { connection }
);

// AI qualification worker
export const aiWorker = new Worker(
  "ai-qualification",
  async (job) => {
    const { conversationId, teamId, leadId, messageBody } = job.data;

    // Load qualification config for the team
    const config = await db.query.qualificationConfigs.findFirst({
      where: eq(qualificationConfigs.teamId, teamId),
    });

    if (!config) {
      console.log("No qualification config for team:", teamId);
      return;
    }

    // Load lead info
    const lead = await db.query.leads.findFirst({
      where: eq(leads.id, leadId),
      columns: { name: true, phone: true },
    });

    if (!lead) return;

    // Load conversation history
    const history = await db.query.messages.findMany({
      where: eq(messages.conversationId, conversationId),
      orderBy: [asc(messages.createdAt)],
      columns: { direction: true, body: true, senderType: true },
    });

    // Convert to OpenAI format
    const conversationHistory = history.map((msg) => ({
      role: (msg.direction === "inbound" ? "user" : "assistant") as
        | "user"
        | "assistant",
      content: msg.body,
    }));

    // Run AI qualification
    const result = await qualifyLead({
      persona: config.aiPersona,
      questions: (config.questions as Array<{
        question: string;
        weight: number;
      }>) ?? [],
      conversationHistory,
      leadName: lead.name,
      model: config.model,
    });

    // Save AI response as outbound message
    const [aiMessage] = await db
      .insert(messages)
      .values({
        teamId,
        conversationId,
        leadId,
        direction: "outbound",
        senderType: "ai",
        body: result.response,
        deliveryStatus: "pending",
      })
      .returning();

    // Update conversation timestamp
    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));

    // Update lead qualification score
    await db
      .update(leads)
      .set({
        qualificationScore: result.score,
        updatedAt: new Date(),
      })
      .where(eq(leads.id, leadId));

    // Send via WhatsApp
    const waApiKey = await getDecryptedApiKey(teamId);

    if (waApiKey) {
      try {
        const waResult = await sendWhatsAppMessage({
          apiKey: waApiKey,
          to: lead.phone,
          body: result.response,
        });

        // Update delivery status
        await db
          .update(messages)
          .set({
            deliveryStatus: "sent",
            whatsappMessageId: waResult?.messages?.[0]?.id,
          })
          .where(eq(messages.id, aiMessage.id));
      } catch (error) {
        console.error("Failed to send WhatsApp message:", error);
        await db
          .update(messages)
          .set({ deliveryStatus: "failed" })
          .where(eq(messages.id, aiMessage.id));
      }
    }

    // Handle qualification completion
    if (result.complete) {
      const threshold = config.qualificationThreshold;

      if (result.score >= threshold) {
        // Qualified
        await db
          .update(leads)
          .set({ stage: "qualified", updatedAt: new Date() })
          .where(eq(leads.id, leadId));

        await db
          .update(conversations)
          .set({ aiMode: "appointment_booking", updatedAt: new Date() })
          .where(eq(conversations.id, conversationId));

        // Send qualified message
        if (waApiKey) {
          await sendWhatsAppMessage({
            apiKey: waApiKey,
            to: lead.phone,
            body: config.qualifiedMessage,
          });
        }

        // Send Slack notification
        await triggerNotification(
          teamId,
          "lead_qualified",
          lead.name,
          `Score: ${result.score}/${config.qualificationThreshold}`
        );
      } else {
        // Disqualified
        await db
          .update(leads)
          .set({ stage: "disqualified", updatedAt: new Date() })
          .where(eq(leads.id, leadId));

        await db
          .update(conversations)
          .set({ aiMode: "off", aiEnabled: false, updatedAt: new Date() })
          .where(eq(conversations.id, conversationId));

        // Send disqualified message
        if (waApiKey) {
          await sendWhatsAppMessage({
            apiKey: waApiKey,
            to: lead.phone,
            body: config.disqualifiedMessage,
          });
        }

        // Send Slack notification
        await triggerNotification(
          teamId,
          "lead_disqualified",
          lead.name,
          `Score: ${result.score}/${config.qualificationThreshold}`
        );
      }
    } else {
      // Still qualifying
      await db
        .update(leads)
        .set({ stage: "qualifying", updatedAt: new Date() })
        .where(
          and(eq(leads.id, leadId), eq(leads.stage, "contacted"))
        );
    }
  },
  { connection }
);

// Follow-up worker
export const followUpWorker = new Worker(
  "follow-ups",
  async (job) => {
    const { teamId, leadId, body } = job.data;
    console.log("Processing follow-up job:", { teamId, leadId, body });
    // TODO: Implement follow-up sequence logic
  },
  { connection }
);

// Reminder worker
export const reminderWorker = new Worker(
  "reminders",
  async (job) => {
    const { teamId, appointmentId } = job.data;
    console.log("Processing reminder job:", { teamId, appointmentId });
    // TODO: Implement appointment reminder logic
  },
  { connection }
);
