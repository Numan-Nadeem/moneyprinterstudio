import { GalleryGrid } from "@/components/gallery/gallery-grid"

export const metadata = {
  title: "Gallery",
  description:
    "Every 9:16 scene frame generated in the studio, saved automatically with its prompt and ready to download.",
}

export default function GalleryPage() {
  return <GalleryGrid />
}
