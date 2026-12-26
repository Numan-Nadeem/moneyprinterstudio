import { PageHeader, PageShell } from "@/components/page-header"
import { SettingsNav } from "@/components/settings/settings-nav"
import { ProvidersSection } from "@/components/settings/providers-section"
import { AgentsSection } from "@/components/settings/agents-section"
import { ReferenceImagesSection } from "@/components/settings/reference-images-section"
import { PipelineSection } from "@/components/settings/pipeline-section"

export const metadata = { title: "Settings" }

export default function SettingsPage() {
  return (
    <PageShell>
      <PageHeader
        title="Settings"
        description="Providers, agent routing, character references, and pipeline behavior — saved in this browser, sent only with your own requests."
      />

      <SettingsNav />

      <div className="flex flex-col gap-12 md:gap-16">
        <ProvidersSection />
        <AgentsSection />
        <ReferenceImagesSection />
        <PipelineSection />
      </div>
    </PageShell>
  )
}
