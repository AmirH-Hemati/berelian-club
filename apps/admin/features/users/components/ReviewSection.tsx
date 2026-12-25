// components/ReviewSection.tsx
import type { LucideIcon } from "lucide-react";
import { Pencil } from "lucide-react";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@repo/ui";

type Props = {
  icon: LucideIcon;
  title: string;
  description?: string;
  onEdit?: () => void;
  children: React.ReactNode;
};

export function ReviewSection({
  icon: Icon,
  title,
  description,
  onEdit,
  children,
}: Props) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 border-b bg-muted/20 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" />
          </div>
          <div>
            <CardTitle className="  text-200   font-semibold">
              {title}
            </CardTitle>
            {description && (
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        </div>

        {onEdit && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="h-7 gap-1 text-[11px] text-muted-foreground hover:text-foreground"
          >
            <Pencil className="size-3" />
            ویرایش
          </Button>
        )}
      </CardHeader>
      <CardContent className="grid gap-1 p-3 sm:grid-cols-2">
        {children}
      </CardContent>
    </Card>
  );
}
