import { MessageSquareText } from "lucide-react";

export function TemplateNameCell({ template }: { template: any }) {
  return (
    <div className="flex min-w-48 items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-primary/10 text-primary">
        <MessageSquareText className="size-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-200 font-semibold text-foreground">
          {template.name || "بدون نام"}
        </p>

        {template.content ? (
          <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-100 text-muted-foreground">
            {template.content}
          </p>
        ) : (
          <p className="mt-1 text-100 text-muted-foreground">بدون توضیح</p>
        )}
      </div>
    </div>
  );
}
