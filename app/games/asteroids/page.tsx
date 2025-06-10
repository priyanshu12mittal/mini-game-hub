"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useRef, useState, useCallback } from "react"
import { AlertCircle, Play, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Vector = { x: number; y: number }
type Asteroid = { x: number; y: number; vx: number; vy: number; size: number; rotation: number }
type Bullet = { x: number; y: number; vx: number; vy: number; life: number }

export default function AsteroidsPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [level, setLevel] = useState(1)
  const [gameState, setGameState] = useState<"waiting" | "playing" | "gameOver">("waiting")

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  const gameStateRef = useRef(gameState)
  const animationFrameRef = useRef<number>()

  useEffect(() => {
    gameStateRef.current = gameState
  }, [gameState])

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const gameWidth = canvas.width
    const gameHeight = canvas.height

    // Game objects
    const ship = {
      x: gameWidth / 2,
      y: gameHeight / 2,
      angle: 0,
      vx: 0,
      vy: 0,
      thrust: false,
      size: 10,
    }

    const asteroids: Asteroid[] = []
    const bullets: Bullet[] = []
    let currentScore = 0
    let currentLives = 3
    let currentLevel = 1
    let invulnerable = 0

    const keys = {
      left: false,
      right: false,
      up: false,
      space: false,
    }

    // Initialize asteroids
    const createAsteroid = (x?: number, y?: number, size = 3) => {
      const asteroid: Asteroid = {
        x: x ?? Math.random() * gameWidth,
        y: y ?? Math.random() * gameHeight,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        size,
        rotation: Math.random() * Math.PI * 2,
      }

      // Ensure asteroid doesn't spawn too close to ship
      if (x === undefined && y === undefined) {
        const dx = asteroid.x - ship.x
        const dy = asteroid.y - ship.y
        const distance = Math.sqrt(dx * dx + dy * dy)
        if (distance < 100) {
          asteroid.x = ship.x + (dx / distance) * 150
          asteroid.y = ship.y + (dy / distance) * 150
        }
      }

      return asteroid
    }

    // Create initial asteroids
    for (let i = 0; i < 4 + currentLevel; i++) {
      asteroids.push(createAsteroid())
    }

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
        case "ArrowUp":
        case "w":
        case "W":
          keys.up = true
          break
        case " ":
          e.preventDefault()
          if (gameStateRef.current === "waiting") {
            setGameState("playing")
          } else {
            keys.space = true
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
        case "ArrowUp":
        case "w":
        case "W":
          keys.up = false
          break
        case " ":
          keys.space = false
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("keyup", handleKeyUp)

    let lastShot = 0

    const animate = () => {
      if (gameStateRef.current !== "playing") {
        animationFrameRef.current = requestAnimationFrame(animate)
        return
      }

      ctx.clearRect(0, 0, gameWidth, gameHeight)

      // Update ship
      if (keys.left) ship.angle -= 0.2
      if (keys.right) ship.angle += 0.2
      if (keys.up) {
        ship.vx += Math.cos(ship.angle) * 0.5
        ship.vy += Math.sin(ship.angle) * 0.5
        ship.thrust = true
      } else {
        ship.thrust = false
      }

      // Apply friction
      ship.vx *= 0.99
      ship.vy *= 0.99

      // Update ship position
      ship.x += ship.vx
      ship.y += ship.vy

      // Wrap around screen
      if (ship.x < 0) ship.x = gameWidth
      if (ship.x > gameWidth) ship.x = 0
      if (ship.y < 0) ship.y = gameHeight
      if (ship.y > gameHeight) ship.y = 0

      // Shooting
      if (keys.space && Date.now() - lastShot > 200) {
        bullets.push({
          x: ship.x,
          y: ship.y,
          vx: Math.cos(ship.angle) * 10,
          vy: Math.sin(ship.angle) * 10,
          life: 60,
        })
        lastShot = Date.now()
        playSound("move")
      }

      // Update bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i]
        bullet.x += bullet.vx
        bullet.y += bullet.vy
        bullet.life--

        // Wrap bullets
        if (bullet.x < 0) bullet.x = gameWidth
        if (bullet.x > gameWidth) bullet.x = 0
        if (bullet.y < 0) bullet.y = gameHeight
        if (bullet.y > gameHeight) bullet.y = 0

        if (bullet.life <= 0) {
          bullets.splice(i, 1)
        }
      }

      // Update asteroids
      asteroids.forEach((asteroid) => {
        asteroid.x += asteroid.vx
        asteroid.y += asteroid.vy
        asteroid.rotation += 0.02

        // Wrap asteroids
        if (asteroid.x < 0) asteroid.x = gameWidth
        if (asteroid.x > gameWidth) asteroid.x = 0
        if (asteroid.y < 0) asteroid.y = gameHeight
        if (asteroid.y > gameHeight) asteroid.y = 0
      })

      // Bullet-asteroid collision
      for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i]
        for (let j = asteroids.length - 1; j >= 0; j--) {
          const asteroid = asteroids[j]
          const dx = bullet.x - asteroid.x
          const dy = bullet.y - asteroid.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < asteroid.size * 8) {
            bullets.splice(i, 1)
            asteroids.splice(j, 1)
            currentScore += asteroid.size * 20
            setScore(currentScore)
            playSound("win")

            // Split asteroid
            if (asteroid.size > 1) {
              for (let k = 0; k < 2; k++) {
                asteroids.push(createAsteroid(asteroid.x, asteroid.y, asteroid.size - 1))
              }
            }
            break
          }
        }
      }

      // Ship-asteroid collision
      if (invulnerable <= 0) {
        for (const asteroid of asteroids) {
          const dx = ship.x - asteroid.x
          const dy = ship.y - asteroid.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < asteroid.size * 8 + ship.size) {
            currentLives--
            setLives(currentLives)
            invulnerable = 120
            playSound("lose")

            if (currentLives <= 0) {
              setGameState("gameOver")
              recordLoss("asteroids", currentScore)
              return
            }
            break
          }
        }
      } else {
        invulnerable--
      }

      // Check if all asteroids destroyed
      if (asteroids.length === 0) {
        currentLevel++
        setLevel(currentLevel)
        // Add more asteroids for next level
        for (let i = 0; i < 4 + currentLevel; i++) {
          asteroids.push(createAsteroid())
        }
        playSound("win")
      }

      // Draw ship
      ctx.save()
      ctx.translate(ship.x, ship.y)
      ctx.rotate(ship.angle)
      ctx.strokeStyle = invulnerable > 0 && invulnerable % 10 < 5 ? "transparent" : "#fff"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(ship.size, 0)
      ctx.lineTo(-ship.size, -ship.size / 2)
      ctx.lineTo(-ship.size / 2, 0)
      ctx.lineTo(-ship.size, ship.size / 2)
      ctx.closePath()
      ctx.stroke()

      // Draw thrust
      if (ship.thrust) {
        ctx.strokeStyle = "#ff6b6b"
        ctx.beginPath()
        ctx.moveTo(-ship.size / 2, 0)
        ctx.lineTo(-ship.size * 1.5, 0)
        ctx.stroke()
      }
      ctx.restore()

      // Draw bullets
      ctx.fillStyle = "#fff"
      bullets.forEach((bullet) => {
        ctx.beginPath()
        ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2)
        ctx.fill()
      })

      // Draw asteroids
      ctx.strokeStyle = "#fff"
      ctx.lineWidth = 2
      asteroids.forEach((asteroid) => {
        ctx.save()
        ctx.translate(asteroid.x, asteroid.y)
        ctx.rotate(asteroid.rotation)
        ctx.beginPath()
        const size = asteroid.size * 8
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2
          const radius = size + Math.sin(i) * 3
          const x = Math.cos(angle) * radius
          const y = Math.sin(angle) * radius
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.stroke()
        ctx.restore()
      })

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("keyup", handleKeyUp)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [playSound, recordLoss])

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
    <GameLayout id="asteroids" title="Asteroids" description="Use arrow keys and spacebar to shoot asteroids.">
      <div className="flex flex-col items-center">
        {gameState === "gameOver" && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>Final score: {score}</AlertDescription>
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
          <canvas ref={canvasRef} width={640} height={480} className="bg-black" />

          {gameState === "waiting" && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
              <div className="text-center mb-4">
                <h3 className="text-lg font-semibold mb-2">Asteroids</h3>
                <p className="text-sm text-muted-foreground">Arrow keys to move, Space to shoot</p>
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
          Arrow keys to rotate and thrust, Space to shoot.
          <br />
          Destroy all asteroids to advance to the next level!
        </div>
      </div>
    </GameLayout>
  )
}
