import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
};

export default function PageHeader({
  title,
  description,
  icon: Icon,
  action,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        {Icon && (
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/10 bg-primary/10 text-primary">
            <Icon className="size-6" strokeWidth={1.8} />
          </div>
        )}

        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h1>

          {description && (
            <p className="  text-200   leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      {action && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {action}
        </div>
      )}
    </header>
  );
}
