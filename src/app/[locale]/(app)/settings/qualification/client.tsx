"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2, Save, Check, GripVertical } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getQualificationConfig,
  saveQualificationConfig,
} from "@/actions/qualification";

interface Question {
  question: string;
  weight: number;
}

interface QualificationClientProps {
  teamId: string;
}

export function QualificationClient({ teamId }: QualificationClientProps) {
  const t = useTranslations("settings");
  const queryClient = useQueryClient();

  const { data: config, isLoading } = useQuery({
    queryKey: ["qualification-config", teamId],
    queryFn: () => getQualificationConfig(teamId),
    enabled: !!teamId,
  });

  const [aiPersona, setAiPersona] = useState(
    "You are a friendly and professional appointment setter."
  );
  const [greetingTemplate, setGreetingTemplate] = useState(
    "Hi {name}! Thanks for your interest. I'd love to learn more about you to see if we can help."
  );
  const [questions, setQuestions] = useState<Question[]>([
    { question: "What is your main goal or challenge right now?", weight: 30 },
    { question: "What is your current budget range?", weight: 25 },
    { question: "When are you looking to get started?", weight: 20 },
    { question: "Have you worked with a coach before?", weight: 15 },
    { question: "What does success look like for you?", weight: 10 },
  ]);
  const [threshold, setThreshold] = useState(70);
  const [qualifiedMessage, setQualifiedMessage] = useState(
    "Great news! Based on our conversation, I think we can really help you. Let me find a time for you to speak with one of our coaches."
  );
  const [disqualifiedMessage, setDisqualifiedMessage] = useState(
    "Thank you for your time! While this might not be the right fit right now, I'd like to share some resources that might help you."
  );
  const [model, setModel] = useState("gpt-4o-mini");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (config) {
      setAiPersona(config.aiPersona);
      setGreetingTemplate(config.greetingTemplate);
      setQuestions((config.questions as Question[]) ?? []);
      setThreshold(config.qualificationThreshold);
      setQualifiedMessage(config.qualifiedMessage);
      setDisqualifiedMessage(config.disqualifiedMessage);
      setModel(config.model);
    }
  }, [config]);

  const mutation = useMutation({
    mutationFn: saveQualificationConfig,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["qualification-config", teamId],
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const handleSave = () => {
    mutation.mutate({
      teamId,
      aiPersona,
      greetingTemplate,
      questions,
      qualificationThreshold: threshold,
      qualifiedMessage,
      disqualifiedMessage,
      model,
    });
  };

  const addQuestion = () => {
    setQuestions([...questions, { question: "", weight: 10 }]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: keyof Question, value: string | number) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const totalWeight = questions.reduce((sum, q) => sum + q.weight, 0);

  return (
    <div className="space-y-6">
      {/* AI Persona & Greeting */}
      <Card>
        <CardHeader>
          <CardTitle>{t("qualification")}</CardTitle>
          <CardDescription>
            Configure how the AI qualifies your leads through WhatsApp
            conversations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>AI Persona</Label>
            <Textarea
              value={aiPersona}
              onChange={(e) => setAiPersona(e.target.value)}
              rows={3}
              placeholder="You are a friendly and professional appointment setter..."
            />
            <p className="text-xs text-muted-foreground">
              Define the AI's personality and tone for conversations.
            </p>
          </div>
          <div className="space-y-2">
            <Label>Greeting Template</Label>
            <Textarea
              value={greetingTemplate}
              onChange={(e) => setGreetingTemplate(e.target.value)}
              rows={2}
              placeholder="Hi {name}! Thanks for your interest..."
            />
            <p className="text-xs text-muted-foreground">
              Use {"{name}"} as a placeholder for the lead's name.
            </p>
          </div>
          <div className="space-y-2">
            <Label>AI Model</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-4o-mini">GPT-4o Mini (fast, cost-effective)</SelectItem>
                <SelectItem value="gpt-4o">GPT-4o (higher quality)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Questions Builder */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Qualification Questions</CardTitle>
              <CardDescription>
                Define questions the AI will ask leads. Weights determine how
                much each answer contributes to the qualification score.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={addQuestion}>
              <Plus className="mr-1 h-4 w-4" /> Add question
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {questions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No questions configured. Add questions for the AI to ask leads.
            </p>
          ) : (
            <div className="space-y-3">
              {questions.map((q, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-lg border p-3"
                >
                  <GripVertical className="mt-2.5 h-4 w-4 shrink-0 text-muted-foreground/50" />
                  <div className="flex-1 space-y-2">
                    <Input
                      value={q.question}
                      onChange={(e) =>
                        updateQuestion(i, "question", e.target.value)
                      }
                      placeholder={`Question ${i + 1}`}
                      className="text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Label className="text-xs text-muted-foreground">
                        Weight
                      </Label>
                      <Input
                        type="number"
                        value={q.weight}
                        onChange={(e) =>
                          updateQuestion(i, "weight", parseInt(e.target.value) || 0)
                        }
                        className="h-8 w-16 text-center text-sm"
                        min={1}
                        max={100}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => removeQuestion(i)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
              <p className="text-xs text-muted-foreground">
                Total weight: {totalWeight}
                {totalWeight !== 100 && (
                  <span className="ml-1 text-amber-500">
                    (recommended: 100)
                  </span>
                )}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Threshold & Messages */}
      <Card>
        <CardHeader>
          <CardTitle>Scoring & Responses</CardTitle>
          <CardDescription>
            Configure the qualification threshold and response messages.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Qualification Threshold (0-100)</Label>
            <Input
              type="number"
              value={threshold}
              onChange={(e) =>
                setThreshold(parseInt(e.target.value) || 0)
              }
              min={0}
              max={100}
              className="w-24"
            />
            <p className="text-xs text-muted-foreground">
              Leads scoring at or above this threshold are qualified.
            </p>
          </div>
          <div className="space-y-2">
            <Label>Qualified Message</Label>
            <Textarea
              value={qualifiedMessage}
              onChange={(e) => setQualifiedMessage(e.target.value)}
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label>Disqualified Message</Label>
            <Textarea
              value={disqualifiedMessage}
              onChange={(e) => setDisqualifiedMessage(e.target.value)}
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={mutation.isPending}>
          {saved ? (
            <>
              <Check className="mr-2 h-4 w-4" /> Saved
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {mutation.isPending ? "Saving..." : "Save qualification settings"}
            </>
          )}
        </Button>
        {mutation.error && (
          <p className="text-sm text-destructive">
            {mutation.error.message ?? "Failed to save"}
          </p>
        )}
      </div>
    </div>
  );
}
