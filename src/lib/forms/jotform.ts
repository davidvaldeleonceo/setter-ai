import type { FormAdapter, NormalizedFormData } from "./normalize";

interface JotformPayload {
  formID?: string;
  submissionID?: string;
  rawRequest?: string;
  [key: string]: unknown;
}

function parseJotformFields(payload: JotformPayload): Record<string, unknown> {
  const flat: Record<string, unknown> = {};

  // JotForm sends data as q1_name, q2_email, etc. or as rawRequest JSON
  if (payload.rawRequest) {
    try {
      const raw = JSON.parse(payload.rawRequest);
      Object.assign(flat, raw);
    } catch {
      // rawRequest wasn't JSON
    }
  }

  // Also flatten top-level fields
  for (const [key, value] of Object.entries(payload)) {
    if (key !== "rawRequest" && typeof value === "string") {
      flat[key] = value;
    }
  }

  return flat;
}

function findFieldValue(
  flat: Record<string, unknown>,
  ...keywords: string[]
): string | undefined {
  for (const keyword of keywords) {
    for (const [key, value] of Object.entries(flat)) {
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

export const jotformAdapter: FormAdapter = {
  normalize(payload: unknown): NormalizedFormData {
    const data = payload as JotformPayload;
    const flat = parseJotformFields(data);

    return {
      name: findFieldValue(flat, "name", "nombre", "full name") ?? "Unknown",
      phone:
        findFieldValue(flat, "phone", "whatsapp", "telefono", "mobile") ?? "",
      email: findFieldValue(flat, "email", "correo", "e-mail"),
      rawData: { ...flat, _formId: data.formID, _submissionId: data.submissionID },
    };
  },

  // JotForm doesn't provide webhook signature verification by default
};
