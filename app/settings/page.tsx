"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useTheme } from "next-themes"
import { Trash2 } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

export default function SettingsPage() {
  const { soundEnabled, toggleSound } = useSound()
  const { setTheme, theme } = useTheme()
  const { resetStats } = useGameState()
  const [difficulty, setDifficulty] = useState("normal")
  const { toast } = useToast()

  const handleResetStats = () => {
    // Reset stats for all games
    resetStats("snake")
    resetStats("tic-tac-toe")
    resetStats("rock-paper-scissors")
    resetStats("wordle")

    toast({
      title: "Stats Reset",
      description: "All game statistics have been reset.",
    })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">Customize your Mini Game Hub experience</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="game">Game Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Sound</CardTitle>
              <CardDescription>Configure sound settings for the application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="sound-toggle">Enable sound effects</Label>
                <Switch id="sound-toggle" checked={soundEnabled} onCheckedChange={toggleSound} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>Manage your game data and statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="destructive" onClick={handleResetStats} className="flex items-center gap-2">
                <Trash2 className="h-4 w-4" />
                Reset All Game Statistics
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>Choose your preferred color theme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <Button
                  variant={theme === "light" ? "default" : "outline"}
                  className="w-full"
                  onClick={() => setTheme("light")}
                >
                  Light
                </Button>
                <Button
                  variant={theme === "dark" ? "default" : "outline"}
                  className="w-full"
                  onClick={() => setTheme("dark")}
                >
                  Dark
                </Button>
                <Button
                  variant={theme === "system" ? "default" : "outline"}
                  className="w-full"
                  onClick={() => setTheme("system")}
                >
                  System
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="game" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Difficulty</CardTitle>
              <CardDescription>Set the difficulty level for games</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <Button
                  variant={difficulty === "easy" ? "default" : "outline"}
                  className="w-full"
                  onClick={() => setDifficulty("easy")}
                >
                  Easy
                </Button>
                <Button
                  variant={difficulty === "normal" ? "default" : "outline"}
                  className="w-full"
                  onClick={() => setDifficulty("normal")}
                >
                  Normal
                </Button>
                <Button
                  variant={difficulty === "hard" ? "default" : "outline"}
                  className="w-full"
                  onClick={() => setDifficulty("hard")}
                >
                  Hard
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
