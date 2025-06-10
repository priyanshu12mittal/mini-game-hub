"use client"

import { Button } from "@/components/ui/button"
import { useEffect, useRef, useState } from "react"
import { useSound } from "@/components/sound-provider"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function EasterEggPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [score, setScore] = useState(0)
  const { playSound } = useSound()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationFrameId: number
    let ballX = canvas.width / 2
    let ballY = canvas.height / 2
    const ballRadius = 10
    let ballSpeedX = 5
    let ballSpeedY = -5

    const paddleHeight = 10
    const paddleWidth = 75
    let paddleX = (canvas.width - paddleWidth) / 2

    const brickRowCount = 5
    const brickColumnCount = 8
    const brickWidth = 75
    const brickHeight = 20
    const brickPadding = 10
    const brickOffsetTop = 30
    const brickOffsetLeft = 30

    let rightPressed = false
    let leftPressed = false

    const bricks: { x: number; y: number; status: number }[][] = []
    for (let c = 0; c < brickColumnCount; c++) {
      bricks[c] = []
      for (let r = 0; r < brickRowCount; r++) {
        bricks[c][r] = { x: 0, y: 0, status: 1 }
      }
    }

    function keyDownHandler(e: KeyboardEvent) {
      if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = true
      } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = true
      }
    }

    function keyUpHandler(e: KeyboardEvent) {
      if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = false
      } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = false
      }
    }

    function mouseMoveHandler(e: MouseEvent) {
      const relativeX = e.clientX - canvas.getBoundingClientRect().left
      if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2
      }
    }

    function touchMoveHandler(e: TouchEvent) {
      e.preventDefault()
      const relativeX = e.touches[0].clientX - canvas.getBoundingClientRect().left
      if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2
      }
    }

    function collisionDetection() {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          const b = bricks[c][r]
          if (b.status === 1) {
            if (ballX > b.x && ballX < b.x + brickWidth && ballY > b.y && ballY < b.y + brickHeight) {
              ballSpeedY = -ballSpeedY
              b.status = 0
              setScore((prevScore) => prevScore + 1)
              playSound("click")

              // Check if all bricks are gone
              let allBroken = true
              for (let c = 0; c < brickColumnCount; c++) {
                for (let r = 0; r < brickRowCount; r++) {
                  if (bricks[c][r].status === 1) {
                    allBroken = false
                    break
                  }
                }
                if (!allBroken) break
              }

              if (allBroken) {
                playSound("win")
                alert("You Win! Congratulations!")
                document.location.reload()
              }
            }
          }
        }
      }
    }

    function drawBall() {
      ctx.beginPath()
      ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2)
      ctx.fillStyle = "#0095DD"
      ctx.fill()
      ctx.closePath()
    }

    function drawPaddle() {
      ctx.beginPath()
      ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight)
      ctx.fillStyle = "#0095DD"
      ctx.fill()
      ctx.closePath()
    }

    function drawBricks() {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          if (bricks[c][r].status === 1) {
            const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft
            const brickY = r * (brickHeight + brickPadding) + brickOffsetTop
            bricks[c][r].x = brickX
            bricks[c][r].y = brickY
            ctx.beginPath()
            ctx.rect(brickX, brickY, brickWidth, brickHeight)
            ctx.fillStyle = "#0095DD"
            ctx.fill()
            ctx.closePath()
          }
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      drawBricks()
      drawBall()
      drawPaddle()
      collisionDetection()

      if (ballX + ballSpeedX > canvas.width - ballRadius || ballX + ballSpeedX < ballRadius) {
        ballSpeedX = -ballSpeedX
      }

      if (ballY + ballSpeedY < ballRadius) {
        ballSpeedY = -ballSpeedY
      } else if (ballY + ballSpeedY > canvas.height - ballRadius) {
        if (ballX > paddleX && ballX < paddleX + paddleWidth) {
          ballSpeedY = -ballSpeedY
        } else {
          playSound("lose")
          alert("GAME OVER")
          document.location.reload()
        }
      }

      if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 7
      } else if (leftPressed && paddleX > 0) {
        paddleX -= 7
      }

      ballX += ballSpeedX
      ballY += ballSpeedY

      animationFrameId = requestAnimationFrame(draw)
    }

    document.addEventListener("keydown", keyDownHandler, false)
    document.addEventListener("keyup", keyUpHandler, false)
    document.addEventListener("mousemove", mouseMoveHandler, false)
    document.addEventListener("touchmove", touchMoveHandler, false)

    draw()

    return () => {
      cancelAnimationFrame(animationFrameId)
      document.removeEventListener("keydown", keyDownHandler)
      document.removeEventListener("keyup", keyUpHandler)
      document.removeEventListener("mousemove", mouseMoveHandler)
      document.removeEventListener("touchmove", touchMoveHandler)
    }
  }, [playSound])

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="ghost" asChild>
          <Link href="/" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Games
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">🎉 Easter Egg: Breakout!</h1>
      </div>

      <div className="text-center">
        <div className="mb-4">
          <span className="text-lg font-medium">Score: {score}</span>
        </div>

        <canvas ref={canvasRef} width={640} height={480} className="border border-border bg-background mx-auto" />

        <div className="mt-4 text-sm text-muted-foreground">
          Use arrow keys or mouse to move the paddle. Break all the bricks to win!
        </div>
      </div>
    </div>
  )
}
