"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui";
import type { UserType } from "@repo/schema";

interface ReceptionInfoProps {
  user?: Partial<UserType> | null;
  label?: string;
}

export function ReceptionInfo({
  user,
  label = "مسئول پیگیری",
}: ReceptionInfoProps) {
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "در انتظار تخصیص";

  const initials =
    `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}` || "?";

  const imageUrl = user?.photo
    ? `${process.env.NEXT_PUBLIC_API_URL}/images/users/${user.photo}`
    : undefined;

  return (
    <div className="flex min-w-0 items-center lg:gap-3">
      {/* Avatar - Desktop Only */}
      <div className="hidden shrink-0 lg:block">
        <Avatar className="size-9 rounded-xl border border-border">
          <AvatarImage src={imageUrl} alt={fullName} />

          <AvatarFallback className="rounded-xl bg-muted text-xs font-bold text-muted-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Reception Information */}
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {fullName}
        </p>

        <p className="mt-1 hidden text-xs text-muted-foreground lg:block">
          {user ? label : "در انتظار تخصیص"}
        </p>
      </div>
    </div>
  );
}
