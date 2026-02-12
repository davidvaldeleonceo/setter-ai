"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, Users, MoreHorizontal, Trash2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { organization } from "@/lib/auth/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/confirm-dialog";

const ROLE_COLORS: Record<string, string> = {
  owner: "bg-amber-100 text-amber-700",
  admin: "bg-purple-100 text-purple-700",
  member: "bg-blue-100 text-blue-700",
};

interface TeamClientProps {
  teamId: string;
}

export function TeamClient({ teamId }: TeamClientProps) {
  const t = useTranslations("team");
  const tc = useTranslations("common");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["team-members", teamId],
    queryFn: async () => {
      const result = await organization.getMembers({ query: { organizationId: teamId } });
      return result.data ?? [];
    },
    enabled: !!teamId,
  });

  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [removeTarget, setRemoveTarget] = useState<string | null>(null);

  const inviteMutation = useMutation({
    mutationFn: async ({ email, role }: { email: string; role: string }) => {
      return organization.inviteMember({
        email,
        role,
        organizationId: teamId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members", teamId] });
      setEmail("");
      setRole("member");
      setInviteOpen(false);
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (memberIdToRemove: string) => {
      return organization.removeMember({
        memberIdOrEmail: memberIdToRemove,
        organizationId: teamId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members", teamId] });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({
      memberId,
      role,
    }: {
      memberId: string;
      role: string;
    }) => {
      return organization.updateMemberRole({
        memberId,
        role,
        organizationId: teamId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-members", teamId] });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="rounded-lg border">
          <div className="space-y-0">
            {/* Table header skeleton */}
            <div className="flex border-b px-4 py-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="ml-12 h-4 w-32" />
              <Skeleton className="ml-12 h-4 w-16" />
            </div>
            {/* Table rows skeleton */}
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center border-b px-4 py-3 last:border-0">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="ml-12 h-4 w-40" />
                <Skeleton className="ml-12 h-5 w-16 rounded-full" />
                <Skeleton className="ml-auto h-8 w-8 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const members = data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t("inviteMember")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("inviteTitle")}</DialogTitle>
              <DialogDescription>
                {t("inviteDescription")}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{t("email")}</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("emailPlaceholder")}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("role")}</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">{t("roles.admin")}</SelectItem>
                    <SelectItem value="member">{t("roles.setter")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setInviteOpen(false)}
              >
                {tc("cancel")}
              </Button>
              <Button
                onClick={() => inviteMutation.mutate({ email, role })}
                disabled={!email || inviteMutation.isPending}
              >
                {inviteMutation.isPending ? t("sending") : t("sendInvite")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("name")}</TableHead>
              <TableHead>{t("email")}</TableHead>
              <TableHead>{t("role")}</TableHead>
              <TableHead className="w-16" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-12 text-center">
                  <Users className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {t("noMembers")}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">
                    {member.user.name}
                  </TableCell>
                  <TableCell>{member.user.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        ROLE_COLORS[member.role] ?? ROLE_COLORS.member
                      }
                    >
                      {member.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {member.role !== "owner" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() =>
                              updateRoleMutation.mutate({
                                memberId: member.id,
                                role:
                                  member.role === "admin"
                                    ? "member"
                                    : "admin",
                              })
                            }
                          >
                            <Shield className="mr-2 h-4 w-4" />
                            {member.role === "admin"
                              ? t("demoteToMember")
                              : t("promoteToAdmin")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => setRemoveTarget(member.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t("remove")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={!!removeTarget}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
        title={t("remove")}
        description={t("removeConfirm")}
        confirmLabel={t("remove")}
        cancelLabel={tc("cancel")}
        onConfirm={() => {
          if (removeTarget) removeMutation.mutate(removeTarget);
          setRemoveTarget(null);
        }}
      />
    </div>
  );
}
