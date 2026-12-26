"use client"

import { useEffect, useRef, useState } from "react"
import {
  CaretDownIcon,
  PlusIcon,
  TrashIcon,
  PencilSimpleIcon,
  CheckIcon,
  XIcon,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { ChatSession } from "@/lib/store/session-store"

interface SessionPanelProps {
  sessions: ChatSession[]
  activeId: string | null
  onSelect: (id: string) => void
  onCreate: () => void
  onRename: (id: string, title: string) => void
  onRemove: (id: string) => void
  /** Disables New chat while the active conversation is still empty. */
  newChatDisabled?: boolean
}

export function SessionPanel({
  sessions,
  activeId,
  onSelect,
  onCreate,
  onRename,
  onRemove,
  newChatDisabled = false,
}: SessionPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [mobileOpen, setMobileOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingId) inputRef.current?.focus()
  }, [editingId])

  function startEdit(session: ChatSession) {
    setEditingId(session.id)
    setDraft(session.title)
  }

  function commitEdit() {
    if (editingId) onRename(editingId, draft)
    setEditingId(null)
  }

  return (
    <aside className="order-first flex w-full shrink-0 flex-col border-b border-border bg-background lg:order-none lg:h-full lg:w-72 lg:border-b-0 lg:border-l lg:bg-background/40">
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="text-[13px] font-medium text-foreground">Chats</h2>
          <Badge variant="secondary" className="tabular-nums">
            {sessions.length}
          </Badge>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={newChatDisabled}
            title={newChatDisabled ? "You're already in a new chat" : undefined}
            onClick={() => {
              onCreate()
              setMobileOpen(false)
            }}
          >
            <PlusIcon className="size-3.5" weight="bold" aria-hidden />
            New chat
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="chat-session-list"
            aria-label={mobileOpen ? "Collapse chat list" : "Expand chat list"}
            className="size-8 lg:hidden"
          >
            <CaretDownIcon
              className={cn(
                "size-3.5 transition-transform duration-150 ease-ui",
                mobileOpen && "rotate-180",
              )}
              weight="bold"
              aria-hidden
            />
          </Button>
        </div>
      </div>

      <nav
        id="chat-session-list"
        className={cn(
          "grid min-h-0 grid-rows-[0fr] transition-[grid-template-rows,visibility] duration-200 ease-drawer lg:flex-1 lg:grid-rows-[1fr]",
          mobileOpen ? "visible grid-rows-[1fr]" : "invisible lg:visible",
        )}
        aria-label="Chat sessions"
      >
        <div className="min-h-0 overflow-hidden">
          <div className="max-h-[45svh] overflow-y-auto px-2 pb-3 lg:h-full lg:max-h-none lg:pb-2">
            {sessions.length === 0 ? (
              <div className="mx-1 mt-1 rounded-lg border border-dashed border-border px-3 py-4">
                <p className="text-[13px] text-muted-foreground">No chats yet.</p>
                <p className="mt-1 text-xs text-muted-foreground/70">Start a new chat to begin</p>
              </div>
            ) : (
              <ul className="flex flex-col gap-0.5">
                {sessions.map((session) => {
                  const isActive = session.id === activeId
                  const isEditing = session.id === editingId
                  return (
                    <li key={session.id}>
                      {isEditing ? (
                        <div className="flex items-center gap-1 rounded-lg border border-primary/40 bg-card px-2.5 py-1.5">
                          <input
                            ref={inputRef}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (
                                e.key === "Enter" &&
                                !e.nativeEvent.isComposing &&
                                e.keyCode !== 229
                              ) {
                                e.preventDefault()
                                commitEdit()
                              } else if (e.key === "Escape") {
                                setEditingId(null)
                              }
                            }}
                            className="min-w-0 flex-1 bg-transparent py-0.5 text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
                            aria-label="Rename chat"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={commitEdit}
                            aria-label="Save name"
                          >
                            <CheckIcon className="size-3.5" weight="bold" aria-hidden />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel rename"
                          >
                            <XIcon className="size-3.5" weight="bold" aria-hidden />
                          </Button>
                        </div>
                      ) : (
                        <div
                          className={cn(
                            "group flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors duration-150 ease-ui",
                            isActive
                              ? "bg-accent font-medium text-foreground"
                              : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 shrink-0 rounded-full transition-colors duration-150 ease-ui",
                              isActive ? "bg-primary" : "bg-transparent",
                            )}
                            aria-hidden
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onSelect(session.id)
                              setMobileOpen(false)
                            }}
                            className="min-w-0 flex-1 cursor-pointer truncate rounded-sm text-left transition-opacity duration-150 ease-ui focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none active:opacity-70"
                            aria-current={isActive ? "true" : undefined}
                          >
                            {session.title}
                          </button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => startEdit(session)}
                            aria-label={`Rename ${session.title}`}
                            className="shrink-0 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
                          >
                            <PencilSimpleIcon className="size-3.5" weight="bold" aria-hidden />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => onRemove(session.id)}
                            aria-label={`Delete ${session.title}`}
                            className="shrink-0 opacity-100 hover:bg-pastel-red hover:text-pastel-red-foreground lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
                          >
                            <TrashIcon className="size-3.5" weight="bold" aria-hidden />
                          </Button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </nav>
    </aside>
  )
}
