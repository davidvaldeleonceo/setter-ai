export type Locale = "en" | "es";

export type TeamRole = "admin" | "setter" | "closer";

export type LeadStage =
  | "new"
  | "contacted"
  | "qualifying"
  | "qualified"
  | "appointment_scheduled"
  | "disqualified";

export type LeadSource =
  | "tally"
  | "typeform"
  | "google_forms"
  | "jotform"
  | "manual"
  | "api";

export type ConversationStatus = "active" | "paused" | "closed";

export type AiMode = "qualification" | "appointment_booking" | "nurture" | "off";

export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

export interface QualificationQuestion {
  question: string;
  weight: number;
}

export interface FieldMapping {
  name?: string;
  phone?: string;
  email?: string;
  [key: string]: string | undefined;
}

export const STAGE_COLORS: Record<LeadStage, string> = {
  new: "bg-stage-new",
  contacted: "bg-stage-contacted",
  qualifying: "bg-stage-qualifying",
  qualified: "bg-stage-qualified",
  appointment_scheduled: "bg-stage-scheduled",
  disqualified: "bg-stage-disqualified",
};

export const STAGE_LABELS: Record<LeadStage, string> = {
  new: "New",
  contacted: "Contacted",
  qualifying: "Qualifying",
  qualified: "Qualified",
  appointment_scheduled: "Scheduled",
  disqualified: "Disqualified",
};

export const APPOINTMENT_STATUS_CONFIG = {
  scheduled: { label: "Scheduled", color: "bg-blue-100 text-blue-700" },
  confirmed: { label: "Confirmed", color: "bg-emerald-100 text-emerald-700" },
  completed: { label: "Completed", color: "bg-gray-100 text-gray-700" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700" },
  no_show: { label: "No Show", color: "bg-amber-100 text-amber-700" },
} as const;
