"use client"

import * as React from "react"
import {
  IconDashboard,
  IconUsers,
  IconHelp,
  IconSettings,
  IconQuestionMark,
  IconCalendar,
  IconMessageCircle,
} from "@tabler/icons-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { User } from "@/lib/types"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: User | null;
}

export function AppSidebarCustom({ user, ...props }: AppSidebarProps) {
  // Navigation items based on user role
  const getNavItems = () => {
    const baseItems = [
      {
        title: "Pregunta del Día",
        url: "/daily-question",
        icon: IconCalendar,
      },
      {
        title: "Respuestas",
        url: "/answers",
        icon: IconMessageCircle,
      },
    ];

    // Add admin-only items
    if (user?.role === 'admin') {
      baseItems.unshift({
        title: "Dashboard",
        url: "/dashboard",
        icon: IconDashboard,
      });
      baseItems.push({
        title: "Preguntas",
        url: "/questions",
        icon: IconQuestionMark,
      });
      baseItems.push({
        title: "Usuarios",
        url: "/users",
        icon: IconUsers,
      });
    }

    return baseItems;
  };

  const navSecondary = [
    {
      title: "Configuración",
      url: "/settings",
      icon: IconSettings,
    },
    {
      title: "Ayuda",
      url: "/help",
      icon: IconHelp,
    },
  ];

  const userData = user ? {
    name: user.displayName || user.fullName,
    email: user.email,
    avatar: "/avatars/default.jpg",
  } : {
    name: "Usuario",
    email: "usuario@example.com",
    avatar: "/avatars/default.jpg",
  };

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="/dashboard">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                    <span className="text-primary-foreground font-bold text-sm">AI</span>
                  </div>
                  <span className="text-base font-semibold">AI Trainer</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={getNavItems()} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}
