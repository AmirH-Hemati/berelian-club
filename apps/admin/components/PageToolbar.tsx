import { type ReactNode } from "react";

type PageToolbarProps = {
  search?: ReactNode;
  children?: ReactNode;
};

export default function PageToolbar({ search, children }: PageToolbarProps) {
  return (
    <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      {search && <div className="w-full lg:max-w-sm">{search}</div>}

      {children && (
        <div
          className="
            flex w-full flex-wrap items-center gap-2
            max-lg:[&>*]:min-w-[140px]
            max-lg:[&>*]:flex-1
            max-lg:[&>*]:basis-[140px]
            lg:w-auto lg:flex-nowrap lg:justify-end
          "
        >
          {children}
        </div>
      )}
    </div>
  );
}
