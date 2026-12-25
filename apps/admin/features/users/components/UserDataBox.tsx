"use client";

import type { UserType } from "@repo/schema";
import type { LucideIcon } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Card,
  CardContent,
  CardHeader,
  Badge,
} from "@repo/ui";

import {
  User as UserIcon,
  ShieldCheck,
  BriefcaseBusiness,
  Headset,
  UserCog,
  CheckCircle2,
  CircleX,
} from "lucide-react";

import { SendFileModal } from "@/features/files/components/SendFileModal";
import AccountInformation from "./AccountInformation";
import EditUserDialog from "./EditUserDialog";

type Props = {
  user: UserType;
};

const ROLE_META: Record<
  UserType["role"],
  {
    label: string;
    icon: LucideIcon;
    className: string;
  }
> = {
  admin: {
    label: "ادمین",
    icon: ShieldCheck,
    className: "border-violet-500/20 bg-violet-500/10 text-violet-600",
  },
  investor: {
    label: "سرمایه‌گذار",
    icon: BriefcaseBusiness,
    className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
  },
  consultant: {
    label: "مشاور",
    icon: UserCog,
    className: "border-blue-500/20 bg-blue-500/10 text-blue-600",
  },
  reception: {
    label: "پذیرش",
    icon: Headset,
    className: "border-amber-500/20 bg-amber-500/10 text-amber-600",
  },
};

export default function UserDataBox({ user }: Props) {
  const imageUrl = user.photo
    ? `${process.env.NEXT_PUBLIC_API_URL}/images/users/${user.photo}`
    : undefined;

  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`;

  const roleMeta = ROLE_META[user.role];
  const RoleIcon = roleMeta.icon;

  return (
    <Card className="overflow-hidden">
      {/* Profile Header */}
      <CardHeader className="flex flex-col gap-4 border-b px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        {/* User Identity */}
        <div className="flex min-w-0 items-center gap-4">
          <Avatar className="size-[68px] shrink-0 ring-2 ring-border ring-offset-2 ring-offset-background">
            <AvatarImage
              src={imageUrl}
              alt={`${user.firstName} ${user.lastName}`}
            />
            <AvatarFallback className="bg-primary/10 text-lg font-bold text-primary">
              {initials || "?"}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-2">
            <h2 className="truncate text-base font-bold text-foreground">
              {user.firstName} {user.lastName}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className={`gap-1.5 border   text-100   ${roleMeta.className}`}
              >
                <RoleIcon className="size-3.5" />
                {roleMeta.label}
              </Badge>

              <Badge
                variant="secondary"
                className={
                  user.isActive
                    ? "gap-1.5 border-0 bg-emerald-500/10 text-emerald-600"
                    : "gap-1.5 border-0 bg-muted text-muted-foreground"
                }
              >
                {user.isActive ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  <CircleX className="size-3.5" />
                )}
                {user.isActive ? "حساب فعال" : "حساب غیرفعال"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <SendFileModal userId={user._id} userName={user.firstName} />
          <EditUserDialog user={user} />
        </div>
      </CardHeader>

      {/* Account Information */}
      <CardContent className="p-4">
        <AccountInformation user={user} />
      </CardContent>
    </Card>
  );
}
