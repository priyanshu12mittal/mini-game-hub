"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState, useCallback } from "react"
import { AlertCircle, RefreshCw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Board = number[][]
type Direction = "up" | "down" | "left" | "right"

const BOARD_SIZE = 4

export default function Game2048Page() {
  const [board, setBoard] = useState<Board>(() =>
    Array(BOARD_SIZE)
      .fill(null)
      .map(() => Array(BOARD_SIZE).fill(0)),
  )
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)
  const [bestScore, setBestScore] = useState(0)

  const { recordWin, recordLoss, getGameStats } = useGameState()
  const { playSound } = useSound()

  // Load best score
  useEffect(() => {
    const stats = getGameStats("2048")
    setBestScore(stats.bestScore || 0)
  }, [getGameStats])

  // Initialize game
  useEffect(() => {
    startNewGame()
  }, [])

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault()
          move("up")
          break
        case "ArrowDown":
          e.preventDefault()
          move("down")
          break
        case "ArrowLeft":
          e.preventDefault()
          move("left")
          break
        case "ArrowRight":
          e.preventDefault()
          move("right")
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [gameOver, board])

  const addRandomTile = useCallback((currentBoard: Board): Board => {
    const emptyCells: { row: number; col: number }[] = []

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (currentBoard[row][col] === 0) {
          emptyCells.push({ row, col })
        }
      }
    }

    if (emptyCells.length === 0) return currentBoard

    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)]
    const newBoard = currentBoard.map((row) => [...row])
    newBoard[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4

    return newBoard
  }, [])

  const startNewGame = () => {
    let newBoard: Board = Array(BOARD_SIZE)
      .fill(null)
      .map(() => Array(BOARD_SIZE).fill(0))
    newBoard = addRandomTile(newBoard)
    newBoard = addRandomTile(newBoard)

    setBoard(newBoard)
    setScore(0)
    setGameOver(false)
    setWon(false)
    playSound("click")
  }

  const moveLeft = (board: Board): { board: Board; moved: boolean; scoreGained: number } => {
    let moved = false
    let scoreGained = 0
    const newBoard = board.map((row) => [...row])

    for (let row = 0; row < BOARD_SIZE; row++) {
      const filteredRow = newBoard[row].filter((cell) => cell !== 0)
      const mergedRow: number[] = []
      let i = 0

      while (i < filteredRow.length) {
        if (i < filteredRow.length - 1 && filteredRow[i] === filteredRow[i + 1]) {
          const mergedValue = filteredRow[i] * 2
          mergedRow.push(mergedValue)
          scoreGained += mergedValue
          i += 2
        } else {
          mergedRow.push(filteredRow[i])
          i++
        }
      }

      while (mergedRow.length < BOARD_SIZE) {
        mergedRow.push(0)
      }

      for (let col = 0; col < BOARD_SIZE; col++) {
        if (newBoard[row][col] !== mergedRow[col]) {
          moved = true
        }
        newBoard[row][col] = mergedRow[col]
      }
    }

    return { board: newBoard, moved, scoreGained }
  }

  const rotateBoard = (board: Board): Board => {
    const newBoard: Board = Array(BOARD_SIZE)
      .fill(null)
      .map(() => Array(BOARD_SIZE).fill(0))
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        newBoard[col][BOARD_SIZE - 1 - row] = board[row][col]
      }
    }
    return newBoard
  }

  const move = (direction: Direction) => {
    let currentBoard = board.map((row) => [...row])
    let rotations = 0

    // Rotate board to make all moves equivalent to left move
    switch (direction) {
      case "up":
        rotations = 3
        break
      case "right":
        rotations = 2
        break
      case "down":
        rotations = 1
        break
      case "left":
        rotations = 0
        break
    }

    // Rotate board
    for (let i = 0; i < rotations; i++) {
      currentBoard = rotateBoard(currentBoard)
    }

    // Move left
    const { board: movedBoard, moved, scoreGained } = moveLeft(currentBoard)

    // Rotate back
    let finalBoard = movedBoard
    for (let i = 0; i < (4 - rotations) % 4; i++) {
      finalBoard = rotateBoard(finalBoard)
    }

    if (moved) {
      const newScore = score + scoreGained
      setScore(newScore)

      // Add random tile
      const boardWithNewTile = addRandomTile(finalBoard)
      setBoard(boardWithNewTile)

      // Check for 2048
      if (!won && finalBoard.some((row) => row.some((cell) => cell === 2048))) {
        setWon(true)
        recordWin("2048", newScore)
        playSound("win")
      } else {
        playSound("move")
      }

      // Check for game over
      if (isGameOver(boardWithNewTile)) {
        setGameOver(true)
        recordLoss("2048", newScore)
        playSound("lose")
      }

      // Update best score
      if (newScore > bestScore) {
        setBestScore(newScore)
      }
    }
  }

  const isGameOver = (board: Board): boolean => {
    // Check for empty cells
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col] === 0) return false
      }
    }

    // Check for possible merges
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const current = board[row][col]
        if (
          (row < BOARD_SIZE - 1 && board[row + 1][col] === current) ||
          (col < BOARD_SIZE - 1 && board[row][col + 1] === current)
        ) {
          return false
        }
      }
    }

    return true
  }

  const getTileColor = (value: number): string => {
    const colors: Record<number, string> = {
      2: "bg-gray-100 text-gray-800",
      4: "bg-gray-200 text-gray-800",
      8: "bg-orange-200 text-white",
      16: "bg-orange-300 text-white",
      32: "bg-orange-400 text-white",
      64: "bg-orange-500 text-white",
      128: "bg-yellow-400 text-white",
      256: "bg-yellow-500 text-white",
      512: "bg-yellow-600 text-white",
      1024: "bg-red-400 text-white",
      2048: "bg-red-500 text-white",
    }
    return colors[value] || "bg-red-600 text-white"
  }

  return (
    <GameLayout id="2048" title="2048" description="Swipe to combine tiles and reach 2048!">
      <div className="flex flex-col items-center">
        {won && !gameOver && (
          <Alert className="mb-4 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>You Won!</AlertTitle>
            <AlertDescription>You reached 2048! Keep playing to get a higher score.</AlertDescription>
          </Alert>
        )}

        {gameOver && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>No more moves available. Final score: {score}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between w-full max-w-md mb-4">
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Score</div>
            <div className="text-xl font-bold">{score}</div>
          </div>
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Best</div>
            <div className="text-xl font-bold">{bestScore}</div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 p-4 bg-muted rounded-lg mb-4">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`w-16 h-16 flex items-center justify-center text-lg font-bold rounded ${
                  cell === 0 ? "bg-background" : getTileColor(cell)
                } transition-all duration-150`}
              >
                {cell !== 0 && cell}
              </div>
            )),
          )}
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="grid grid-cols-3 gap-2">
            <div></div>
            <Button variant="outline" size="sm" onClick={() => move("up")}>
              <ArrowUp className="h-4 w-4" />
            </Button>
            <div></div>
            <Button variant="outline" size="sm" onClick={() => move("left")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => move("down")}>
              <ArrowDown className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => move("right")}>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <Button onClick={startNewGame} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            New Game
          </Button>
        </div>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Use arrow keys or buttons to move tiles.
          <br />
          Combine tiles with the same number to reach 2048!
        </div>
      </div>
    </GameLayout>
  )
}
