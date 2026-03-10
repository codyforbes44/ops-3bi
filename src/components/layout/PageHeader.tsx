import * as React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const PageHeader = ({ title, subtitle, actions }: PageHeaderProps) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <h1 className="font-display text-page-title font-bold truncate">{title}</h1>
      {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
    </div>
    {actions && (
      <div className={cn(
        "flex items-center gap-2 flex-wrap shrink-0",
        "max-sm:flex-col max-sm:[&>*]:w-full"
      )}>
        {actions}
      </div>
    )}
  </div>
);

export default PageHeader;
