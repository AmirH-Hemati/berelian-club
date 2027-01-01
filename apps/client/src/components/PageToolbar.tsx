import type { ReactNode } from "react";

type PageToolbarProps = {
  search?: ReactNode;
  children?: ReactNode;
};

export default function PageToolbar({ search, children }: PageToolbarProps) {
  return (
    <div
      dir="rtl"
      className="
        w-full
        rounded-xl border border-border/70
        bg-card shadow-sm
        md:rounded-none md:border-0
        md:border-b md:border-border/60
        md:shadow-none
      "
    >
      <div
        className="
          flex w-full flex-col gap-3
          p-3 md:px-4
          lg:flex-row lg:items-center lg:justify-between
        "
      >
        {search && <div className="w-full min-w-0 lg:max-w-sm">{search}</div>}

        {children && (
          <div
            className="
              flex w-full flex-wrap items-center gap-2
              max-lg:[&>*]:min-w-[140px]
              max-lg:[&>*]:flex-1
              max-lg:[&>*]:basis-[140px]
              lg:w-auto lg:flex-nowrap lg:justify-end
              lg:shrink-0
            "
          >
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
