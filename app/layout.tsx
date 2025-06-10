import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import Header from "@/components/header"
import { Toaster } from "@/components/ui/toaster"
import { SoundProvider } from "@/components/sound-provider"
import { EasterEggListener } from "@/components/easter-egg-listener"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Mini Game Hub",
  description: "A collection of classic browser games",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SoundProvider>
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1 container mx-auto p-4">{children}</main>
              <footer className="py-4 border-t">
                <div className="container mx-auto text-center text-sm text-muted-foreground">
                  © {new Date().getFullYear()} Mini Game Hub
                </div>
              </footer>
            </div>
            <Toaster />
            <EasterEggListener />
          </SoundProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
