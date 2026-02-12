interface SlackNotification {
  webhookUrl: string;
  text: string;
  blocks?: Array<Record<string, unknown>>;
}

export async function sendSlackNotification({ webhookUrl, text, blocks }: SlackNotification) {
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, blocks }),
  });

  if (!response.ok) {
    throw new Error(`Slack notification failed: ${response.statusText}`);
  }
}

export function buildLeadNotification(event: string, leadName: string, details: string) {
  return {
    text: `[${event}] ${leadName}: ${details}`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*${event}*\n*Lead:* ${leadName}\n${details}`,
        },
      },
    ],
  };
}
