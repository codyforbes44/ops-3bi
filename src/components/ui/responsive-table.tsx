import * as React from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (row: T) => React.ReactNode;
  className?: string;
  hideOnMobile?: boolean;
  /** Used as the label in mobile card view */
  mobileLabel?: string;
}

interface ResponsiveTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  /** Optional action rendered per card on mobile */
  mobileAction?: (row: T) => React.ReactNode;
}

export function ResponsiveTable<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage = "No data available.",
  mobileAction,
}: ResponsiveTableProps<T>) {
  const isMobile = useIsMobile();

  if (data.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-8 text-sm">
        {emptyMessage}
      </p>
    );
  }

  const renderCell = (col: Column<T>, row: T) => {
    if (col.cell) return col.cell(row);
    if (col.accessorKey) return String((row as any)[col.accessorKey] ?? "—");
    return "—";
  };

  // Mobile: stacked cards
  if (isMobile) {
    return (
      <div className="space-y-3">
        {data.map((row) => (
          <div
            key={keyExtractor(row)}
            className="rounded-lg border bg-card p-4 space-y-2"
          >
            {columns.map((col) => (
              <div
                key={col.header}
                className="flex items-center justify-between gap-2 min-h-[28px]"
              >
                <span className="text-xs font-medium text-muted-foreground shrink-0">
                  {col.mobileLabel || col.header}
                </span>
                <span className={cn("text-sm text-right", col.className)}>
                  {renderCell(col, row)}
                </span>
              </div>
            ))}
            {mobileAction && (
              <div className="pt-2 border-t">{mobileAction(row)}</div>
            )}
          </div>
        ))}
      </div>
    );
  }

  // Desktop: standard table
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns
            .filter((c) => !c.hideOnMobile)
            .map((col) => (
              <TableHead key={col.header} className={col.className}>
                {col.header}
              </TableHead>
            ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((row) => (
          <TableRow key={keyExtractor(row)}>
            {columns
              .filter((c) => !c.hideOnMobile)
              .map((col) => (
                <TableCell key={col.header} className={col.className}>
                  {renderCell(col, row)}
                </TableCell>
              ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
