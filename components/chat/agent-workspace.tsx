"use client"

import { AgentChat } from "@/components/chat/agent-chat"
import { ImageChat } from "@/components/chat/image-chat"
import { SessionPanel } from "@/components/chat/session-panel"
import { useAgentProvider } from "@/hooks/use-agent-provider"
import { useAgentSessions } from "@/hooks/use-agent-sessions"
import { deleteAgentChat } from "@/lib/store/chat-registry"
import { imageChatKey } from "@/lib/store/chat-store"
import { purgeSessionStorage } from "@/lib/store/session-store"
import type { AgentDefinition } from "@/lib/agents/registry"

/**
 * Client shell for an agent page. Owns the per-agent session list and the
 * active selection, rendering the active session's conversation on the left
 * and the session switcher on the right. Each session is fully isolated —
 * switching remounts the chat (via `key`) so only the current session's
 * context and memory are ever loaded.
 */
export function AgentWorkspace({ agent }: { agent: AgentDefinition }) {
  const { provider } = useAgentProvider(agent.id, { image: agent.type === "image" })
  const {
    sessions,
    activeId,
    select,
    create,
    rename,
    remove,
    titleFromFirstMessage,
    activeIsBlank,
    ready,
  } = useAgentSessions(agent.id)

  function handleRemove(id: string) {
    // Clean up the conversation storage/instance for the removed session.
    if (agent.type === "image") {
      purgeSessionStorage([imageChatKey(agent.id, id)])
    } else {
      deleteAgentChat(agent.id, id)
    }
    remove(id)
  }

  if (!ready || !activeId) {
    return <div className="h-full min-h-0" />
  }

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      <div
        key={activeId}
        className="flex min-h-0 min-w-0 flex-1 flex-col animate-in fade-in-0 duration-150 ease-ui"
      >
        {agent.type === "image" ? (
          <ImageChat
            agent={agent}
            sessionId={activeId}
            onFirstMessage={(text) => titleFromFirstMessage(activeId, text)}
          />
        ) : (
          <AgentChat
            agent={agent}
            sessionId={activeId}
            onFirstMessage={(text) => titleFromFirstMessage(activeId, text)}
          />
        )}
      </div>
      {provider && (
        <SessionPanel
          sessions={sessions}
          activeId={activeId}
          onSelect={select}
          onCreate={create}
          onRename={rename}
          onRemove={handleRemove}
          newChatDisabled={activeIsBlank}
        />
      )}
    </div>
  )
}
