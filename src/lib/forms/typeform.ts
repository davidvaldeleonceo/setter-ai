import { createHmac, timingSafeEqual } from "crypto";
import type { FormAdapter, NormalizedFormData } from "./normalize";

interface TypeformAnswer {
  field: { id: string; ref: string; type: string };
  type: string;
  text?: string;
  email?: string;
  phone_number?: string;
  number?: number;
  boolean?: boolean;
  choice?: { label: string };
  choices?: { labels: string[] };
}

interface TypeformField {
  id: string;
  ref: string;
  title: string;
  type: string;
}

interface TypeformPayload {
  event_id: string;
  event_type: string;
  form_response: {
    form_id: string;
    token: string;
    submitted_at: string;
    answers: TypeformAnswer[];
    definition: {
      id: string;
      title: string;
      fields: TypeformField[];
    };
  };
}

function extractAnswerValue(answer: TypeformAnswer): string | undefined {
  if (answer.text) return answer.text;
  if (answer.email) return answer.email;
  if (answer.phone_number) return answer.phone_number;
  if (answer.number != null) return String(answer.number);
  if (answer.boolean != null) return String(answer.boolean);
  if (answer.choice) return answer.choice.label;
  if (answer.choices) return answer.choices.labels.join(", ");
  return undefined;
}

export const typeformAdapter: FormAdapter = {
  normalize(payload: unknown): NormalizedFormData {
    const data = payload as TypeformPayload;
    const answers = data.form_response?.answers ?? [];
    const fields = data.form_response?.definition?.fields ?? [];

    // Build flat key-value map from field title -> answer value
    const flat: Record<string, unknown> = {};
    for (const answer of answers) {
      const field = fields.find((f) => f.id === answer.field.id);
      if (field) {
        flat[field.title] = extractAnswerValue(answer);
        flat[field.ref] = extractAnswerValue(answer);
      }
    }

    const findAnswer = (...keywords: string[]) => {
      for (const keyword of keywords) {
        const field = fields.find((f) =>
          f.title.toLowerCase().includes(keyword.toLowerCase())
        );
        if (!field) continue;
        const answer = answers.find((a) => a.field.id === field.id);
        if (answer) return extractAnswerValue(answer);
      }
      return undefined;
    };

    return {
      name: findAnswer("name", "nombre", "full name") ?? "Unknown",
      phone: findAnswer("phone", "whatsapp", "telefono", "mobile") ?? "",
      email: findAnswer("email", "correo", "e-mail"),
      rawData: { ...flat, _formId: data.form_response?.form_id },
    };
  },

  verifySignature(payload: string, signature: string, secret: string): boolean {
    const hash = createHmac("sha256", secret)
      .update(payload)
      .digest("base64");
    const expected = `sha256=${hash}`;
    try {
      return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
    } catch {
      return false;
    }
  },
};
