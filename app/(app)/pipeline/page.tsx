import { PipelineBoard } from "@/components/pipeline/pipeline-board"

export const metadata = {
  title: "Pipeline",
  description:
    "Turn a finished storyboard into extracted scene prompts, rendered 9:16 frames, video prompts, and upload metadata.",
}

export default function PipelinePage() {
  return <PipelineBoard />
}
