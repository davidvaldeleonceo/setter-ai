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

interface ResourcesClientProps {
  teamId: string;
}

export function ResourcesClient({ teamId }: ResourcesClientProps) {
  const t = useTranslations("settings");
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
              Manage resource links sent to disqualified leads for nurturing.
            </CardDescription>
          </div>
          <Dialog
            open={resourceDialogOpen}
            onOpenChange={setResourceDialogOpen}
          >
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1 h-4 w-4" /> Add resource
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Resource</DialogTitle>
                <DialogDescription>
                  Add a link to share with disqualified leads.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Free coaching guide"
                  />
                </div>
                <div className="space-y-2">
                  <Label>URL</Label>
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description (optional)</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of this resource"
                    rows={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setResourceDialogOpen(false)}
                >
                  Cancel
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
                  {createResourceMutation.isPending ? "Adding..." : "Add"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {!resourceList || resourceList.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No resources configured yet. Add links to helpful content that
              will be shared with leads who don't qualify.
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
                    onClick={() => {
                      if (confirm("Delete this resource?"))
                        deleteResourceMutation.mutate({ id: resource.id });
                    }}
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
            <CardTitle>Follow-up Lists</CardTitle>
            <CardDescription>
              Automated message sequences for nurturing leads over time.
            </CardDescription>
          </div>
          <Dialog open={listDialogOpen} onOpenChange={setListDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1 h-4 w-4" /> Create list
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Follow-up List</DialogTitle>
                <DialogDescription>
                  Set up an automated follow-up sequence.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>List Name</Label>
                  <Input
                    value={listName}
                    onChange={(e) => setListName(e.target.value)}
                    placeholder="e.g. Disqualified lead nurture"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Follow-up cadence (days)</Label>
                  <Input
                    type="number"
                    value={cadenceDays}
                    onChange={(e) => setCadenceDays(e.target.value)}
                    min={1}
                    className="w-24"
                  />
                  <p className="text-xs text-muted-foreground">
                    Days between each follow-up message.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setListDialogOpen(false)}
                >
                  Cancel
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
                  {createListMutation.isPending ? "Creating..." : "Create"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {!followUpListData || followUpListData.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No follow-up lists yet. Create one to set up automated nurture
              sequences.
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
                      <span>Every {list.cadenceDays} days</span>
                      <Badge variant="outline" className="text-[10px]">
                        {(list.templates as unknown[])?.length ?? 0} templates
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => {
                      if (confirm("Delete this follow-up list?"))
                        deleteListMutation.mutate({ id: list.id });
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
