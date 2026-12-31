"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui";

import type { UserType } from "@repo/schema";

interface UserInfoProps {
  user?: Partial<UserType> | null;
}

export function UserInfo({ user }: UserInfoProps) {
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "کاربر ناشناس";

  const initials =
    `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}` || "?";

  const imageUrl = user?.photo
    ? `${process.env.NEXT_PUBLIC_API_URL}/images/users/${user.photo}`
    : undefined;

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-11 shrink-0 rounded-xl border border-border">
        <AvatarImage src={imageUrl} alt={fullName} />

        <AvatarFallback className="rounded-xl bg-primary/10 font-bold text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          {fullName}
        </p>

        {user?._id && (
          <p className="mt-1 text-xs text-muted-foreground">
            شناسه: {user._id.slice(-6)}
          </p>
        )}
      </div>
    </div>
  );
}
