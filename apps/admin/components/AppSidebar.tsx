"use client";

import { sidebarData } from "@/lib/constanst/SidebarItem";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@repo/ui";

export default function AppSidebar() {
  const pathname = usePathname();

  const { setOpenMobile } = useSidebar();

  function handleNavigation() {
    setOpenMobile(false);
  }

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <Sidebar
      collapsible="icon"
      side="right"
      className="overflow-hidden border-none"
    >
      <SidebarHeader className="py-4">
        <SidebarMenu>
          <SidebarMenuItem className="h-10">
            <SidebarMenuButton  asChild onClick={handleNavigation}>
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

      <SidebarSeparator />

      <SidebarContent>
        {sidebarData.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-muted-foreground">
              {group.label}
            </SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item.href)}
                      // tooltip={item.label}
                      onClick={handleNavigation}
                    >
                      <Link href={item.href}>
                        <item.icon className="size-4" />

                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
