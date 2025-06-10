"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState } from "react"
import { AlertCircle, Play, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Color = "red" | "blue" | "green" | "yellow"

const COLORS: Color[] = ["red", "blue", "green", "yellow"]

const COLOR_STYLES = {
  red: "bg-red-500 hover:bg-red-600 active:bg-red-700",
  blue: "bg-blue-500 hover:bg-blue-600 active:bg-blue-700",
  green: "bg-green-500 hover:bg-green-600 active:bg-green-700",
  yellow: "bg-yellow-500 hover:bg-yellow-600 active:bg-yellow-700",
}

export default function SimonSaysPage() {
  const [sequence, setSequence] = useState<Color[]>([])
  const [playerSequence, setPlayerSequence] = useState<Color[]>([])
  const [isShowingSequence, setIsShowingSequence] = useState(false)
  const [activeColor, setActiveColor] = useState<Color | null>(null)
  const [gameState, setGameState] = useState<"waiting" | "playing" | "gameOver">("waiting")
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)

  const { recordWin, recordLoss, getGameStats } = useGameState()
  const { playSound } = useSound()

  useEffect(() => {
    const stats = getGameStats("simon-says")
    setBestScore(stats.bestScore || 0)
  }, [getGameStats])

  const startGame = () => {
    const newSequence = [getRandomColor()]
    setSequence(newSequence)
    setPlayerSequence([])
    setScore(0)
    setGameState("playing")
    showSequence(newSequence)
    playSound("click")
  }

  const getRandomColor = (): Color => {
    return COLORS[Math.floor(Math.random() * COLORS.length)]
  }

  const showSequence = async (seq: Color[]) => {
    setIsShowingSequence(true)
    setActiveColor(null)

    // Wait a bit before starting
    await new Promise((resolve) => setTimeout(resolve, 500))

    for (let i = 0; i < seq.length; i++) {
      const color = seq[i]
      setActiveColor(color)
      playColorSound(color)

      await new Promise((resolve) => setTimeout(resolve, 600))
      setActiveColor(null)
      await new Promise((resolve) => setTimeout(resolve, 200))
    }

    setIsShowingSequence(false)
  }

  const playColorSound = (color: Color) => {
    // Different frequencies for different colors
    const frequencies = {
      red: 220,
      blue: 277,
      green: 330,
      yellow: 415,
    }

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(frequencies[color], audioContext.currentTime)
      oscillator.type = "sine"

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (error) {
      // Fallback
      playSound("move")
    }
  }

  const handleColorClick = (color: Color) => {
    if (isShowingSequence || gameState !== "playing") return

    const newPlayerSequence = [...playerSequence, color]
    setPlayerSequence(newPlayerSequence)

    // Flash the color
    setActiveColor(color)
    playColorSound(color)
    setTimeout(() => setActiveColor(null), 200)

    // Check if the player's input is correct
    const currentIndex = newPlayerSequence.length - 1
    if (newPlayerSequence[currentIndex] !== sequence[currentIndex]) {
      // Wrong color - game over
      setGameState("gameOver")
      recordLoss("simon-says", score)
      if (score > bestScore) {
        setBestScore(score)
      }
      playSound("lose")
      return
    }

    // Check if player completed the sequence
    if (newPlayerSequence.length === sequence.length) {
      const newScore = score + 1
      setScore(newScore)

      if (newScore > bestScore) {
        setBestScore(newScore)
      }

      // Add new color to sequence
      const newSequence = [...sequence, getRandomColor()]
      setSequence(newSequence)
      setPlayerSequence([])

      playSound("win")

      // Show the new sequence after a delay
      setTimeout(() => {
        showSequence(newSequence)
      }, 1000)
    }
  }

  const resetGame = () => {
    setSequence([])
    setPlayerSequence([])
    setScore(0)
    setGameState("waiting")
    setActiveColor(null)
    setIsShowingSequence(false)
    playSound("click")
  }

  const getButtonClassName = (color: Color) => {
    let className = `w-32 h-32 rounded-lg transition-all duration-150 border-4 border-gray-800 ${COLOR_STYLES[color]} `

    if (activeColor === color) {
      className += "brightness-150 scale-105 "
    }

    if (isShowingSequence) {
      className += "cursor-not-allowed "
    } else {
      className += "cursor-pointer transform hover:scale-105 active:scale-95 "
    }

    return className
  }

  return (
    <GameLayout id="simon-says" title="Simon Says" description="Repeat the color and sound sequence.">
      <div className="flex flex-col items-center">
        {gameState === "gameOver" && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>
              You reached level {score}! {score > 0 && score === bestScore && "New best score!"}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between w-full max-w-md mb-6">
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Level</div>
            <div className="text-2xl font-bold">{score}</div>
          </div>
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Best</div>
            <div className="text-2xl font-bold">{bestScore}</div>
          </div>
        </div>

        {isShowingSequence && (
          <div className="mb-4 text-center">
            <div className="text-lg font-semibold">Watch the sequence...</div>
            <div className="text-sm text-muted-foreground">
              Step {sequence.length - playerSequence.length} of {sequence.length}
            </div>
          </div>
        )}

        {gameState === "playing" && !isShowingSequence && (
          <div className="mb-4 text-center">
            <div className="text-lg font-semibold">Your turn!</div>
            <div className="text-sm text-muted-foreground">
              Progress: {playerSequence.length}/{sequence.length}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-6">
          {COLORS.map((color) => (
            <button
              key={color}
              className={getButtonClassName(color)}
              onClick={() => handleColorClick(color)}
              disabled={isShowingSequence || gameState !== "playing"}
            />
          ))}
        </div>

        <div className="flex gap-2">
          {gameState === "waiting" && (
            <Button onClick={startGame} className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              Start Game
            </Button>
          )}

          {gameState === "gameOver" && (
            <Button onClick={resetGame} className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Play Again
            </Button>
          )}
        </div>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Watch the sequence, then repeat it by clicking the colors.
          <br />
          Each level adds one more color to remember!
        </div>
      </div>
    </GameLayout>
  )
}
