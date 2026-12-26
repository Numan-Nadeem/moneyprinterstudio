"use client"

import { useEffect, useState } from "react"
import {
  FlowArrowIcon,
  ImagesIcon,
  PlugsConnectedIcon,
  RobotIcon,
} from "@phosphor-icons/react"

const SECTIONS = [
  { id: "providers", label: "Providers", icon: PlugsConnectedIcon },
  { id: "agents", label: "Agents", icon: RobotIcon },
  { id: "references", label: "References", icon: ImagesIcon },
  { id: "pipeline", label: "Pipeline", icon: FlowArrowIcon },
] as const

export function SettingsNav() {
  const [active, setActive] = useState<(typeof SECTIONS)[number]["id"]>("providers")

  useEffect(() => {
    const scroller = document.getElementById("main-content")
    const sections = SECTIONS.map((section) => document.getElementById(section.id)).filter(
      (section): section is HTMLElement => Boolean(section),
    )

    function update() {
      if (sections.length === 0) return

      const atBottom =
        scroller !== null &&
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2

      let current = sections[0].id
      if (atBottom) {
        current = sections[sections.length - 1].id
      } else {
        for (const section of sections) {
          if (section.getBoundingClientRect().top <= 140) current = section.id
        }
      }
      setActive(current as (typeof SECTIONS)[number]["id"])
    }

    const raf = requestAnimationFrame(update)
    const target: HTMLElement | Window = scroller ?? window
    target.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      cancelAnimationFrame(raf)
      target.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  function jumpTo(id: string) {
    const section = document.getElementById(id)
    if (!section) return
    setActive(id as (typeof SECTIONS)[number]["id"])
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    section.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
    window.history.replaceState(null, "", `#${id}`)
  }

  return (
    <nav
      aria-label="Settings sections"
      className="scrollbar-hidden sticky top-2 z-30 mb-8 w-full overflow-x-auto py-0.5 sm:w-fit md:top-3"
    >
      <ul className="flex w-max min-w-full items-center gap-1 rounded-lg border border-border bg-card/95 p-1 backdrop-blur-sm sm:min-w-0">
        {SECTIONS.map((section) => {
          const Icon = section.icon
          const isActive = active === section.id
          return (
            <li key={section.id} className="flex-1 sm:flex-none">
              <a
                href={`#${section.id}`}
                onClick={(event) => {
                  event.preventDefault()
                  jumpTo(section.id)
                }}
                aria-current={isActive ? "location" : undefined}
                className={
                  "inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-[background-color,color,scale] duration-150 ease-ui outline-none hover:bg-accent hover:text-foreground focus-visible:bg-accent focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 active:scale-[0.98] sm:px-3.5 " +
                  (isActive ? "bg-accent text-foreground" : "text-muted-foreground")
                }
              >
                <Icon className="hidden size-4 shrink-0 sm:block" aria-hidden />
                {section.label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
