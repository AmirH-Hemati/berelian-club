import { ClipboardList } from "lucide-react";
import AddNewRequest from "./AddNewRequest";

export default function RequestsHeader() {
  return (
    <div className="flex flex-col gap-3  sm:flex-row sm:items-center sm:justify-between ">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ClipboardList className="size-5" />
        </div>

        <div>
          <h2 className="text-500 font-bold text-foreground">
            درخواست‌های من
          </h2>
          <p className="mt-1  text-200 text-muted-foreground">
            پیگیری و مشاهده وضعیت درخواست‌های ثبت‌شده
          </p>
        </div>
      </div>

      <AddNewRequest />
    </div>
  );
}
