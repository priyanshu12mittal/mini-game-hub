"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"

type SoundContextType = {
  soundEnabled: boolean
  toggleSound: () => void
  playSound: (soundName: string) => void
}

const SoundContext = createContext<SoundContextType | undefined>(undefined)

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(true)

  useEffect(() => {
    // Load sound preference from localStorage
    const savedPreference = localStorage.getItem("soundEnabled")
    if (savedPreference !== null) {
      setSoundEnabled(savedPreference === "true")
    }
  }, [])

  const toggleSound = () => {
    const newValue = !soundEnabled
    setSoundEnabled(newValue)
    localStorage.setItem("soundEnabled", String(newValue))
  }

  const playSound = (soundName: string) => {
    if (!soundEnabled) return

    // Create simple beep sounds using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      // Different frequencies for different sounds
      const frequencies: Record<string, number> = {
        click: 800,
        win: 1000,
        lose: 300,
        move: 600,
      }

      oscillator.frequency.setValueAtTime(frequencies[soundName] || 500, audioContext.currentTime)
      oscillator.type = "sine"

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.1)
    } catch (error) {
      // Fallback: just log if Web Audio API is not available
      console.log(`Sound: ${soundName}`)
    }
  }

  return <SoundContext.Provider value={{ soundEnabled, toggleSound, playSound }}>{children}</SoundContext.Provider>
}

export function useSound() {
  const context = useContext(SoundContext)
  if (context === undefined) {
    throw new Error("useSound must be used within a SoundProvider")
  }
  return context
}
