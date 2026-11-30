import { AlertCircle, Eye, MessageSquareText, Smartphone } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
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
    (match, key: string) => sampleValues[key] ?? "مقدار نمونه",
  );
}

function getVariables(content: string, variables?: string[]) {
  if (variables) return variables;

  const matches = content.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g);

  return [...new Set([...matches].map((match) => match[1]))];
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
    <div className="space-y-3">
      <Card className="overflow-hidden">
        <CardHeader className="border-b bg-muted/20 p-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-200">
                <Eye className="size-4 text-primary" />
                پیش‌نمایش پیامک
              </CardTitle>

              <CardDescription className="text-100">
                نمایش تقریبی پیام برای گیرنده
              </CardDescription>
            </div>

            <Smartphone className="size-5 text-muted-foreground" />
          </div>
        </CardHeader>

        <CardContent className="p-4">
          <div className="mx-auto max-w-[290px] rounded-[30px] border-[5px] border-muted bg-background p-3 shadow-sm">
            {/* Phone header */}
            <div className="mb-4 flex justify-center">
              <div className="h-1.5 w-14 rounded-full bg-muted-foreground/30" />
            </div>

            <div className="mb-5 space-y-2 text-center">
              <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <MessageSquareText className="size-5" />
              </div>

              <div>
                <p className="text-200 font-semibold">برلیان</p>
                <p className="text-[11px] text-muted-foreground">پیامک متنی</p>
              </div>
            </div>

            {/* Message area */}
            <div className="min-h-[230px] rounded-2xl bg-muted/40 p-3">
              {hasContent ? (
                <div className="flex flex-col items-start">
                  <div className="max-w-[95%] rounded-2xl rounded-tr-sm bg-primary/10 px-3 py-3 text-200 leading-7">
                    <p className="whitespace-pre-wrap break-words">
                      {displayedContent}
                    </p>

                    <p className="mt-2 text-left text-[10px] text-muted-foreground">
                      اکنون
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-center">
                  <MessageSquareText className="size-7 text-muted-foreground/60" />

                  <p className="max-w-[190px] text-100 leading-6 text-muted-foreground">
                    هنوز متنی برای نمایش وجود ندارد. متن پیامک را وارد یا یک
                    قالب انتخاب کنید.
                  </p>
                </div>
              )}
            </div>

            {/* Phone bottom */}
            <div className="mt-4 flex justify-center">
              <div className="h-1 w-20 rounded-full bg-muted-foreground/20" />
            </div>
          </div>

          {/* Message details */}
          <div className="mt-4 space-y-3 rounded-xl border p-3">
            <div className="flex items-center justify-between gap-3">
              <span className="shrink-0 text-100 text-muted-foreground">
                نام قالب
              </span>

              <span className="truncate text-200  font-medium">
                {name?.trim() || "بدون نام"}
              </span>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-100 text-muted-foreground">
                تعداد کاراکتر
              </span>

              <span className="text-200 font-medium tabular-nums">
                {displayedContent.length}
              </span>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-100 text-muted-foreground">
                تعداد متغیرها
              </span>

              <span className="text-200 font-medium tabular-nums">
                {detectedVariables.length}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2 rounded-xl border border-dashed p-3">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

        <p className="text-100 leading-6 text-muted-foreground">
          مقادیر متغیرها در این پیش‌نمایش نمونه هستند. هنگام ارسال، اطلاعات
          واقعی هر کاربر جایگزین آن‌ها می‌شود.
        </p>
      </div>
    </div>
  );
}
