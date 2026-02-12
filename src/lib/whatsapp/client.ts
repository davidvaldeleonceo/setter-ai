const WHATSAPP_API_URL = "https://waba.360dialog.io/v1";

interface SendMessageParams {
  apiKey: string;
  to: string;
  body: string;
}

export async function sendWhatsAppMessage({ apiKey, to, body }: SendMessageParams) {
  const response = await fetch(`${WHATSAPP_API_URL}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "D360-API-KEY": apiKey,
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`WhatsApp API error: ${error}`);
  }

  return response.json();
}
