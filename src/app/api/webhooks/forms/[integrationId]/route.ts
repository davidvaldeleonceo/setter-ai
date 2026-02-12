import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { formIntegrations, leads, leadStatusHistory, webhookLogs } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getAdapter, applyFieldMapping } from "@/lib/forms/normalize";
import { emitLeadEvent } from "@/lib/events/lead-events";
import { whatsappQueue } from "@/lib/jobs/queue";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ integrationId: string }> }
) {
  const { integrationId } = await params;

  // Rate limit: 30 requests per minute per integration
  const rl = rateLimit(`form-webhook:${integrationId}`, 30, 60_000);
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

  let rawBody: string | undefined;

  try {
    // Read raw body for signature verification
    rawBody = await request.text();
    const payload = JSON.parse(rawBody);

    // 1. Look up form integration
    const integration = await db.query.formIntegrations.findFirst({
      where: eq(formIntegrations.id, integrationId),
    });

    if (!integration) {
      await logWebhook("unknown", payload, "error", "Integration not found");
      return NextResponse.json(
        { error: "Integration not found" },
        { status: 404 }
      );
    }

    // 2. Get the adapter for this provider
    const adapter = getAdapter(integration.provider);

    // 3. Verify signature if adapter supports it and secret is configured
    if (adapter.verifySignature && integration.webhookSecret) {
      const signature =
        request.headers.get("x-tally-signature") ??
        request.headers.get("typeform-signature") ??
        request.headers.get("x-hook-signature") ??
        "";

      if (signature) {
        const valid = adapter.verifySignature(
          rawBody,
          signature,
          integration.webhookSecret
        );

        if (!valid) {
          await logWebhook(
            integration.provider,
            payload,
            "error",
            "Invalid signature"
          );
          return NextResponse.json(
            { error: "Invalid signature" },
            { status: 401 }
          );
        }
      }
    }

    // 4. Normalize payload
    let normalized = adapter.normalize(payload);

    // 5. Apply custom field mapping if configured
    const mapping = integration.fieldMapping as Record<string, string>;
    if (mapping && Object.keys(mapping).length > 0) {
      normalized = applyFieldMapping(normalized, mapping);
    }

    // 6. Validate required fields
    if (!normalized.phone) {
      await logWebhook(
        integration.provider,
        payload,
        "error",
        "Phone number missing after normalization"
      );
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 422 }
      );
    }

    // 7. Check for duplicate lead by phone + team
    const existingLead = await db.query.leads.findFirst({
      where: (l, { and, eq }) =>
        and(eq(l.teamId, integration.teamId), eq(l.phone, normalized.phone)),
    });

    if (existingLead) {
      await logWebhook(
        integration.provider,
        payload,
        "ignored",
        `Duplicate lead: ${existingLead.id}`
      );
      return NextResponse.json({
        status: "duplicate",
        leadId: existingLead.id,
      });
    }

    // 8. Create lead
    const [lead] = await db
      .insert(leads)
      .values({
        teamId: integration.teamId,
        name: normalized.name,
        phone: normalized.phone,
        email: normalized.email,
        source: integration.provider as "tally" | "typeform" | "google_forms" | "jotform",
        stage: "new",
        formData: normalized.rawData,
      })
      .returning();

    // 9. Record initial status
    await db.insert(leadStatusHistory).values({
      leadId: lead.id,
      fromStatus: null,
      toStatus: "new",
    });

    // 10. Emit SSE event
    emitLeadEvent({ type: "lead_created", teamId: integration.teamId, lead });

    // 11. Log success
    await logWebhook(integration.provider, payload, "success");

    // Queue job to send first WhatsApp greeting
    await whatsappQueue.add("send-greeting", {
      leadId: lead.id,
      teamId: integration.teamId,
    });

    return NextResponse.json({
      status: "ok",
      leadId: lead.id,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    if (rawBody) {
      try {
        await logWebhook("unknown", JSON.parse(rawBody), "error", message);
      } catch {
        // Couldn't parse body for logging
      }
    }
    return NextResponse.json(
      { error: "Internal error", message },
      { status: 500 }
    );
  }
}

async function logWebhook(
  source: string,
  payload: unknown,
  status: "success" | "error" | "ignored",
  errorMessage?: string
) {
  try {
    await db.insert(webhookLogs).values({
      source,
      payload: payload as Record<string, unknown>,
      status,
      errorMessage,
    });
  } catch {
    console.error("Failed to log webhook");
  }
}
