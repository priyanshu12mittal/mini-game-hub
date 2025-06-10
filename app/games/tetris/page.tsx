"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useRef, useState, useCallback } from "react"
import { AlertCircle, Play, RefreshCw, Pause } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Piece = {
  shape: number[][]
  x: number
  y: number
  color: string
}

const TETRIS_PIECES = [
  { shape: [[1, 1, 1, 1]], color: "#00f0f0" }, // I
  {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: "#f0f000",
  }, // O
  {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    color: "#a000f0",
  }, // T
  {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    color: "#00f000",
  }, // S
  {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    color: "#f00000",
  }, // Z
  {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    color: "#f0a000",
  }, // J
  {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    color: "#0000f0",
  }, // L
]

const BOARD_WIDTH = 10
const BOARD_HEIGHT = 20
const CELL_SIZE = 25

export default function TetrisPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [board, setBoard] = useState<string[][]>(() =>
    Array(BOARD_HEIGHT)
      .fill(null)
      .map(() => Array(BOARD_WIDTH).fill("")),
  )
  const [currentPiece, setCurrentPiece] = useState<Piece | null>(null)
  const [nextPiece, setNextPiece] = useState<Piece | null>(null)
  const [score, setScore] = useState(0)
  const [lines, setLines] = useState(0)
  const [level, setLevel] = useState(1)
  const [gameState, setGameState] = useState<"waiting" | "playing" | "paused" | "gameOver">("waiting")

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  const gameStateRef = useRef(gameState)
  const dropTimeRef = useRef(0)
  const lastTimeRef = useRef(0)

  useEffect(() => {
    gameStateRef.current = gameState
  }, [gameState])

  const createPiece = useCallback((): Piece => {
    const pieceTemplate = TETRIS_PIECES[Math.floor(Math.random() * TETRIS_PIECES.length)]
    return {
      shape: pieceTemplate.shape.map((row) => [...row]),
      x: Math.floor(BOARD_WIDTH / 2) - Math.floor(pieceTemplate.shape[0].length / 2),
      y: 0,
      color: pieceTemplate.color,
    }
  }, [])

  const rotatePiece = (piece: Piece): Piece => {
    const rotated = piece.shape[0].map((_, index) => piece.shape.map((row) => row[index]).reverse())
    return { ...piece, shape: rotated }
  }

  const isValidPosition = (piece: Piece, board: string[][], dx = 0, dy = 0): boolean => {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const newX = piece.x + x + dx
          const newY = piece.y + y + dy

          if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT || (newY >= 0 && board[newY][newX])) {
            return false
          }
        }
      }
    }
    return true
  }

  const placePiece = (piece: Piece, board: string[][]): string[][] => {
    const newBoard = board.map((row) => [...row])
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const boardY = piece.y + y
          const boardX = piece.x + x
          if (boardY >= 0) {
            newBoard[boardY][boardX] = piece.color
          }
        }
      }
    }
    return newBoard
  }

  const clearLines = (board: string[][]): { newBoard: string[][]; linesCleared: number } => {
    const newBoard = board.filter((row) => row.some((cell) => !cell))
    const linesCleared = BOARD_HEIGHT - newBoard.length

    while (newBoard.length < BOARD_HEIGHT) {
      newBoard.unshift(Array(BOARD_WIDTH).fill(""))
    }

    return { newBoard, linesCleared }
  }

  const dropPiece = useCallback(() => {
    if (!currentPiece || gameStateRef.current !== "playing") return

    if (isValidPosition(currentPiece, board, 0, 1)) {
      setCurrentPiece((prev) => (prev ? { ...prev, y: prev.y + 1 } : null))
    } else {
      // Place piece
      const newBoard = placePiece(currentPiece, board)
      const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard)

      setBoard(clearedBoard)
      setLines((prev) => prev + linesCleared)
      setLevel(Math.floor(lines / 10) + 1)

      if (linesCleared > 0) {
        const points = [0, 40, 100, 300, 1200][linesCleared] * level
        setScore((prev) => prev + points)
        playSound("win")
      } else {
        playSound("move")
      }

      // Check game over
      if (!isValidPosition(nextPiece!, clearedBoard)) {
        setGameState("gameOver")
        recordLoss("tetris", score)
        playSound("lose")
        return
      }

      setCurrentPiece(nextPiece)
      setNextPiece(createPiece())
    }
  }, [currentPiece, board, nextPiece, level, lines, score, playSound, recordLoss, createPiece])

  const movePiece = (dx: number, dy: number) => {
    if (!currentPiece || gameStateRef.current !== "playing") return

    if (isValidPosition(currentPiece, board, dx, dy)) {
      setCurrentPiece((prev) => (prev ? { ...prev, x: prev.x + dx, y: prev.y + dy } : null))
      if (dy > 0) playSound("move")
    }
  }

  const rotatePieceHandler = () => {
    if (!currentPiece || gameStateRef.current !== "playing") return

    const rotated = rotatePiece(currentPiece)
    if (isValidPosition(rotated, board)) {
      setCurrentPiece(rotated)
      playSound("move")
    }
  }

  const hardDrop = () => {
    if (!currentPiece || gameStateRef.current !== "playing") return

    let newY = currentPiece.y
    while (isValidPosition(currentPiece, board, 0, newY - currentPiece.y + 1)) {
      newY++
    }
    setCurrentPiece((prev) => (prev ? { ...prev, y: newY } : null))
    playSound("move")
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStateRef.current !== "playing") return

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault()
          movePiece(-1, 0)
          break
        case "ArrowRight":
          e.preventDefault()
          movePiece(1, 0)
          break
        case "ArrowDown":
          e.preventDefault()
          movePiece(0, 1)
          break
        case "ArrowUp":
          e.preventDefault()
          rotatePieceHandler()
          break
        case " ":
          e.preventDefault()
          hardDrop()
          break
        case "p":
        case "P":
          e.preventDefault()
          setGameState((prev) => (prev === "playing" ? "paused" : "playing"))
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    const gameLoop = (time: number) => {
      if (gameStateRef.current === "playing") {
        const deltaTime = time - lastTimeRef.current
        dropTimeRef.current += deltaTime

        const dropInterval = Math.max(50, 1000 - (level - 1) * 50)

        if (dropTimeRef.current > dropInterval) {
          dropPiece()
          dropTimeRef.current = 0
        }
      }

      lastTimeRef.current = time
      requestAnimationFrame(gameLoop)
    }

    requestAnimationFrame(gameLoop)
  }, [dropPiece, level])

  const startGame = () => {
    const newBoard = Array(BOARD_HEIGHT)
      .fill(null)
      .map(() => Array(BOARD_WIDTH).fill(""))
    setBoard(newBoard)
    setScore(0)
    setLines(0)
    setLevel(1)

    const firstPiece = createPiece()
    const secondPiece = createPiece()

    setCurrentPiece(firstPiece)
    setNextPiece(secondPiece)
    setGameState("playing")
    playSound("click")
  }

  const togglePause = () => {
    setGameState((prev) => (prev === "playing" ? "paused" : "playing"))
    playSound("click")
  }

  const resetGame = () => {
    setGameState("waiting")
    setScore(0)
    setLines(0)
    setLevel(1)
    setCurrentPiece(null)
    setNextPiece(null)
    playSound("click")
  }

  const drawGame = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw board
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (board[y][x]) {
          ctx.fillStyle = board[y][x]
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1)
        }
      }
    }

    // Draw current piece
    if (currentPiece) {
      ctx.fillStyle = currentPiece.color
      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x]) {
            const drawX = (currentPiece.x + x) * CELL_SIZE
            const drawY = (currentPiece.y + y) * CELL_SIZE
            ctx.fillRect(drawX, drawY, CELL_SIZE - 1, CELL_SIZE - 1)
          }
        }
      }
    }

    // Draw grid
    ctx.strokeStyle = "#333"
    ctx.lineWidth = 1
    for (let x = 0; x <= BOARD_WIDTH; x++) {
      ctx.beginPath()
      ctx.moveTo(x * CELL_SIZE, 0)
      ctx.lineTo(x * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE)
      ctx.stroke()
    }
    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      ctx.beginPath()
      ctx.moveTo(0, y * CELL_SIZE)
      ctx.lineTo(BOARD_WIDTH * CELL_SIZE, y * CELL_SIZE)
      ctx.stroke()
    }
  }

  useEffect(() => {
    drawGame()
  }, [board, currentPiece])

  return (
    <GameLayout id="tetris" title="Tetris" description="Block-stacking puzzle game with line clearing.">
      <div className="flex flex-col items-center">
        {gameState === "gameOver" && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>Final score: {score}</AlertDescription>
          </Alert>
        )}

        <div className="flex gap-6 mb-4">
          <div className="flex flex-col gap-2">
            <div className="bg-muted p-2 rounded text-center">
              <div className="text-sm text-muted-foreground">Score</div>
              <div className="text-lg font-bold">{score}</div>
            </div>
            <div className="bg-muted p-2 rounded text-center">
              <div className="text-sm text-muted-foreground">Lines</div>
              <div className="text-lg font-bold">{lines}</div>
            </div>
            <div className="bg-muted p-2 rounded text-center">
              <div className="text-sm text-muted-foreground">Level</div>
              <div className="text-lg font-bold">{level}</div>
            </div>
          </div>

          <div className="relative border border-border">
            <canvas
              ref={canvasRef}
              width={BOARD_WIDTH * CELL_SIZE}
              height={BOARD_HEIGHT * CELL_SIZE}
              className="bg-background"
            />

            {gameState === "waiting" && (
              <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
                <Button onClick={startGame} className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  Start Game
                </Button>
              </div>
            )}

            {gameState === "paused" && (
              <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center">
                <div className="text-lg font-semibold mb-4">Paused</div>
                <Button onClick={togglePause} className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  Resume
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="bg-muted p-2 rounded">
              <div className="text-sm text-muted-foreground mb-2">Next</div>
              <div className="w-16 h-16 bg-background border rounded flex items-center justify-center">
                {nextPiece && (
                  <div
                    className="grid gap-px"
                    style={{ gridTemplateColumns: `repeat(${nextPiece.shape[0].length}, 1fr)` }}
                  >
                    {nextPiece.shape.flat().map((cell, i) => (
                      <div
                        key={i}
                        className="w-3 h-3"
                        style={{ backgroundColor: cell ? nextPiece.color : "transparent" }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          {gameState === "playing" && (
            <Button onClick={togglePause} variant="outline" size="sm">
              <Pause className="h-4 w-4 mr-1" />
              Pause
            </Button>
          )}
          {(gameState === "gameOver" || gameState === "waiting") && (
            <Button onClick={gameState === "gameOver" ? resetGame : startGame} className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              {gameState === "gameOver" ? "Play Again" : "Start Game"}
            </Button>
          )}
        </div>

        <div className="text-sm text-muted-foreground text-center">
          Arrow keys to move, Up to rotate, Space for hard drop.
          <br />
          Press P to pause. Clear lines to score points!
        </div>
      </div>
    </GameLayout>
  )
}
