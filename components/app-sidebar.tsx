"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  FlowArrowIcon,
  GearSixIcon,
  ImagesIcon,
  ImageSquareIcon,
  ListIcon,
  ScrollIcon,
  SidebarSimpleIcon,
  TagIcon,
  TextAlignLeftIcon,
  VideoCameraIcon,
  XIcon,
  type Icon,
} from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { AGENTS, type AgentDefinition } from "@/lib/agents/registry"

const AGENT_ICONS: Record<string, Icon> = {
  "storyboard-generator": ScrollIcon,
  "image-prompt-extractor": TextAlignLeftIcon,
  "image-generator": ImageSquareIcon,
  "video-prompt-extractor": VideoCameraIcon,
  "post-processing": TagIcon,
}

const WORKSPACE_LINKS: { href: string; label: string; icon: Icon }[] = [
  { href: "/pipeline", label: "Pipeline", icon: FlowArrowIcon },
  { href: "/gallery", label: "Gallery", icon: ImagesIcon },
  { href: "/settings", label: "Settings", icon: GearSixIcon },
]

const MOBILE_NAV_ID = "mobile-studio-nav"
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar"

const ACTIVE_ROW = "bg-sidebar-accent text-foreground font-medium"
const IDLE_ROW = "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"

function BrandLink({
  onNavigate,
  compact = false,
  collapsed = false,
}: {
  onNavigate?: () => void
  compact?: boolean
  collapsed?: boolean
}) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label="MoneyPrinter Studio home"
      title={collapsed ? "MoneyPrinter Studio home" : undefined}
      className={cn(
        "inline-flex min-w-0 items-center rounded-lg transition-[gap] duration-200 ease-drawer",
        collapsed ? "gap-0" : "gap-2.5",
        FOCUS_RING,
      )}
    >
      <Image
        src="/brand/mark.png"
        alt=""
        aria-hidden
        width={132}
        height={125}
        draggable={false}
        className={cn("w-auto shrink-0", compact ? "h-6" : "h-7")}
      />
      <span
        className={cn(
          "grid min-w-0 transition-[grid-template-columns,opacity] duration-200 ease-drawer",
          collapsed ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr] opacity-100",
        )}
        aria-hidden={collapsed || undefined}
      >
        <span className="min-w-0 overflow-hidden">
          <span className="block truncate text-sm leading-none font-semibold tracking-tight text-foreground">
            MoneyPrinter
            <span className="ml-1 font-normal text-muted-foreground">Studio</span>
          </span>
        </span>
      </span>
    </Link>
  )
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
  collapsed = false,
}: {
  href: string
  label: string
  icon: Icon
  active: boolean
  onNavigate?: () => void
  collapsed?: boolean
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "group flex min-h-11 items-center rounded-lg px-2.5 text-[13px] transition-[background-color,color,gap,scale] duration-150 ease-ui active:scale-[0.99] md:min-h-9",
        FOCUS_RING,
        active ? ACTIVE_ROW : IDLE_ROW,
        collapsed ? "justify-center gap-0" : "gap-2.5",
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "size-[17px] shrink-0 transition-colors duration-150 ease-ui",
          active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
        )}
        weight={active ? "fill" : "regular"}
      />
      <span
        className={cn(
          "grid min-w-0 transition-[grid-template-columns,opacity] duration-200 ease-drawer",
          collapsed ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr] flex-1 opacity-100",
        )}
        aria-hidden={collapsed || undefined}
      >
        <span className="min-w-0 overflow-hidden">
          <span className="block truncate">{label}</span>
        </span>
      </span>
    </Link>
  )
}

function AgentLink({
  agent,
  active,
  onNavigate,
  collapsed = false,
}: {
  agent: AgentDefinition
  active: boolean
  onNavigate?: () => void
  collapsed?: boolean
}) {
  const Icon = AGENT_ICONS[agent.id] ?? ScrollIcon

  return (
    <Link
      href={`/agents/${agent.id}`}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? agent.name : undefined}
      title={`${agent.name} — ${agent.description}`}
      className={cn(
        "group flex min-h-11 items-center rounded-lg px-2.5 text-[13px] transition-[background-color,color,gap,scale] duration-150 ease-ui active:scale-[0.99] md:min-h-9",
        FOCUS_RING,
        active ? ACTIVE_ROW : IDLE_ROW,
        collapsed ? "justify-center gap-0" : "gap-2.5",
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "size-[17px] shrink-0 transition-colors duration-150 ease-ui",
          active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
        )}
        weight={active ? "fill" : "regular"}
      />
      <span
        className={cn(
          "grid min-w-0 transition-[grid-template-columns,opacity] duration-200 ease-drawer",
          collapsed ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr] flex-1 opacity-100",
        )}
        aria-hidden={collapsed || undefined}
      >
        <span className="min-w-0 overflow-hidden">
          <span className="block truncate">{agent.name}</span>
        </span>
      </span>
    </Link>
  )
}

