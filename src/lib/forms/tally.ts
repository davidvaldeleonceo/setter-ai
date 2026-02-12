import { createHmac, timingSafeEqual } from "crypto";
import type { FormAdapter, NormalizedFormData } from "./normalize";

interface TallyField {
  key: string;
  label: string;
  type: string;
  value: unknown;
}

interface TallyPayload {
  eventId: string;
  eventType: string;
  createdAt: string;
  data: {
    responseId: string;
    respondentId: string;
    formId: string;
    formName: string;
    fields: TallyField[];
  };
}

function flattenFields(fields: TallyField[]): Record<string, unknown> {
  const flat: Record<string, unknown> = {};
  for (const field of fields) {
    flat[field.label] = field.value;
    flat[field.key] = field.value;
  }
  return flat;
}

export const tallyAdapter: FormAdapter = {
  normalize(payload: unknown): NormalizedFormData {
    const data = payload as TallyPayload;
    const fields = data.data?.fields ?? [];
    const flat = flattenFields(fields);

    const getField = (...keywords: string[]) => {
      for (const keyword of keywords) {
        const field = fields.find(
          (f) =>
            f.label.toLowerCase().includes(keyword.toLowerCase()) ||
            f.key.toLowerCase().includes(keyword.toLowerCase())
        );
        if (field?.value != null) return String(field.value);
      }
      return undefined;
    };

    return {
      name:
        getField("name", "nombre", "full name", "nombre completo") ?? "Unknown",
      phone:
        getField("phone", "whatsapp", "telefono", "celular", "mobile") ?? "",
      email: getField("email", "correo", "e-mail"),
      rawData: { ...flat, _formId: data.data?.formId, _responseId: data.data?.responseId },
    };
  },

  verifySignature(payload: string, signature: string, secret: string): boolean {
    const computed = createHmac("sha256", secret)
      .update(payload)
      .digest("base64");
    try {
      return timingSafeEqual(Buffer.from(computed), Buffer.from(signature));
    } catch {
      return false;
    }
  },
};
