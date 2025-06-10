"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useGameState } from "@/lib/use-game-state"
import { ArrowLeft, Trophy, XCircle } from "lucide-react"
import Link from "next/link"
import { useSound } from "./sound-provider"

interface GameLayoutProps {
  id: string
  title: string
  description: string
  children: React.ReactNode
}

export function GameLayout({ id, title, description, children }: GameLayoutProps) {
  const { getGameStats } = useGameState()
  const stats = getGameStats(id)
  const { playSound } = useSound()

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="ghost" asChild onClick={() => playSound("click")}>
          <Link href="/" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Games
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <Card className="overflow-hidden">
          <CardContent className="p-6">{children}</CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Game Info</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    Wins
                  </span>
                  <span>{stats.wins}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    Losses
                  </span>
                  <span>{stats.losses}</span>
                </div>
                <div className="flex justify-between">
                  <span>Games Played</span>
                  <span>{stats.gamesPlayed}</span>
                </div>
                {stats.bestScore !== undefined && (
                  <div className="flex justify-between">
                    <span>Best Score</span>
                    <span>{stats.bestScore}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
