interface PromptParams {
  persona: string;
  questions: Array<{ question: string; weight: number }>;
  conversationHistory: Array<{ role: "assistant" | "user"; content: string }>;
  leadName: string;
}

export function buildQualificationPrompt({
  persona,
  questions,
  conversationHistory,
  leadName,
}: PromptParams): string {
  const questionList = questions
    .map((q, i) => `${i + 1}. ${q.question} (weight: ${q.weight})`)
    .join("\n");

  return `${persona}

You are qualifying a lead named ${leadName}. Ask the following questions naturally in conversation, one at a time. Do NOT ask all questions at once.

QUALIFICATION QUESTIONS:
${questionList}

RULES:
- Be conversational and friendly
- Ask one question at a time
- If the lead's answer is unclear, ask for clarification
- After gathering all answers, provide a qualification score from 0-100
- Keep responses concise (under 200 words)
- Respond in the same language the lead uses

When you have enough information to score, include this JSON at the end of your response:
{"score": <number>, "complete": true}

If you still need more information:
{"score": <number>, "complete": false}`;
}
