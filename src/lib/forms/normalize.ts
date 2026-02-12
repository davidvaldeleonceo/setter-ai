export interface NormalizedFormData {
  name: string;
  phone: string;
  email?: string;
  rawData: Record<string, unknown>;
}

export interface FormAdapter {
  normalize(payload: unknown): NormalizedFormData;
  verifySignature?(payload: string, signature: string, secret: string): boolean;
}

export function applyFieldMapping(
  normalized: NormalizedFormData,
  mapping: Record<string, string>
): NormalizedFormData {
  const rawData = normalized.rawData;

  // If custom mapping is provided, override auto-detected values
  const mapped: NormalizedFormData = { ...normalized };

  if (mapping.name && rawData[mapping.name] !== undefined) {
    mapped.name = String(rawData[mapping.name]);
  }
  if (mapping.phone && rawData[mapping.phone] !== undefined) {
    mapped.phone = String(rawData[mapping.phone]);
  }
  if (mapping.email && rawData[mapping.email] !== undefined) {
    mapped.email = String(rawData[mapping.email]);
  }

  return mapped;
}

export function getAdapter(provider: string): FormAdapter {
  switch (provider) {
    case "tally": {
      const { tallyAdapter } = require("./tally");
      return tallyAdapter;
    }
    case "typeform": {
      const { typeformAdapter } = require("./typeform");
      return typeformAdapter;
    }
    case "jotform": {
      const { jotformAdapter } = require("./jotform");
      return jotformAdapter;
    }
    case "google_forms": {
      const { googleFormsAdapter } = require("./google-forms");
      return googleFormsAdapter;
    }
    default:
      throw new Error(`Unknown form provider: ${provider}`);
  }
}
