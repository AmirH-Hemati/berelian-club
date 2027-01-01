"use client";

import Spinner from "@/components/spinner/Spinner";
import { sidebarItems } from "@/lib/constants/sidebarItems";

import { useLogout, useUser } from "@repo/auth";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@repo/ui";

import { ChevronUp, LogOut, User, User2 } from "lucide-react";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppSidebar() {
  const pathname = usePathname();

  const { logout, isLogouting } = useLogout();
  const { user, isLoading } = useUser();

  const { setOpenMobile } = useSidebar();

  function handleNavigation() {
    setOpenMobile(false);
  }

  const isActive = (href: string) => {
    return pathname === href;
  };

  return (
    <Sidebar
      side="right"
      collapsible="icon"
      className="overflow-hidden border-none"
    >
      {/* Brand */}
     <SidebarHeader className="px-3 py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              onClick={handleNavigation}
              className="h-12 rounded-xl"
            >
              <Link href="/">
                <Image
                  src="/berelian-logo.svg"
                  alt="لوگوی برلیان"
                  width={42}
                  height={42}
                  priority
                  className="size-10 shrink-0 object-contain"
                />

                <span className="font-bold text-300"> باشگاه مشتریان برلیان</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator className="mx-3 w-auto" />

      {/* Navigation */}
      <SidebarContent className="gap-2 px-2 py-3">
        <SidebarGroup className="py-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {sidebarItems.map((item) => {
                const href = `/account${item.href}`;

                const active = isActive(href);

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      onClick={handleNavigation}
                      className="
          h-10 gap-3 rounded-lg px-3
          text-sm font-medium
          text-muted-foreground
          transition-colors
          hover:bg-accent hover:text-foreground
          data-[active=true]:bg-primary/10
          data-[active=true]:font-semibold
          data-[active=true]:text-primary
          data-[active=true]:hover:bg-primary/15
        "
                    >
                      <Link href={href}>
                        <item.icon className="size-5 shrink-0" />

                        <span className="truncate">{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Account */}
      <SidebarFooter className="px-2 py-3">
        <SidebarSeparator className="mb-2" />

        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="
                    h-12 gap-3 rounded-xl px-3
                    text-muted-foreground
                    transition-colors
                    hover:bg-accent hover:text-foreground
                    data-[state=open]:bg-accent
                    data-[state=open]:text-foreground
                  "
                >
                  {isLoading ? (
                    <Spinner />
                  ) : (
                    <>
                      <div
                        className="
                          flex size-9 shrink-0
                          items-center justify-center
                          rounded-lg
                          bg-primary/10 text-primary
                        "
                      >
                        <User2 className="size-5" />
                      </div>

                      <span className="truncate font-medium">
                        {user?.firstName} {user?.lastName}
                      </span>

                      <ChevronUp className="ms-auto size-4 shrink-0" />
                    </>
                  )}
                </SidebarMenuButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuItem asChild onClick={handleNavigation}>
                  <Link
                    href="/account/profile"
                    className="flex items-center gap-2"
                  >
                    <User className="size-4" />
                    پروفایل
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => logout()}
                  disabled={isLogouting}
                  variant="destructive"
                >
                  <LogOut className="size-4" />
                  خروج از حساب کاربری
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
