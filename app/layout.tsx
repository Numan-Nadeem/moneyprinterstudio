import type { Metadata, Viewport } from "next"
import { Geist, Red_Hat_Mono } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const redHatMono = Red_Hat_Mono({
  variable: "--font-red-hat-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "MoneyPrinter Studio — One idea, a finished film plan",
    template: "%s — MoneyPrinter Studio",
  },
  description:
    "A local-first AI film production line for solo filmmakers. Five specialist agents turn one logline into a storyboard, scene-by-scene 9:16 frames, video prompts, and upload metadata — using your own model providers.",
  applicationName: "MoneyPrinter Studio",
  openGraph: {
    type: "website",
    siteName: "MoneyPrinter Studio",
    title: "MoneyPrinter Studio — One idea, a finished film plan",
    description:
      "A local-first AI film production line for solo filmmakers — storyboard, scene prompts, 9:16 frames, video prompts, and upload metadata with your own model keys.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MoneyPrinter Studio — One idea, a finished film plan",
    description:
      "A local-first AI film production line for solo filmmakers — storyboard, scene prompts, 9:16 frames, video prompts, and upload metadata with your own model keys.",
  },
  other: {
    "page-type": "software",
    "site-kind": "software",
  },
}

export const viewport: Viewport = {
  themeColor: "#0e0d0c",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${redHatMono.variable} h-full bg-background antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to content
        </a>
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  )
}
