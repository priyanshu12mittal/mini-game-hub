"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useRef, useState, useCallback } from "react"
import { AlertCircle, Play, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function BreakoutPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [gameState, setGameState] = useState<"waiting" | "playing" | "paused" | "won" | "lost">("waiting")
  const [level, setLevel] = useState(1)

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  const gameStateRef = useRef(gameState)
  const animationFrameRef = useRef<number>()

  useEffect(() => {
    gameStateRef.current = gameState
  }, [gameState])

  const initializeGame = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return null

    const ctx = canvas.getContext("2d")
    if (!ctx) return null

    const gameWidth = canvas.width
    const gameHeight = canvas.height

    // Game objects
    const ball = {
      x: gameWidth / 2,
      y: gameHeight - 50,
      dx: 4,
      dy: -4,
      radius: 8,
    }

    const paddle = {
      x: gameWidth / 2 - 50,
      y: gameHeight - 20,
      width: 100,
      height: 10,
      speed: 8,
    }

    // Bricks
    const brickRows = 5
    const brickCols = 8
    const brickWidth = gameWidth / brickCols - 10
    const brickHeight = 20
    const bricks: { x: number; y: number; width: number; height: number; visible: boolean; color: string }[] = []

    const colors = ["#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4", "#ffeaa7"]

    for (let row = 0; row < brickRows; row++) {
      for (let col = 0; col < brickCols; col++) {
        bricks.push({
          x: col * (brickWidth + 10) + 5,
          y: row * (brickHeight + 5) + 50,
          width: brickWidth,
          height: brickHeight,
          visible: true,
          color: colors[row],
        })
      }
    }

    const keys = {
      left: false,
      right: false,
    }

    return { ctx, ball, paddle, bricks, keys, gameWidth, gameHeight }
  }, [])

  const gameLoop = useCallback(() => {
    const gameData = initializeGame()
    if (!gameData) return

    const { ctx, ball, paddle, bricks, keys, gameWidth, gameHeight } = gameData

    let currentScore = 0
    let currentLives = 3
    const currentLevel = 1

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          keys.left = true
          break
        case "ArrowRight":
        case "d":
        case "D":
          keys.right = true
          break
        case " ":
          e.preventDefault()
          if (gameStateRef.current === "waiting") {
            setGameState("playing")
          }
          break
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          keys.left = false
          break
        case "ArrowRight":
        case "d":
        case "D":
          keys.right = false
          break
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (rect) {
        const mouseX = e.clientX - rect.left
        paddle.x = mouseX - paddle.width / 2

        // Keep paddle within bounds
        if (paddle.x < 0) paddle.x = 0
        if (paddle.x + paddle.width > gameWidth) paddle.x = gameWidth - paddle.width
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("keyup", handleKeyUp)
    document.addEventListener("mousemove", handleMouseMove)

    const animate = () => {
      if (gameStateRef.current !== "playing") {
        animationFrameRef.current = requestAnimationFrame(animate)
        return
      }

      // Clear canvas
      ctx.clearRect(0, 0, gameWidth, gameHeight)

      // Move paddle
      if (keys.left && paddle.x > 0) {
        paddle.x -= paddle.speed
      }
      if (keys.right && paddle.x < gameWidth - paddle.width) {
        paddle.x += paddle.speed
      }

      // Move ball
      ball.x += ball.dx
      ball.y += ball.dy

      // Ball collision with walls
      if (ball.x + ball.radius > gameWidth || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx
        playSound("move")
      }
      if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy
        playSound("move")
      }

      // Ball collision with paddle
      if (ball.y + ball.radius > paddle.y && ball.x > paddle.x && ball.x < paddle.x + paddle.width && ball.dy > 0) {
        ball.dy = -ball.dy

        // Add some angle based on where ball hits paddle
        const hitPos = (ball.x - paddle.x) / paddle.width
        ball.dx = (hitPos - 0.5) * 8
        playSound("move")
      }

      // Ball collision with bricks
      for (let i = 0; i < bricks.length; i++) {
        const brick = bricks[i]
        if (
          brick.visible &&
          ball.x > brick.x &&
          ball.x < brick.x + brick.width &&
          ball.y > brick.y &&
          ball.y < brick.y + brick.height
        ) {
          brick.visible = false
          ball.dy = -ball.dy
          currentScore += 10
          setScore(currentScore)
          playSound("win")
          break
        }
      }

      // Check if all bricks are destroyed
      const visibleBricks = bricks.filter((brick) => brick.visible)
      if (visibleBricks.length === 0) {
        setGameState("won")
        recordWin("breakout", currentScore)
        playSound("win")
        return
      }

      // Ball falls below paddle
      if (ball.y > gameHeight) {
        currentLives--
        setLives(currentLives)

        if (currentLives <= 0) {
          setGameState("lost")
          recordLoss("breakout", currentScore)
          playSound("lose")
          return
        } else {
          // Reset ball position
          ball.x = gameWidth / 2
          ball.y = gameHeight - 50
          ball.dx = 4
          ball.dy = -4
          playSound("lose")
        }
      }

      // Draw everything
      // Draw bricks
      bricks.forEach((brick) => {
        if (brick.visible) {
          ctx.fillStyle = brick.color
          ctx.fillRect(brick.x, brick.y, brick.width, brick.height)
          ctx.strokeStyle = "#fff"
          ctx.strokeRect(brick.x, brick.y, brick.width, brick.height)
        }
      })

      // Draw paddle
      ctx.fillStyle = "#333"
      ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height)

      // Draw ball
      ctx.beginPath()
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2)
      ctx.fillStyle = "#ff6b6b"
      ctx.fill()
      ctx.closePath()

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("keyup", handleKeyUp)
      document.removeEventListener("mousemove", handleMouseMove)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [initializeGame, playSound, recordWin, recordLoss])

  const startGame = () => {
    setScore(0)
    setLives(3)
    setLevel(1)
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
    setLives(3)
    setLevel(1)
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
    <GameLayout id="breakout" title="Breakout" description="Paddle and ball game that breaks bricks.">
      <div className="flex flex-col items-center">
        {gameState === "won" && (
          <Alert className="mb-4 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>You Won!</AlertTitle>
            <AlertDescription>All bricks destroyed! Final score: {score}</AlertDescription>
          </Alert>
        )}

        {gameState === "lost" && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>No lives left! Final score: {score}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between w-full max-w-md mb-4">
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Score</div>
            <div className="text-xl font-bold">{score}</div>
          </div>
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Lives</div>
            <div className="text-xl font-bold">{lives}</div>
          </div>
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Level</div>
            <div className="text-xl font-bold">{level}</div>
          </div>
        </div>

        <div className="relative border border-border mb-4">
          <canvas ref={canvasRef} width={640} height={480} className="bg-background" />

          {gameState === "waiting" && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
              <Button onClick={startGame} className="flex items-center gap-2">
                <Play className="h-4 w-4" />
                Start Game
              </Button>
            </div>
          )}
        </div>

        {(gameState === "won" || gameState === "lost") && (
          <Button onClick={resetGame} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Play Again
          </Button>
        )}

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Use arrow keys or mouse to move the paddle.
          <br />
          Press space to start. Break all bricks to win!
        </div>
      </div>
    </GameLayout>
  )
}
