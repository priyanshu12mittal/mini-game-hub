"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useRef, useState, useCallback } from "react"
import { AlertCircle, Play, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT"
type Position = { x: number; y: number }

const GRID_SIZE = 20
const CELL_SIZE = 20
const INITIAL_SPEED = 150

export default function SnakePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }])
  const [food, setFood] = useState<Position>({ x: 15, y: 15 })
  const [direction, setDirection] = useState<Direction>("RIGHT")
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [isPaused, setIsPaused] = useState(true)
  const [speed, setSpeed] = useState(INITIAL_SPEED)

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  const directionRef = useRef(direction)
  const gameLoopRef = useRef<number | null>(null)
  const snakeRef = useRef(snake)
  const foodRef = useRef(food)

  // Update refs when state changes
  useEffect(() => {
    directionRef.current = direction
  }, [direction])

  useEffect(() => {
    snakeRef.current = snake
  }, [snake])

  useEffect(() => {
    foodRef.current = food
  }, [food])

  // Generate random food position
  const generateFood = useCallback((): Position => {
    let newFood: Position
    let attempts = 0
    const maxAttempts = 100

    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
      attempts++
    } while (
      attempts < maxAttempts &&
      snakeRef.current.some((segment) => segment.x === newFood.x && segment.y === newFood.y)
    )

    return newFood
  }, [])

  // Draw game on canvas
  const drawGame = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw snake
    ctx.fillStyle = "#10b981" // Green color
    snakeRef.current.forEach((segment, index) => {
      if (index === 0) {
        // Head is slightly different color
        ctx.fillStyle = "#059669"
      } else {
        ctx.fillStyle = "#10b981"
      }
      ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1)
    })

    // Draw food
    ctx.fillStyle = "#ef4444" // Red color
    ctx.fillRect(foodRef.current.x * CELL_SIZE, foodRef.current.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1)

    // Draw grid (optional)
    ctx.strokeStyle = "#e5e7eb"
    ctx.lineWidth = 0.5

    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE, 0)
      ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE)
      ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE)
      ctx.stroke()
    }
  }, [])

  // Game loop
  const gameLoop = useCallback(() => {
    const currentDirection = directionRef.current
    const currentSnake = snakeRef.current
    const currentFood = foodRef.current

    // Move snake
    const head = { ...currentSnake[0] }

    switch (currentDirection) {
      case "UP":
        head.y -= 1
        break
      case "DOWN":
        head.y += 1
        break
      case "LEFT":
        head.x -= 1
        break
      case "RIGHT":
        head.x += 1
        break
    }

    // Check for collisions with walls
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      setGameOver(true)
      setIsPaused(true)
      if (gameLoopRef.current) {
        clearTimeout(gameLoopRef.current)
      }
      recordLoss("snake", score)
      playSound("lose")
      return
    }

    // Check for collisions with self
    if (currentSnake.some((segment) => segment.x === head.x && segment.y === head.y)) {
      setGameOver(true)
      setIsPaused(true)
      if (gameLoopRef.current) {
        clearTimeout(gameLoopRef.current)
      }
      recordLoss("snake", score)
      playSound("lose")
      return
    }

    // Create new snake array with new head
    const newSnake = [head, ...currentSnake]

    // Check if snake ate food
    if (head.x === currentFood.x && head.y === currentFood.y) {
      // Generate new food
      const newFood = generateFood()
      setFood(newFood)
      // Increase score
      setScore((prevScore) => prevScore + 1)
      // Increase speed slightly
      setSpeed((prevSpeed) => Math.max(prevSpeed - 3, 80))
      // Play sound
      playSound("win")
    } else {
      // Remove tail if no food was eaten
      newSnake.pop()
    }

    setSnake(newSnake)

    // Continue game loop
    gameLoopRef.current = setTimeout(gameLoop, speed)
  }, [generateFood, recordLoss, playSound, score, speed])

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent arrow keys from scrolling the page
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault()
      }

      // Space to pause/resume
      if (e.key === " " && !gameOver) {
        togglePause()
        return
      }

      // Don't change direction if game is paused or over
      if (isPaused || gameOver) return

      const currentDirection = directionRef.current

      switch (e.key) {
        case "ArrowUp":
          if (currentDirection !== "DOWN") setDirection("UP")
          break
        case "ArrowDown":
          if (currentDirection !== "UP") setDirection("DOWN")
          break
        case "ArrowLeft":
          if (currentDirection !== "RIGHT") setDirection("LEFT")
          break
        case "ArrowRight":
          if (currentDirection !== "LEFT") setDirection("RIGHT")
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isPaused, gameOver])

  // Start game
  const startGame = () => {
    const initialSnake = [{ x: 10, y: 10 }]
    const initialFood = generateFood()

    setSnake(initialSnake)
    setFood(initialFood)
    setDirection("RIGHT")
    setGameOver(false)
    setScore(0)
    setIsPaused(false)
    setSpeed(INITIAL_SPEED)

    if (gameLoopRef.current) {
      clearTimeout(gameLoopRef.current)
    }

    // Start the game loop
    setTimeout(() => {
      gameLoopRef.current = setTimeout(gameLoop, INITIAL_SPEED)
    }, 100)

    playSound("click")
  }

  // Toggle pause
  const togglePause = () => {
    if (gameOver) return

    setIsPaused((prev) => {
      const newPaused = !prev

      if (newPaused) {
        // Pause game
        if (gameLoopRef.current) {
          clearTimeout(gameLoopRef.current)
        }
      } else {
        // Resume game
        gameLoopRef.current = setTimeout(gameLoop, speed)
      }

      return newPaused
    })

    playSound("click")
  }

  // Draw game when snake or food changes
  useEffect(() => {
    drawGame()
  }, [snake, food, drawGame])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) {
        clearTimeout(gameLoopRef.current)
      }
    }
  }, [])

  return (
    <GameLayout
      id="snake"
      title="Snake"
      description="Control a snake to eat food and grow without hitting walls or yourself."
    >
      <div className="flex flex-col items-center">
        {gameOver && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>Your final score: {score}</AlertDescription>
          </Alert>
        )}

        <div className="mb-4 flex justify-between w-full">
          <div className="text-lg font-medium">Score: {score}</div>
          {!gameOver && (
            <Button variant="outline" size="sm" onClick={togglePause}>
              {isPaused ? "Resume" : "Pause"}
            </Button>
          )}
        </div>

        <div className="relative border border-border">
          <canvas
            ref={canvasRef}
            width={GRID_SIZE * CELL_SIZE}
            height={GRID_SIZE * CELL_SIZE}
            className="bg-background"
          />

          {(isPaused || gameOver) && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
              {gameOver ? (
                <Button onClick={startGame} className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Play Again
                </Button>
              ) : (
                <Button onClick={togglePause} className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  {snake.length === 1 ? "Start Game" : "Resume"}
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Use arrow keys to control the snake.
          <br />
          Press space to pause/resume.
        </div>
      </div>
    </GameLayout>
  )
}
