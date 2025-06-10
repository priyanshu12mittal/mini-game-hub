"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ModeToggle } from "./mode-toggle"
import { Button } from "./ui/button"
import { Home, Settings, Volume2, VolumeX } from "lucide-react"
import { useSound } from "./sound-provider"

export default function Header() {
  const pathname = usePathname()
  const { soundEnabled, toggleSound } = useSound()

  return (
    <header className="border-b sticky top-0 bg-background z-10">
      <div className="container mx-auto p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="text-xl font-bold flex items-center gap-2">
            <span className="bg-primary text-primary-foreground p-1 rounded">🎮</span>
            <span>Mini Game Hub</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          {pathname !== "/" && (
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <Home className="h-5 w-5" />
                <span className="sr-only">Home</span>
              </Link>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSound}
            title={soundEnabled ? "Mute sounds" : "Enable sounds"}
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            <span className="sr-only">{soundEnabled ? "Mute sounds" : "Enable sounds"}</span>
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <Link href="/settings">
              <Settings className="h-5 w-5" />
              <span className="sr-only">Settings</span>
            </Link>
          </Button>
          <ModeToggle />
        </div>
      </div>
    </header>
  )
}
