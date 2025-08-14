import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { UserProvider } from "@/contexts/user-context"
import "./globals.css"

export const metadata: Metadata = {
  title: "StudyMate - AI-Powered PDF Q&A for Students",
  description:
    "Transform your study materials into intelligent conversations. Upload PDFs and ask questions to get contextual answers powered by IBM Watsonx AI.",
  generator: "StudyMate",
  keywords: ["AI", "PDF", "Q&A", "Study", "Education", "IBM Watsonx", "Academic", "Learning"],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <UserProvider>{children}</UserProvider>
      </body>
    </html>
  )
}
