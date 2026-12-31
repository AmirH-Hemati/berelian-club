"use client";
import Spinner from "@/components/spinner/Spinner";
import { sidebarItems } from "@/lib/constants/sidebarItems";
import { useLogout, useUser } from "@repo/auth";
import {
  cn,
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
  useSidebar,
} from "@repo/ui";
import { ChevronUp, LogOut, User, User2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppSidebar() {
  const pathName = usePathname();
  const { logout, isLogouting } = useLogout();
  const { user, isLoading } = useUser();
  const { setOpenMobile } = useSidebar();

  const handleNavigation = () => {
    setOpenMobile(false);
  };

  return (
    <Sidebar side="right" collapsible="icon">
      {/* sidebar Header */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild onClick={handleNavigation}>
              <Link href="/">
                <Image
                  src="/berelian-logo.svg"
                  alt="لوگوی برلیان"
                  width={42}
                  height={42}
                  priority
                  className="size-10 shrink-0 object-contain"
                />

                <span className="font-bold text-400">پنل ادمین برلیان</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* sidebar content */}

      <SidebarContent>
        {sidebarItems.map((item) => (
          <SidebarGroup key={item.href}>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuButton
                  onClick={handleNavigation}
                  asChild
                  className={cn(
                    " h-10",
                    pathName === `/account${item.href}` && "bg-muted/50",
                  )}
                >
                  <Link href={`/account/${item.href}`}>
                    <item.icon />
                    {item.label}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <SidebarGroup />
      </SidebarContent>

      {/* sidebar footer */}

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                {isLoading ? (
                  <Spinner />
                ) : (
                  <SidebarMenuButton>
                    <User2 />
                    <span>
                      {user?.firstName} {user?.lastName}
                    </span>
                    <ChevronUp />
                  </SidebarMenuButton>
                )}
              </DropdownMenuTrigger>

              <DropdownMenuContent>
                <DropdownMenuItem asChild onClick={handleNavigation}>
                  <Link
                    className="flex items-center gap-2"
                    href="/account/profile"
                  >
                    <User />
                    پروفایل
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => logout()}
                  disabled={isLogouting}
                  variant="destructive"
                  className="w-52"
                >
                  <LogOut />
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
