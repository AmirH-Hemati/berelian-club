"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  SidebarTrigger,
  Spinner,
} from "@repo/ui";

import { useTheme } from "next-themes";
import Link from "next/link";
import NotificationsDropdown from "../account/notifications/components/NotificationsDropdown";
import { useLogout, useUser } from "@repo/auth";
import {
  Badge,
  Bell,
  ChevronDown,
  LogOut,
  Moon,
  Sun,
  User,
} from "lucide-react";
import { Suspense } from "react";
import { useUnreadNotificationsCount } from "../account/notifications/hooks/useUnreadNotificationsCount";

export default function Navbar() {
  const { user, isLoading, isError } = useUser();
  const { setTheme } = useTheme();
  const { logout, isLogouting } = useLogout();

  const { unreadCount, isLoading: isUnreading } = useUnreadNotificationsCount();

  if (isError) return null;

  const imageUrl = user?.photo
    ? `${process.env.NEXT_PUBLIC_API_URL}/images/users/${user?.photo}`
    : undefined;
  return (
    <nav className="flex items-center justify-between mb-4 pb-4 border-b">
      <SidebarTrigger />
      <div className="flex items-center gap-2 md:gap-3">
        {/* notifications */}
        <Suspense fallback={<Spinner />}>
          <NotificationsDropdown />
        </Suspense>
        {/* toggle theme */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="relative size-10 rounded-xl border-border/70 bg-background hover:bg-muted"
            >
              <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
              <span className="sr-only">تغییر تم</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme("light")}>
              روشن
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              تاریک
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              سیستم
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* account informations */}
        {isLoading ? (
          <Spinner />
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-12 gap-3 rounded-xl px-2">
                <ChevronDown className="size-4 text-muted-foreground" />

                <div className="hidden flex-col items-start md:flex">
                  <span className="text-200 font-medium">
                    {user?.firstName} {user?.lastName}
                  </span>

                  <span className="text-100 text-muted-foreground">
                    سرمایه گذار
                  </span>
                </div>

                <Avatar className="size-10 rounded-xl">
                  <AvatarImage src={imageUrl} />

                  <AvatarFallback className="rounded-xl bg-primary/10 text-primary">
                    {user?.firstName?.[0]}
                    {user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className=" w-44" sideOffset={15}>
              <DropdownMenuItem>
                <Link
                  href="/account/profile"
                  className="flex items-center gap-2"
                >
                  <User />
                  پروفایل
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/account/notifications"
                  className="flex w-full cursor-pointer items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Bell className="size-4" />
                    اعلان‌ها
                  </span>

                  {!isUnreading && unreadCount > 0 && (
                    <Badge className="h-5 min-w-5 justify-center rounded-full bg-primary/10 px-1.5 text-[10px] text-primary">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Badge>
                  )}
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem
                variant="destructive"
                onClick={() => logout()}
                disabled={isLogouting}
              >
                <LogOut />
                خروج از حساب کاربری
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </nav>
  );
}
