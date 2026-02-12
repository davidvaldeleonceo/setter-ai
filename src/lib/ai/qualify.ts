import OpenAI from "openai";
import { buildQualificationPrompt } from "./prompts";

const openai = new OpenAI();

interface QualifyParams {
  persona: string;
  questions: Array<{ question: string; weight: number }>;
  conversationHistory: Array<{ role: "assistant" | "user"; content: string }>;
  leadName: string;
  model?: string;
}

interface QualifyResult {
  response: string;
  score: number;
  complete: boolean;
}

export async function qualifyLead({
  persona,
  questions,
  conversationHistory,
  leadName,
  model = "gpt-4o-mini",
}: QualifyParams): Promise<QualifyResult> {
  const systemPrompt = buildQualificationPrompt({
    persona,
    questions,
    conversationHistory,
    leadName,
  });

  const completion = await openai.chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      ...conversationHistory,
    ],
    temperature: 0.7,
    max_tokens: 500,
  });

  const content = completion.choices[0]?.message?.content ?? "";

  // Extract score JSON from response
  const jsonMatch = content.match(/\{"score":\s*(\d+),\s*"complete":\s*(true|false)\}/);
  const score = jsonMatch ? parseInt(jsonMatch[1], 10) : 0;
  const complete = jsonMatch ? jsonMatch[2] === "true" : false;

  // Remove JSON from visible response
  const response = content.replace(/\{"score":\s*\d+,\s*"complete":\s*(true|false)\}/, "").trim();

  return { response, score, complete };
}
