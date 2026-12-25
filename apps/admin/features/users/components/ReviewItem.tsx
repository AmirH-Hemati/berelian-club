// components/ReviewItem.tsx
import type { LucideIcon } from "lucide-react";
import { cn } from "@repo/ui";

type Props = {
  icon: LucideIcon;
  label: string;
  value?: string | number | null;
  dir?: "rtl" | "ltr" | "auto";
  mono?: boolean;
};

export function ReviewItem({ icon: Icon, label, value, dir, mono }: Props) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors hover:border-border hover:bg-muted/40">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" strokeWidth={1.8} />
      </div>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p
          dir="rtl"
          className={cn(
            "truncate   text-200   font-medium text-foreground",
            mono && "font-mono tabular-nums tracking-wide",
            !value && "text-muted-foreground/70 font-normal",
          )}
        >
          {value || "ثبت نشده"}
        </p>
      </div>
    </div>
  );
}
