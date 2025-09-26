import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { LanguageProvider } from "@/components/providers/language-provider"
import { ToastProvider } from "@/components/providers/toast-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { DemoBanner } from "@/components/ui/banner"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Rural Welfare Scheme Portal",
  description: "Find and apply for government welfare schemes",
  keywords: "welfare, schemes, government, rural, benefits, eligibility",
  authors: [{ name: "Rural Welfare Portal Team" }],
  viewport: "width=device-width, initial-scale=1",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider>
          <LanguageProvider>
            <ToastProvider>
              <DemoBanner />
              <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
                {children}
              </div>
            </ToastProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
