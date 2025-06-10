"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState } from "react"
import { AlertCircle, Play, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Hole = {
  id: number
  hasMole: boolean
  isHit: boolean
}

const GAME_DURATION = 30 // seconds
const MOLE_SHOW_TIME = 1500 // milliseconds
const MOLE_HIDE_TIME = 800 // milliseconds

export default function WhackAMolePage() {
  const [holes, setHoles] = useState<Hole[]>(
    Array.from({ length: 9 }, (_, i) => ({ id: i, hasMole: false, isHit: false })),
  )
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [gameState, setGameState] = useState<"waiting" | "playing" | "gameOver">("waiting")
  const [bestScore, setBestScore] = useState(0)

  const { recordWin, getGameStats } = useGameState()
  const { playSound } = useSound()

  useEffect(() => {
    const stats = getGameStats("whack-a-mole")
    setBestScore(stats.bestScore || 0)
  }, [getGameStats])

  // Game timer
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (gameState === "playing" && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setGameState("gameOver")
            recordWin("whack-a-mole", score)
            if (score > bestScore) {
              setBestScore(score)
            }
            playSound("win")
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [gameState, timeLeft, score, bestScore, recordWin, playSound])

  // Mole spawning
  useEffect(() => {
    let moleTimer: NodeJS.Timeout

    if (gameState === "playing") {
      const spawnMole = () => {
        // Hide all current moles
        setHoles((prev) => prev.map((hole) => ({ ...hole, hasMole: false, isHit: false })))

        // Randomly spawn new moles (1-3 moles)
        const numMoles = Math.floor(Math.random() * 3) + 1
        const availableHoles = Array.from({ length: 9 }, (_, i) => i)

        for (let i = 0; i < numMoles; i++) {
          if (availableHoles.length === 0) break

          const randomIndex = Math.floor(Math.random() * availableHoles.length)
          const holeIndex = availableHoles.splice(randomIndex, 1)[0]

          setHoles((prev) =>
            prev.map((hole) => (hole.id === holeIndex ? { ...hole, hasMole: true, isHit: false } : hole)),
          )
        }

        // Hide moles after show time
        setTimeout(() => {
          setHoles((prev) => prev.map((hole) => ({ ...hole, hasMole: false, isHit: false })))
        }, MOLE_SHOW_TIME)

        // Schedule next mole spawn
        moleTimer = setTimeout(spawnMole, MOLE_SHOW_TIME + MOLE_HIDE_TIME)
      }

      // Start spawning moles
      moleTimer = setTimeout(spawnMole, 500)
    }

    return () => clearTimeout(moleTimer)
  }, [gameState])

  const startGame = () => {
    setScore(0)
    setTimeLeft(GAME_DURATION)
    setGameState("playing")
    setHoles((prev) => prev.map((hole) => ({ ...hole, hasMole: false, isHit: false })))
    playSound("click")
  }

  const resetGame = () => {
    setScore(0)
    setTimeLeft(GAME_DURATION)
    setGameState("waiting")
    setHoles((prev) => prev.map((hole) => ({ ...hole, hasMole: false, isHit: false })))
    playSound("click")
  }

  const whackMole = (holeId: number) => {
    if (gameState !== "playing") return

    const hole = holes[holeId]
    if (hole.hasMole && !hole.isHit) {
      setScore((prev) => prev + 1)
      setHoles((prev) => prev.map((h) => (h.id === holeId ? { ...h, isHit: true } : h)))
      playSound("win")

      // Hide the hit mole after a short delay
      setTimeout(() => {
        setHoles((prev) => prev.map((h) => (h.id === holeId ? { ...h, hasMole: false, isHit: false } : h)))
      }, 200)
    } else {
      playSound("lose")
    }
  }

  const getMoleClassName = (hole: Hole) => {
    let className =
      "w-20 h-20 rounded-full border-4 border-brown-600 cursor-pointer transition-all duration-200 flex items-center justify-center text-4xl "

    if (hole.hasMole && !hole.isHit) {
      className += "bg-brown-400 hover:bg-brown-500 transform hover:scale-110 "
    } else if (hole.isHit) {
      className += "bg-red-400 "
    } else {
      className += "bg-brown-800 "
    }

    return className
  }

  const getMoleEmoji = (hole: Hole) => {
    if (hole.isHit) return "💥"
    if (hole.hasMole) return "🐹"
    return "🕳️"
  }

  return (
    <GameLayout id="whack-a-mole" title="Whack-a-Mole" description="Click on appearing moles within the time limit.">
      <div className="flex flex-col items-center">
        {gameState === "gameOver" && (
          <Alert className="mb-4 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Time's Up!</AlertTitle>
            <AlertDescription>
              You whacked {score} moles! {score > 0 && score === bestScore && "New best score!"}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between w-full max-w-md mb-6">
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Score</div>
            <div className="text-2xl font-bold">{score}</div>
          </div>
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Time</div>
            <div className="text-2xl font-bold">{timeLeft}s</div>
          </div>
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Best</div>
            <div className="text-2xl font-bold">{bestScore}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6 p-6 bg-green-100 dark:bg-green-900/20 rounded-lg">
          {holes.map((hole) => (
            <button
              key={hole.id}
              className={getMoleClassName(hole)}
              onClick={() => whackMole(hole.id)}
              disabled={gameState !== "playing"}
            >
              {getMoleEmoji(hole)}
            </button>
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
          Click on the moles as they appear!
          <br />
          You have {GAME_DURATION} seconds to whack as many as possible.
        </div>
      </div>
    </GameLayout>
  )
}
