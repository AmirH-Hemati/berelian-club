import { RemindersGrid } from "@/features/reminders/components/RemindersGrid";
import { Settings2 } from "lucide-react";

export default function RemindersSettingsPage() {
  return (
    <div className="mt-5 space-y-5">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Settings2 className="size-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-foreground">
            یادآورهای پیامکی
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            تنظیمات ارسال خودکار پیامک برای رویدادهای مختلف
          </p>
        </div>
      </div>

      <RemindersGrid />
    </div>
  );
}
