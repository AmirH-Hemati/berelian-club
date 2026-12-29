"use client";
import {
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui";
import { Bell, LogOut, Moon, Sun, User, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui";
import { Button } from "@repo/ui";
import { SidebarTrigger } from "@repo/ui";
import { useLogout, useUser } from "@repo/auth";
import { Spinner } from "@repo/ui";
import NotificationsDropdown from "../features/notifications/components/NotificationsDropdown";
import Link from "next/link";
import { Suspense } from "react";
import { useUnreadNotificationsCount } from "@/features/notifications/hooks/useUnreadNotificationsCount";
export default function Navbar() {
  const { user, isLoading } = useUser();
  const { setTheme } = useTheme();
  const { unreadCount , isLoading:isUnreading } = useUnreadNotificationsCount();
  const { logout, isLogouting } = useLogout();

  const imageUrl = user?.photo
    ? `${process.env.NEXT_PUBLIC_API_URL}/images/users/${user?.photo}`
    : undefined;

  return (
    <nav className="flex items-center border-b justify-between px-4 py-3">
      {/* left */}

      <SidebarTrigger />

      {/* right*/}

      <div className="flex items-center gap-2 md:gap-4">
        {/* Notifications  */}
        <Suspense fallback={<Spinner />}>
          <NotificationsDropdown />
        </Suspense>

        {/* theme */}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="relative size-10 rounded-xl border-border/70 bg-background hover:bg-muted"
              aria-label="اعلان‌ها"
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

        {/* account information */}
        <DropdownMenu>
          {isLoading ? (
            <Spinner />
          ) : (
            <DropdownMenuTrigger className="cursor-pointer">
              <Avatar className="relative size-10 rounded-xl border-border/70 bg-background hover:bg-muted">
                <AvatarImage src={imageUrl} />
                <AvatarFallback>
                  {user?.firstName?.[0] + user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
          )}

          <DropdownMenuContent className="w-48" sideOffset={15}>
            <DropdownMenuItem asChild>
              <Link
                href="/profile"
                className="flex cursor-pointer items-center gap-2"
              >
                <UserRound className="size-4" />
                پروفایل
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link
                href="/notifications"
                className="flex w-full cursor-pointer items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <Bell className="size-4" />
                  اعلان‌ها
                </span>

                {!isUnreading && unreadCount > 0 && (
                  <Badge
                    variant="secondary"
                    className="h-5 min-w-5 justify-center rounded-full bg-primary/10 px-1.5 text-[10px] text-primary"
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Badge>
                )}
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem
              variant="destructive"
              disabled={isLogouting}
              onClick={() => logout()}
            >
              <LogOut className="size-4" />
              خروج از حساب کاربری
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
