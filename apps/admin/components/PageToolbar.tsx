import { type ReactNode } from "react";

type PageToolbarProps = {
  search?: ReactNode;
  children?: ReactNode;
};

export default function PageToolbar({ search, children }: PageToolbarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      {search && <div className="w-full lg:max-w-sm">{search}</div>}

      {children && (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      )}
    </div>
  );
}
