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

                <span className="font-bold text-400">پنل ادمین برلیان</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarSeparator className="mx-3 w-auto" />

      {/* Navigation */}
      <SidebarContent className="gap-2 px-2 py-3">
        {sidebarData.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <SidebarGroupLabel className="mb-1 px-3 text-xs font-semibold text-muted-foreground">
              {group.label}
            </SidebarGroupLabel>

            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const active = isActive(item.href);

                  return (
                    <SidebarMenuItem key={item.href}>
                      
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        // tooltip={item.label}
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
                        <Link href={item.href}>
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
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
