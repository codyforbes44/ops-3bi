import { Skeleton } from "@/components/ui/skeleton";

interface TableSkeletonProps {
  rows?: number;
  label?: string;
}

export function TableSkeleton({ rows = 4, label = "Loading data" }: TableSkeletonProps) {
  return (
    <div className="space-y-3" role="status" aria-label={label}>
      {[...Array(rows)].map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

interface KPIGridSkeletonProps {
  count?: number;
}

export function KPIGridSkeleton({ count = 4 }: KPIGridSkeletonProps) {
  return (
    <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
      <div className="flex gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 min-w-max sm:min-w-0">
        {[...Array(count)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-44 sm:w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
