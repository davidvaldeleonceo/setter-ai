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

const STATUS_CONFIG = {
  scheduled: { label: "Scheduled", color: "bg-blue-100 text-blue-700", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle2 },
  completed: { label: "Completed", color: "bg-gray-100 text-gray-700", icon: CheckCircle2 },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700", icon: XCircle },
  no_show: { label: "No Show", color: "bg-amber-100 text-amber-700", icon: AlertCircle },
};

interface AppointmentsClientProps {
  teamId: string;
}

export function AppointmentsClient({ teamId }: AppointmentsClientProps) {
  const t = useTranslations("appointments");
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
      if (!confirm("Cancel this appointment?")) return;
      cancelAppointment.mutate({ id, teamId });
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
              <DialogTitle>Schedule Appointment</DialogTitle>
              <DialogDescription>
                Book a call with a qualified lead.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Lead</Label>
                <Select
                  value={selectedLeadId}
                  onValueChange={setSelectedLeadId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a lead" />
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
                <Label>Date & Time</Label>
                <Input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">60 minutes</SelectItem>
                    <SelectItem value="90">90 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Meeting Link (optional)</Label>
                <Input
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any notes for the closer..."
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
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
                  ? "Scheduling..."
                  : "Schedule"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Upcoming */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">Upcoming</h2>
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
          <h2 className="mb-3 text-lg font-semibold">Past</h2>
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
  const config =
    STATUS_CONFIG[appointment.status as keyof typeof STATUS_CONFIG] ??
    STATUS_CONFIG.scheduled;
  const StatusIcon = config.icon;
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
            {config.label}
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
                <CheckCircle2 className="mr-2 h-4 w-4" /> Confirm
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
                  <CheckCircle2 className="mr-2 h-4 w-4" /> Mark completed
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    onStatusChange(appointment.id, "no_show")
                  }
                >
                  <AlertCircle className="mr-2 h-4 w-4" /> No show
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() =>
                    onStatusChange(appointment.id, "cancelled")
                  }
                >
                  <XCircle className="mr-2 h-4 w-4" /> Cancel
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
            {dateStr} at {timeStr}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {appointment.durationMinutes} min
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
              Join meeting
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
