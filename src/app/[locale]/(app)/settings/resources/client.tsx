"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus, Trash2, ExternalLink, Edit2 } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getResources,
  createResource,
  deleteResource,
} from "@/actions/resources";
import {
  getFollowUpLists,
  createFollowUpList,
  deleteFollowUpList,
} from "@/actions/follow-ups";
import { ConfirmDialog } from "@/components/confirm-dialog";

interface ResourcesClientProps {
  teamId: string;
}

export function ResourcesClient({ teamId }: ResourcesClientProps) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const queryClient = useQueryClient();

  const { data: resourceList, isLoading: resourcesLoading } = useQuery({
    queryKey: ["resources", teamId],
    queryFn: () => getResources(teamId),
    enabled: !!teamId,
  });

  const { data: followUpListData, isLoading: listsLoading } = useQuery({
    queryKey: ["follow-up-lists", teamId],
    queryFn: () => getFollowUpLists(teamId),
    enabled: !!teamId,
  });

  // Resource form state
  const [resourceDialogOpen, setResourceDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");

  const [deleteResourceTarget, setDeleteResourceTarget] = useState<string | null>(null);
  const [deleteListTarget, setDeleteListTarget] = useState<string | null>(null);

  // Follow-up list form state
  const [listDialogOpen, setListDialogOpen] = useState(false);
  const [listName, setListName] = useState("");
  const [cadenceDays, setCadenceDays] = useState("7");

  const createResourceMutation = useMutation({
    mutationFn: createResource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources", teamId] });
      setTitle("");
      setUrl("");
      setDescription("");
      setResourceDialogOpen(false);
    },
  });

  const deleteResourceMutation = useMutation({
    mutationFn: ({ id }: { id: string }) => deleteResource(id, teamId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources", teamId] });
    },
  });

  const createListMutation = useMutation({
    mutationFn: createFollowUpList,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["follow-up-lists", teamId],
      });
      setListName("");
      setCadenceDays("7");
      setListDialogOpen(false);
    },
  });

  const deleteListMutation = useMutation({
    mutationFn: ({ id }: { id: string }) => deleteFollowUpList(id, teamId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["follow-up-lists", teamId],
      });
    },
  });

  const isLoading = resourcesLoading || listsLoading;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resources */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t("resources")}</CardTitle>
            <CardDescription>
              {t("resourcesDescription")}
            </CardDescription>
          </div>
          <Dialog
            open={resourceDialogOpen}
            onOpenChange={setResourceDialogOpen}
          >
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1 h-4 w-4" /> {t("addResource")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("addResourceTitle")}</DialogTitle>
                <DialogDescription>
                  {t("addResourceDescription")}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("resourceTitle")}</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t("resourceTitlePlaceholder")}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("resourceUrl")}</Label>
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder={t("resourceUrlPlaceholder")}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("resourceDescriptionLabel")}</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t("resourceDescriptionPlaceholder")}
                    rows={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setResourceDialogOpen(false)}
                >
                  {tc("cancel")}
                </Button>
                <Button
                  onClick={() =>
                    createResourceMutation.mutate({
                      teamId,
                      title,
                      url,
                      description: description || undefined,
                    })
                  }
                  disabled={
                    !title || !url || createResourceMutation.isPending
                  }
                >
                  {createResourceMutation.isPending ? t("adding") : tc("create")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {!resourceList || resourceList.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {t("noResources")}
            </p>
          ) : (
            <div className="space-y-3">
              {resourceList.map((resource) => (
                <div
                  key={resource.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {resource.title}
                      </span>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    {resource.description && (
                      <p className="text-xs text-muted-foreground">
                        {resource.description}
                      </p>
                    )}
                    <p className="truncate text-xs text-muted-foreground">
                      {resource.url}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-destructive"
                    onClick={() => setDeleteResourceTarget(resource.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Follow-up Lists */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t("followUpLists")}</CardTitle>
            <CardDescription>
              {t("followUpDescription")}
            </CardDescription>
          </div>
          <Dialog open={listDialogOpen} onOpenChange={setListDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1 h-4 w-4" /> {t("createList")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("createListTitle")}</DialogTitle>
                <DialogDescription>
                  {t("createListDescription")}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>{t("listName")}</Label>
                  <Input
                    value={listName}
                    onChange={(e) => setListName(e.target.value)}
                    placeholder={t("listNamePlaceholder")}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t("cadenceDays")}</Label>
                  <Input
                    type="number"
                    value={cadenceDays}
                    onChange={(e) => setCadenceDays(e.target.value)}
                    min={1}
                    className="w-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    {t("cadenceHelp")}
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setListDialogOpen(false)}
                >
                  {tc("cancel")}
                </Button>
                <Button
                  onClick={() =>
                    createListMutation.mutate({
                      teamId,
                      name: listName,
                      cadenceDays: parseInt(cadenceDays) || 7,
                    })
                  }
                  disabled={!listName || createListMutation.isPending}
                >
                  {createListMutation.isPending ? t("creating") : tc("create")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {!followUpListData || followUpListData.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {t("noFollowUpLists")}
            </p>
          ) : (
            <div className="space-y-3">
              {followUpListData.map((list) => (
                <div
                  key={list.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <span className="text-sm font-medium">{list.name}</span>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{t("everyDays", { days: list.cadenceDays })}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {(list.templates as unknown[])?.length ?? 0} {t("templates")}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => setDeleteListTarget(list.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteResourceTarget}
        onOpenChange={(open) => !open && setDeleteResourceTarget(null)}
        title={tc("delete")}
        description={t("deleteResourceConfirm")}
        confirmLabel={tc("delete")}
        cancelLabel={tc("cancel")}
        onConfirm={() => {
          if (deleteResourceTarget) deleteResourceMutation.mutate({ id: deleteResourceTarget });
          setDeleteResourceTarget(null);
        }}
      />

      <ConfirmDialog
        open={!!deleteListTarget}
        onOpenChange={(open) => !open && setDeleteListTarget(null)}
        title={tc("delete")}
        description={t("deleteListConfirm")}
        confirmLabel={tc("delete")}
        cancelLabel={tc("cancel")}
        onConfirm={() => {
          if (deleteListTarget) deleteListMutation.mutate({ id: deleteListTarget });
          setDeleteListTarget(null);
        }}
      />
    </div>
  );
}
