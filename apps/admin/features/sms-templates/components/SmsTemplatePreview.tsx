import { AlertCircle, MessageSquareText, Eye } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui";

type SmsTemplatePreviewProps = {
  content: string;
  name?: string;
  variables?: string[];
  previewContent?: string;
};

const sampleValues: Record<string, string> = {
  firstName: "علی",
  lastName: "محمدی",
  fullName: "علی محمدی",
  phone: "09123456789",
  nationalCode: "۱۲۳۴۵۶۷۸۹۰",
  investmentAmount: "۵۰ میلیون تومان",
  contractEndDate: "۱۴۰۵/۱۲/۲۹",
};

function renderPreview(content: string) {
  return content.replace(
    /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,
    (_, key: string) => sampleValues[key] ?? "مقدار نمونه",
  );
}

function getVariables(content: string, variables?: string[]) {
  if (variables) return variables;
  const matches = content.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g);
  return [...new Set([...matches].map((m) => m[1]))];
}

export function SmsTemplatePreview({
  content,
  name,
  variables,
  previewContent,
}: SmsTemplatePreviewProps) {
  const detectedVariables = getVariables(content, variables);
  const displayedContent = previewContent ?? renderPreview(content);
  const hasContent = Boolean(displayedContent.trim());

  return (
    <Card className="overflow-hidden">
      {/* هدر */}
      <CardHeader className="border-b bg-muted/20 p-4">
        <div className="flex items-center gap-2">
          <Eye className="size-4 text-primary" />
          <div className="space-y-0.5">
            <CardTitle className="  text-200   font-semibold">
              پیش‌نمایش پیامک
            </CardTitle>
            <CardDescription className="  text-100  ">
              نمایش تقریبی پیام برای گیرنده
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 p-4">
        {/* متادیتا */}
        <div className="grid grid-cols-3 gap-2 rounded-xl border bg-muted/20 p-2.5 text-center">
          <div>
            <p className="text-[10px] text-muted-foreground">نام قالب</p>
            <p className="mt-0.5 truncate   text-100   font-semibold">
              {name?.trim() || "بدون نام"}
            </p>
          </div>
          <div className="border-x">
            <p className="text-[10px] text-muted-foreground">کاراکتر</p>
            <p className="mt-0.5   text-100   font-semibold tabular-nums">
              {displayedContent.length}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground">متغیر</p>
            <p className="mt-0.5   text-100   font-semibold tabular-nums">
              {detectedVariables.length}
            </p>
          </div>
        </div>

        {/* گوشی ساده */}
        <div className="mx-auto max-w-[300px]">
          <div className="overflow-hidden rounded-[2rem] border-4 border-foreground/85 bg-background shadow-md">
            {/* هدر چت */}
            <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <MessageSquareText className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate   text-100   font-semibold">
                  سامانه پیامکی
                </p>
                <p className="text-[10px] text-muted-foreground">الان</p>
              </div>
            </div>

            {/* پیام */}
            <div className="min-h-[170px] bg-muted/30 p-3">
              {hasContent ? (
                <div className="flex justify-start">
                  <div className="max-w-[90%] rounded-2xl rounded-tr-sm bg-background px-3 py-2.5 shadow-sm ring-1 ring-border/50">
                    <p className="whitespace-pre-wrap break-words   text-100   leading-6">
                      {displayedContent}
                    </p>
                    <p className="mt-1.5 text-[9px] text-muted-foreground">
                      اکنون
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[150px] flex-col items-center justify-center gap-2 text-center">
                  <MessageSquareText className="size-6 text-muted-foreground/50" />
                  <p className="max-w-[180px] text-[11px] leading-5 text-muted-foreground">
                    هنوز متنی برای نمایش وجود ندارد.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* هشدار */}
        <div className="flex gap-2 rounded-xl border border-dashed p-3">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p className="text-[11px] leading-5 text-muted-foreground">
            مقادیر متغیرها نمونه هستند. هنگام ارسال، اطلاعات واقعی جایگزین
            می‌شود.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
