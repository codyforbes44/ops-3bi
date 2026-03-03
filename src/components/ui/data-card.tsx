import * as React from "react";
import { LucideIcon, AlertTriangle, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/page-skeletons";
import { EmptyState } from "@/components/ui/empty-state";

interface DataCardProps {
  icon?: LucideIcon;
  title: string;
  count?: number;
  loading: boolean;
  isEmpty: boolean;
  error?: string | null;
  onRetry?: () => void;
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
  error,
  onRetry,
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
          {title} {!loading && !error && count !== undefined && `(${count})`}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <TableSkeleton rows={skeletonRows} label={skeletonLabel || `Loading ${title.toLowerCase()}`} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-3">
            <div className="h-12 w-12 rounded-xl bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <h3 className="font-display text-base font-semibold">Failed to load data</h3>
            <p className="text-sm text-muted-foreground max-w-sm">{error}</p>
            {onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry} className="mt-2">
                <RefreshCw className="h-4 w-4 mr-2" /> Retry
              </Button>
            )}
          </div>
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
