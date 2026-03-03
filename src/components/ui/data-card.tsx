import * as React from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/page-skeletons";
import { EmptyState } from "@/components/ui/empty-state";

interface DataCardProps {
  icon?: LucideIcon;
  title: string;
  count?: number;
  loading: boolean;
  isEmpty: boolean;
  emptyTitle: string;
  emptyDescription: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  skeletonRows?: number;
  skeletonLabel?: string;
  children: React.ReactNode;
}

export function DataCard({
  icon: Icon,
  title,
  count,
  loading,
  isEmpty,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  skeletonRows = 4,
  skeletonLabel,
  children,
}: DataCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-lg flex items-center gap-2">
          {Icon && <Icon className="h-5 w-5" />}
          {title} {!loading && count !== undefined && `(${count})`}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <TableSkeleton rows={skeletonRows} label={skeletonLabel || `Loading ${title.toLowerCase()}`} />
        ) : isEmpty ? (
          <EmptyState
            icon={Icon!}
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={emptyActionLabel}
            onAction={onEmptyAction}
          />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}
