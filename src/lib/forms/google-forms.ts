import type { FormAdapter, NormalizedFormData } from "./normalize";

// Google Forms doesn't have native webhooks - this adapter handles
// payloads forwarded via Google Apps Script or third-party connectors
// that typically send a flat JSON object with question titles as keys.

interface GoogleFormsPayload {
  formId?: string;
  responseId?: string;
  [key: string]: unknown;
}

function findFieldValue(
  data: Record<string, unknown>,
  ...keywords: string[]
): string | undefined {
  for (const keyword of keywords) {
    for (const [key, value] of Object.entries(data)) {
      if (
        key.toLowerCase().includes(keyword.toLowerCase()) &&
        value != null &&
        String(value).trim()
      ) {
        return String(value);
      }
    }
  }
  return undefined;
}

export const googleFormsAdapter: FormAdapter = {
  normalize(payload: unknown): NormalizedFormData {
    const data = payload as GoogleFormsPayload;

    return {
      name: findFieldValue(data, "name", "nombre", "full name") ?? "Unknown",
      phone:
        findFieldValue(data, "phone", "whatsapp", "telefono", "mobile") ?? "",
      email: findFieldValue(data, "email", "correo", "e-mail"),
      rawData: {
        ...(data as Record<string, unknown>),
        _formId: data.formId,
        _responseId: data.responseId,
      },
    };
  },

  // Google Forms doesn't provide webhook signature verification
};