function SidebarContent({
  onNavigate,
  onClose,
  closeButtonRef,
  collapsed = false,
  onToggleCollapsed,
}: {
  onNavigate?: () => void
  onClose?: () => void
  closeButtonRef?: React.Ref<HTMLButtonElement>
  collapsed?: boolean
  onToggleCollapsed?: () => void
}) {
  const pathname = usePathname()

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div
        className={cn(
          "relative flex h-14 shrink-0 items-center gap-2",
          collapsed
            ? "sidebar-collapsed-header justify-center px-0"
            : "justify-between px-4",
        )}
      >
        <BrandLink onNavigate={onNavigate} collapsed={collapsed} />
        {collapsed && onToggleCollapsed && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-label="Expand sidebar"
              aria-expanded="false"
              aria-controls="studio-sidebar"
              title="Expand sidebar"
              className={cn(
                "sidebar-expand-toggle inline-flex size-10 items-center justify-center rounded-lg border border-sidebar-border bg-sidebar-accent text-foreground shadow-overlay",
                FOCUS_RING,
              )}
            >
              <SidebarSimpleIcon className="size-[17px]" aria-hidden />
            </button>
          </div>
        )}
        {onClose && (
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className={cn(
              "inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color,scale] duration-150 ease-ui hover:bg-sidebar-accent hover:text-foreground active:scale-95",
              FOCUS_RING,
            )}
          >
            <XIcon className="size-4" weight="bold" aria-hidden />
          </button>
        )}
        {!collapsed && onToggleCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label="Collapse sidebar"
            aria-expanded="true"
            aria-controls="studio-sidebar"
            title="Collapse sidebar"
            className={cn(
              "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color,scale] duration-150 ease-ui hover:bg-sidebar-accent hover:text-foreground active:scale-95",
              FOCUS_RING,
            )}
          >
            <SidebarSimpleIcon className="size-[17px]" aria-hidden />
          </button>
        )}
      </div>

      <nav
        aria-label="Studio navigation"
        className={cn(
          "flex min-h-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto overscroll-contain pt-3 pb-5 transition-[padding] duration-200 ease-drawer",
          collapsed ? "px-2" : "px-3",
        )}
      >
        <div>
          <div
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-200 ease-drawer",
              collapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
            )}
            aria-hidden={collapsed || undefined}
          >
            <div className="overflow-hidden">
              <p className="px-2.5 pb-1.5 text-[11px] font-medium text-muted-foreground/75">
                Workspace
              </p>
            </div>
          </div>
          <ul className="flex flex-col gap-0.5">
            {WORKSPACE_LINKS.map((link) => (
              <li key={link.href}>
                <NavLink
                  {...link}
                  active={pathname === link.href || pathname.startsWith(`${link.href}/`)}
                  onNavigate={onNavigate}
                  collapsed={collapsed}
                />
              </li>
            ))}
          </ul>
        </div>

        <div
          className={cn(
            "border-t transition-[border-color,padding-top] duration-200 ease-drawer",
            collapsed ? "border-sidebar-border/70 pt-4" : "border-transparent pt-0",
          )}
        >
          <div
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-200 ease-drawer",
              collapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100",
            )}
            aria-hidden={collapsed || undefined}
          >
            <div className="overflow-hidden">
              <p className="px-2.5 pb-1.5 text-[11px] font-medium text-muted-foreground/75">
                Agents
              </p>
            </div>
          </div>
          <ul className="flex flex-col gap-0.5">
            {AGENTS.map((agent) => (
              <li key={agent.id}>
                <AgentLink
                  agent={agent}
                  active={pathname.startsWith(`/agents/${agent.id}`)}
                  onNavigate={onNavigate}
                  collapsed={collapsed}
                />
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  )
}

function StudioSidebar({
  collapsed,
  onToggleCollapsed,
}: {
  collapsed: boolean
  onToggleCollapsed?: () => void
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!mobileOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [mobileOpen])

  useEffect(() => {
    if (mobileOpen) closeButtonRef.current?.focus()
  }, [mobileOpen])

  function closeDrawer() {
    setMobileOpen(false)
    menuButtonRef.current?.focus()
  }

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b border-sidebar-border bg-sidebar px-3 md:hidden">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-expanded={mobileOpen}
          aria-controls={MOBILE_NAV_ID}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-sidebar-border bg-sidebar-accent/60 text-foreground transition-[background-color,border-color,color,scale] duration-150 ease-ui hover:bg-sidebar-accent active:scale-95",
            FOCUS_RING,
          )}
        >
          {mobileOpen ? (
            <XIcon className="size-[18px]" weight="bold" aria-hidden />
          ) : (
            <ListIcon className="size-[18px]" weight="bold" aria-hidden />
          )}
        </button>
        <BrandLink onNavigate={() => setMobileOpen(false)} compact />
      </header>

      {/* Mobile drawer */}
      <div
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={cn(
          "fixed inset-0 z-50 md:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          aria-label="Close navigation"
          onClick={closeDrawer}
          className={cn(
            "absolute inset-0 cursor-default bg-black/65 transition-opacity duration-200 ease-ui",
            mobileOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          id={MOBILE_NAV_ID}
          role="dialog"
          aria-modal="true"
          aria-label="Studio menu"
          className={cn(
            "absolute inset-y-0 left-0 flex w-[min(17.5rem,85vw)] flex-col border-r border-sidebar-border bg-sidebar shadow-overlay transition-transform duration-200 ease-drawer",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <SidebarContent
            onNavigate={() => setMobileOpen(false)}
            onClose={closeDrawer}
            closeButtonRef={closeButtonRef}
          />
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside
        id="studio-sidebar"
        className={cn(
          "hidden h-full shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-drawer md:flex",
          collapsed ? "w-16" : "w-[248px]",
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapsed={onToggleCollapsed}
        />
      </aside>
    </>
  )
}

export function AppSidebar({
  collapsed = false,
  onToggleCollapsed,
}: {
  collapsed?: boolean
  onToggleCollapsed?: () => void
}) {
  const pathname = usePathname()

  // The landing page at "/" is a standalone marketing site with its own top nav.
  if (pathname === "/") return null

  return (
    <StudioSidebar
      key={pathname}
      collapsed={collapsed}
      onToggleCollapsed={onToggleCollapsed}
    />
  )
}
