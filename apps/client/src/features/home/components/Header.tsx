"use client";

import Link from "next/link";
import Image from "next/image";
import { Moon, Sun, User, LayoutDashboard, UserCircle } from "lucide-react";

import { LoginForm, useUser, LoginOtpProvider } from "@repo/auth";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  Button,
  Dialog,
  DialogTrigger,
  Spinner,
} from "@repo/ui";

import { useTheme } from "next-themes";

export default function Header() {
  const { setTheme } = useTheme();
  const { user, isLoading } = useUser();

  const isInvestor = user?.role === "investor";

  return (
    <header className="border-b py-4 border-border/40 bg-background/95">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold">
          <Image
            src="/berelian-logo.svg"
            alt="لوگوی برلیان"
            width={42}
            height={42}
            priority
            className="h-10 w-10 object-contain"
          />

          <span className="hidden text-base font-bold md:block">
            باشگاه سرمایه گذاران برلیان
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Theme */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Sun className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />

                <Moon className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />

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

          {/* User */}
          {isLoading ? (
            <Spinner />
          ) : user ? (
            isInvestor ? (
              <Button asChild size="icon" variant="outline">
                <Link href="/account">
                  <User />
                </Link>
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="icon" variant="outline">
                    <User />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link
                      href="https://admin.berelianbg.ir"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2"
                    >
                      <LayoutDashboard className="size-4" />
                      پنل ادمین
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem asChild>
                    <Link href="/account" className="flex items-center gap-2">
                      <UserCircle className="size-4" />
                      حساب کاربری
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )
          ) : (
            <LoginOtpProvider>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="h-10!">ورود</Button>
                </DialogTrigger>

                <LoginForm />
              </Dialog>
            </LoginOtpProvider>
          )}
        </div>
      </div>
    </header>
  );
}
