import { notFound } from "next/navigation"
import {
  ImageSquareIcon,
  ScrollIcon,
  TagIcon,
  TextAlignLeftIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react/ssr"
import { getAgent, AGENTS } from "@/lib/agents/registry"
import { AgentWorkspace } from "@/components/chat/agent-workspace"

const AGENT_ICONS = {
  "storyboard-generator": ScrollIcon,
  "image-prompt-extractor": TextAlignLeftIcon,
  "image-generator": ImageSquareIcon,
  "video-prompt-extractor": VideoCameraIcon,
  "post-processing": TagIcon,
} as const

export function generateStaticParams() {
  return AGENTS.map((agent) => ({ agentId: agent.id }))
}

export default async function AgentPage({
  params,
}: {
  params: Promise<{ agentId: string }>
}) {
  const { agentId } = await params
  const agent = getAgent(agentId)
  if (!agent) notFound()

  const AgentIcon = AGENT_ICONS[agent.id as keyof typeof AGENT_ICONS] ?? ScrollIcon

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6">
        <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-card text-primary">
          <AgentIcon className="size-[18px]" weight="regular" aria-hidden />
        </div>
        <h1 className="min-w-0 truncate text-sm leading-tight font-semibold tracking-tight text-foreground sm:text-base">
          {agent.name}
        </h1>
      </header>
      <div className="min-h-0 flex-1">
        <AgentWorkspace agent={agent} />
      </div>
    </div>
  )
}
