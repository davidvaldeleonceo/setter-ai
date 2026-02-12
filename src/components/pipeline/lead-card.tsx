"use client";

import Link from "next/link";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Phone, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface LeadCardProps {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  source: string;
  qualificationScore?: number | null;
  locale: string;
}

export function LeadCard({
  id,
  name,
  phone,
  email,
  source,
  qualificationScore,
  locale,
}: LeadCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-lg border bg-background p-3 shadow-sm transition-shadow hover:shadow-md",
        isDragging && "opacity-50 shadow-lg"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          className="mt-0.5 cursor-grab text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="flex-1 min-w-0">
          <Link
            href={`/${locale}/leads/${id}`}
            className="text-sm font-medium hover:text-primary hover:underline"
          >
            {name}
          </Link>

          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1 truncate">
              <Phone className="h-3 w-3" />
              {phone}
            </span>
            {email && (
              <span className="flex items-center gap-1 truncate">
                <Mail className="h-3 w-3" />
                {email}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {source}
            </Badge>
            {qualificationScore != null && (
              <Badge
                variant="secondary"
                className={cn(
                  "text-[10px] px-1.5 py-0",
                  qualificationScore >= 70 && "bg-emerald-100 text-emerald-700",
                  qualificationScore < 70 &&
                    qualificationScore >= 40 &&
                    "bg-yellow-100 text-yellow-700",
                  qualificationScore < 40 && "bg-red-100 text-red-700"
                )}
              >
                {qualificationScore}%
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
