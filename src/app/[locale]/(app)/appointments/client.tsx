"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Calendar,
  Plus,
  Clock,
  Phone,
  ExternalLink,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useAppointments,
  useCreateAppointment,
  useUpdateAppointment,
  useCancelAppointment,
} from "@/hooks/use-appointments";
import { usePipelineLeads } from "@/hooks/use-leads";
import { APPOINTMENT_STATUS_CONFIG } from "@/types";
import { ConfirmDialog } from "@/components/confirm-dialog";

const STATUS_ICONS = {
  scheduled: Clock,
  confirmed: CheckCircle2,
  completed: CheckCircle2,
  cancelled: XCircle,
  no_show: AlertCircle,
};

interface AppointmentsClientProps {
  teamId: string;
}

export function AppointmentsClient({ teamId }: AppointmentsClientProps) {
  const t = useTranslations("appointments");
  const tc = useTranslations("common");
  const { data: appointmentList, isLoading } = useAppointments(teamId);
  const { data: pipelineData } = usePipelineLeads(teamId);
  const createAppointment = useCreateAppointment();
  const updateAppointment = useUpdateAppointment();
  const cancelAppointment = useCancelAppointment();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [duration, setDuration] = useState("30");
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);

  // Get all leads across all stages for the selector
  const allLeads = pipelineData
    ? Object.values(pipelineData).flat()
    : [];

  const handleCreate = async () => {
    if (!selectedLeadId || !scheduledAt) return;

    await createAppointment.mutateAsync({
      teamId,
      leadId: selectedLeadId,
      scheduledAt,
      durationMinutes: parseInt(duration),
      meetingLink: meetingLink || undefined,
      notes: notes || undefined,
    });

    setSelectedLeadId("");
    setScheduledAt("");
    setDuration("30");
    setMeetingLink("");
    setNotes("");
    setDialogOpen(false);
  };

  const handleStatusChange = (id: string, status: string) => {
    if (status === "cancelled") {
      setCancelTarget(id);
      return;
    } else {
      updateAppointment.mutate({
        id,
        teamId,
        status: status as "confirmed" | "completed" | "no_show",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-10 w-44" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  const upcoming = (appointmentList ?? []).filter(
    (a) => a.status === "scheduled" || a.status === "confirmed"
  );
  const past = (appointmentList ?? []).filter(
    (a) =>
      a.status === "completed" ||
      a.status === "cancelled" ||
      a.status === "no_show"
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t("schedule")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("scheduleAppointment")}</DialogTitle>
              <DialogDescription>
                {t("scheduleDescription")}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t("lead")}</Label>
                <Select
                  value={selectedLeadId}
                  onValueChange={setSelectedLeadId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t("selectLead")} />
                  </SelectTrigger>
                  <SelectContent>
                    {allLeads.map((lead) => (
                      <SelectItem key={lead.id} value={lead.id}>
                        {lead.name} ({lead.phone})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("dateTime")}</Label>
                <Input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("duration")}</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">{t("durations.15")}</SelectItem>
                    <SelectItem value="30">{t("durations.30")}</SelectItem>
                    <SelectItem value="45">{t("durations.45")}</SelectItem>
                    <SelectItem value="60">{t("durations.60")}</SelectItem>
                    <SelectItem value="90">{t("durations.90")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("meetingLink")}</Label>
                <Input
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder={t("meetingLinkPlaceholder")}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("notes")}</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("notesPlaceholder")}
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                {tc("cancel")}
              </Button>
              <Button
                onClick={handleCreate}
                disabled={
                  !selectedLeadId ||
                  !scheduledAt ||
                  createAppointment.isPending
                }
              >
                {createAppointment.isPending
                  ? t("scheduling")
                  : t("schedule")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Upcoming */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">{t("upcoming")}</h2>
        {upcoming.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                {t("noAppointments")}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {upcoming.map((apt) => (
              <AppointmentCard
                key={apt.id}
                appointment={apt}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      {/* Past */}
      {past.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold">{t("past")}</h2>
          <div className="space-y-3">
            {past.map((apt) => (
              <AppointmentCard
                key={apt.id}
                appointment={apt}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title={t("cancelAppointment")}
        description={t("cancelConfirm")}
        confirmLabel={t("cancelAppointment")}
        cancelLabel={tc("cancel")}
        onConfirm={() => {
          if (cancelTarget) cancelAppointment.mutate({ id: cancelTarget, teamId });
          setCancelTarget(null);
        }}
      />
    </div>
  );
}

function AppointmentCard({
  appointment,
  onStatusChange,
}: {
  appointment: {
    id: string;
    status: string;
    scheduledAt: Date;
    durationMinutes: number;
    leadName: string;
    leadPhone: string;
    meetingLink: string | null;
    notes: string | null;
  };
  onStatusChange: (id: string, status: string) => void;
}) {
  const t = useTranslations("appointments");
  const statusKey = appointment.status as keyof typeof APPOINTMENT_STATUS_CONFIG;
  const config = APPOINTMENT_STATUS_CONFIG[statusKey] ?? APPOINTMENT_STATUS_CONFIG.scheduled;
  const StatusIcon = STATUS_ICONS[statusKey] ?? Clock;
  const dateStr = new Date(appointment.scheduledAt).toLocaleDateString(
    undefined,
    { weekday: "short", month: "short", day: "numeric" }
  );
  const timeStr = new Date(appointment.scheduledAt).toLocaleTimeString(
    undefined,
    { hour: "2-digit", minute: "2-digit" }
  );

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
          <CardTitle className="text-base">{appointment.leadName}</CardTitle>
          <Badge className={config.color} variant="outline">
            {t(`statuses.${appointment.status}`)}
          </Badge>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {appointment.status === "scheduled" && (
              <DropdownMenuItem
                onClick={() => onStatusChange(appointment.id, "confirmed")}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" /> {t("confirm")}
              </DropdownMenuItem>
            )}
            {(appointment.status === "scheduled" ||
              appointment.status === "confirmed") && (
              <>
                <DropdownMenuItem
                  onClick={() =>
                    onStatusChange(appointment.id, "completed")
                  }
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" /> {t("markCompleted")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    onStatusChange(appointment.id, "no_show")
                  }
                >
                  <AlertCircle className="mr-2 h-4 w-4" /> {t("noShow")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() =>
                    onStatusChange(appointment.id, "cancelled")
                  }
                >
                  <XCircle className="mr-2 h-4 w-4" /> {t("cancelAppointment")}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {dateStr} {t("at")} {timeStr}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {appointment.durationMinutes} {t("minutes")}
          </span>
          <span className="flex items-center gap-1">
            <Phone className="h-3.5 w-3.5" />
            {appointment.leadPhone}
          </span>
          {appointment.meetingLink && (
            <a
              href={appointment.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {t("joinMeeting")}
            </a>
          )}
        </div>
        {appointment.notes && (
          <p className="mt-2 text-sm text-muted-foreground">
            {appointment.notes}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
