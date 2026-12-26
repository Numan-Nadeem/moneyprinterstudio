"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"

/**
 * App chrome. The standalone landing page keeps its cream marketing stage,
 * while every in-app screen uses the full-bleed product shell.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  if (pathname === "/") {
    return (
      <div className="h-svh w-full bg-studio-page p-1.5 sm:p-2">
        <main
          id="main-content"
          tabIndex={-1}
          className="relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-[24px] bg-background focus:outline-none sm:rounded-[32px]"
        >
          {children}
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-svh w-full flex-col overflow-hidden bg-background md:flex-row">
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
      />
      <main
        id="main-content"
        tabIndex={-1}
        className="relative min-h-0 min-w-0 flex-1 overflow-y-auto focus:outline-none"
      >
        <div
          key={pathname}
          className="flex h-full min-h-0 flex-col motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-150 motion-safe:ease-ui"
        >
          {children}
        </div>
      </main>
    </div>
  )
}
