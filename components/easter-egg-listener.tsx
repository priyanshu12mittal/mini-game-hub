"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export function EasterEggListener() {
  const router = useRouter()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Check if we're not in an input field
        const target = e.target as HTMLElement
        if (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA" && !target.isContentEditable) {
          e.preventDefault()
          router.push("/easter-egg")
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    console.log('🎮 Easter egg loaded! Press "K" anywhere for a surprise!')

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [router])

  return null
}
