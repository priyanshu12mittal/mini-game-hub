"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useRef, useState, useCallback } from "react"
import { AlertCircle, Play, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function FlappyBirdPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [gameState, setGameState] = useState<"waiting" | "playing" | "gameOver">("waiting")

  const { recordWin, recordLoss, getGameStats } = useGameState()
  const { playSound } = useSound()

  const gameStateRef = useRef(gameState)
  const animationFrameRef = useRef<number>()

  useEffect(() => {
    gameStateRef.current = gameState
  }, [gameState])

  useEffect(() => {
    const stats = getGameStats("flappy-bird")
    setBestScore(stats.bestScore || 0)
  }, [getGameStats])

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const gameWidth = canvas.width
    const gameHeight = canvas.height

    // Game objects
    const bird = {
      x: 100,
      y: gameHeight / 2,
      velocity: 0,
      gravity: 0.5,
      jumpPower: -10,
      radius: 20,
    }

    const pipes: { x: number; topHeight: number; bottomY: number; passed: boolean }[] = []
    const pipeWidth = 60
    const pipeGap = 150
    let pipeTimer = 0
    let currentScore = 0

    const addPipe = () => {
      const topHeight = Math.random() * (gameHeight - pipeGap - 100) + 50
      pipes.push({
        x: gameWidth,
        topHeight,
        bottomY: topHeight + pipeGap,
        passed: false,
      })
    }

    const handleClick = () => {
      if (gameStateRef.current === "waiting") {
        setGameState("playing")
      } else if (gameStateRef.current === "playing") {
        bird.velocity = bird.jumpPower
        playSound("move")
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault()
        handleClick()
      }
    }

    canvas.addEventListener("click", handleClick)
    document.addEventListener("keydown", handleKeyDown)

    const animate = () => {
      ctx.clearRect(0, 0, gameWidth, gameHeight)

      if (gameStateRef.current === "playing") {
        // Update bird
        bird.velocity += bird.gravity
        bird.y += bird.velocity

        // Add pipes
        pipeTimer++
        if (pipeTimer > 120) {
          addPipe()
          pipeTimer = 0
        }

        // Update pipes
        for (let i = pipes.length - 1; i >= 0; i--) {
          const pipe = pipes[i]
          pipe.x -= 3

          // Remove off-screen pipes
          if (pipe.x + pipeWidth < 0) {
            pipes.splice(i, 1)
            continue
          }

          // Check if bird passed pipe
          if (!pipe.passed && bird.x > pipe.x + pipeWidth) {
            pipe.passed = true
            currentScore++
            setScore(currentScore)
            playSound("win")
          }

          // Collision detection
          if (
            bird.x + bird.radius > pipe.x &&
            bird.x - bird.radius < pipe.x + pipeWidth &&
            (bird.y - bird.radius < pipe.topHeight || bird.y + bird.radius > pipe.bottomY)
          ) {
            setGameState("gameOver")
            recordLoss("flappy-bird", currentScore)
            if (currentScore > bestScore) {
              setBestScore(currentScore)
            }
            playSound("lose")
            return
          }
        }

        // Check ground/ceiling collision
        if (bird.y + bird.radius > gameHeight || bird.y - bird.radius < 0) {
          setGameState("gameOver")
          recordLoss("flappy-bird", currentScore)
          if (currentScore > bestScore) {
            setBestScore(currentScore)
          }
          playSound("lose")
          return
        }
      }

      // Draw background
      ctx.fillStyle = "#87CEEB"
      ctx.fillRect(0, 0, gameWidth, gameHeight)

      // Draw pipes
      ctx.fillStyle = "#228B22"
      pipes.forEach((pipe) => {
        // Top pipe
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.topHeight)
        // Bottom pipe
        ctx.fillRect(pipe.x, pipe.bottomY, pipeWidth, gameHeight - pipe.bottomY)

        // Pipe caps
        ctx.fillStyle = "#32CD32"
        ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, pipeWidth + 10, 20)
        ctx.fillRect(pipe.x - 5, pipe.bottomY, pipeWidth + 10, 20)
        ctx.fillStyle = "#228B22"
      })

      // Draw bird
      ctx.beginPath()
      ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2)
      ctx.fillStyle = "#FFD700"
      ctx.fill()
      ctx.strokeStyle = "#FFA500"
      ctx.lineWidth = 3
      ctx.stroke()

      // Draw eye
      ctx.beginPath()
      ctx.arc(bird.x + 8, bird.y - 5, 3, 0, Math.PI * 2)
      ctx.fillStyle = "#000"
      ctx.fill()

      // Draw beak
      ctx.beginPath()
      ctx.moveTo(bird.x + bird.radius, bird.y)
      ctx.lineTo(bird.x + bird.radius + 10, bird.y - 5)
      ctx.lineTo(bird.x + bird.radius + 10, bird.y + 5)
      ctx.closePath()
      ctx.fillStyle = "#FF4500"
      ctx.fill()

      // Draw ground
      ctx.fillStyle = "#8B4513"
      ctx.fillRect(0, gameHeight - 20, gameWidth, 20)

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      canvas.removeEventListener("click", handleClick)
      document.removeEventListener("keydown", handleKeyDown)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [playSound, recordLoss, bestScore])

  const startGame = () => {
    setScore(0)
    setGameState("playing")
    gameLoop()
    playSound("click")
  }

  const resetGame = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
    setGameState("waiting")
    setScore(0)
    playSound("click")
  }

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  return (
    <GameLayout id="flappy-bird" title="Flappy Bird" description="Tap to fly through pipes without crashing.">
      <div className="flex flex-col items-center">
        {gameState === "gameOver" && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>You crashed! Final score: {score}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between w-full max-w-md mb-4">
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Score</div>
            <div className="text-xl font-bold">{score}</div>
          </div>
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Best</div>
            <div className="text-xl font-bold">{bestScore}</div>
          </div>
        </div>

        <div className="relative border border-border mb-4">
          <canvas ref={canvasRef} width={640} height={480} className="bg-sky-200" />

          {gameState === "waiting" && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold mb-2">Flappy Bird</h3>
                <p className="text-sm text-muted-foreground">Click or press space to flap</p>
              </div>
              <Button onClick={startGame} className="flex items-center gap-2">
                <Play className="h-4 w-4" />
                Start Game
              </Button>
            </div>
          )}
        </div>

        {gameState === "gameOver" && (
          <Button onClick={resetGame} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Play Again
          </Button>
        )}

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Click the screen or press space to flap.
          <br />
          Avoid the pipes and don't hit the ground!
        </div>
      </div>
    </GameLayout>
  )
}
