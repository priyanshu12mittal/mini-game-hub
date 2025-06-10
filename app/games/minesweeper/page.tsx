"use client"

import type React from "react"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState } from "react"
import { AlertCircle, RefreshCw, Flag, Bomb } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Cell = {
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  neighborMines: number
}

type Board = Cell[][]
type Difficulty = "beginner" | "intermediate" | "expert"

const DIFFICULTIES = {
  beginner: { rows: 9, cols: 9, mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 },
}

export default function MinesweeperPage() {
  const [board, setBoard] = useState<Board>([])
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing")
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner")
  const [minesLeft, setMinesLeft] = useState(0)
  const [firstClick, setFirstClick] = useState(true)
  const [timer, setTimer] = useState(0)
  const [timerActive, setTimerActive] = useState(false)

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (timerActive) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [timerActive])

  useEffect(() => {
    initializeGame()
  }, [difficulty])

  const initializeGame = () => {
    const { rows, cols, mines } = DIFFICULTIES[difficulty]
    const newBoard: Board = Array(rows)
      .fill(null)
      .map(() =>
        Array(cols)
          .fill(null)
          .map(() => ({
            isMine: false,
            isRevealed: false,
            isFlagged: false,
            neighborMines: 0,
          })),
      )

    setBoard(newBoard)
    setGameState("playing")
    setMinesLeft(mines)
    setFirstClick(true)
    setTimer(0)
    setTimerActive(false)
    playSound("click")
  }

  const placeMines = (board: Board, excludeRow: number, excludeCol: number) => {
    const { rows, cols, mines } = DIFFICULTIES[difficulty]
    const newBoard = board.map((row) => row.map((cell) => ({ ...cell })))

    let minesPlaced = 0
    while (minesPlaced < mines) {
      const row = Math.floor(Math.random() * rows)
      const col = Math.floor(Math.random() * cols)

      if (!newBoard[row][col].isMine && !(row === excludeRow && col === excludeCol)) {
        newBoard[row][col].isMine = true
        minesPlaced++
      }
    }

    // Calculate neighbor mines
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (!newBoard[row][col].isMine) {
          newBoard[row][col].neighborMines = countNeighborMines(newBoard, row, col)
        }
      }
    }

    return newBoard
  }

  const countNeighborMines = (board: Board, row: number, col: number): number => {
    let count = 0
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const newRow = row + i
        const newCol = col + j
        if (
          newRow >= 0 &&
          newRow < board.length &&
          newCol >= 0 &&
          newCol < board[0].length &&
          board[newRow][newCol].isMine
        ) {
          count++
        }
      }
    }
    return count
  }

  const revealCell = (row: number, col: number) => {
    if (gameState !== "playing" || board[row][col].isRevealed || board[row][col].isFlagged) {
      return
    }

    let newBoard = board.map((r) => r.map((c) => ({ ...c })))

    // First click - place mines
    if (firstClick) {
      newBoard = placeMines(newBoard, row, col)
      setFirstClick(false)
      setTimerActive(true)
    }

    // Reveal the cell
    newBoard[row][col].isRevealed = true

    // If it's a mine, game over
    if (newBoard[row][col].isMine) {
      setGameState("lost")
      setTimerActive(false)
      recordLoss("minesweeper", timer)
      playSound("lose")

      // Reveal all mines
      newBoard.forEach((r) =>
        r.forEach((c) => {
          if (c.isMine) c.isRevealed = true
        }),
      )
    } else {
      playSound("move")

      // If no neighbor mines, reveal neighbors
      if (newBoard[row][col].neighborMines === 0) {
        revealNeighbors(newBoard, row, col)
      }

      // Check for win
      if (checkWin(newBoard)) {
        setGameState("won")
        setTimerActive(false)
        recordWin("minesweeper", timer)
        playSound("win")
      }
    }

    setBoard(newBoard)
  }

  const revealNeighbors = (board: Board, row: number, col: number) => {
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const newRow = row + i
        const newCol = col + j
        if (
          newRow >= 0 &&
          newRow < board.length &&
          newCol >= 0 &&
          newCol < board[0].length &&
          !board[newRow][newCol].isRevealed &&
          !board[newRow][newCol].isFlagged &&
          !board[newRow][newCol].isMine
        ) {
          board[newRow][newCol].isRevealed = true
          if (board[newRow][newCol].neighborMines === 0) {
            revealNeighbors(board, newRow, newCol)
          }
        }
      }
    }
  }

  const toggleFlag = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault()

    if (gameState !== "playing" || board[row][col].isRevealed) {
      return
    }

    const newBoard = board.map((r) => r.map((c) => ({ ...c })))
    newBoard[row][col].isFlagged = !newBoard[row][col].isFlagged

    setBoard(newBoard)
    setMinesLeft((prev) => (newBoard[row][col].isFlagged ? prev - 1 : prev + 1))
    playSound("click")
  }

  const checkWin = (board: Board): boolean => {
    for (let row = 0; row < board.length; row++) {
      for (let col = 0; col < board[0].length; col++) {
        const cell = board[row][col]
        if (!cell.isMine && !cell.isRevealed) {
          return false
        }
      }
    }
    return true
  }

  const getCellContent = (cell: Cell) => {
    if (cell.isFlagged) {
      return <Flag className="h-3 w-3 text-red-500" />
    }

    if (!cell.isRevealed) {
      return ""
    }

    if (cell.isMine) {
      return <Bomb className="h-3 w-3 text-red-600" />
    }

    return cell.neighborMines > 0 ? cell.neighborMines : ""
  }

  const getCellClassName = (cell: Cell) => {
    let className =
      "w-6 h-6 flex items-center justify-center text-xs font-bold border border-gray-400 cursor-pointer transition-colors "

    if (cell.isRevealed) {
      if (cell.isMine) {
        className += "bg-red-500 text-white "
      } else {
        className += "bg-gray-200 dark:bg-gray-700 "

        // Number colors
        const numberColors = [
          "",
          "text-blue-600",
          "text-green-600",
          "text-red-600",
          "text-purple-600",
          "text-yellow-600",
          "text-pink-600",
          "text-black",
          "text-gray-600",
        ]
        className += numberColors[cell.neighborMines] || ""
      }
    } else {
      className += "bg-gray-300 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 "
    }

    return className
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <GameLayout id="minesweeper" title="Minesweeper" description="Classic tile-based logic game. Find all mines!">
      <div className="flex flex-col items-center">
        {gameState === "won" && (
          <Alert className="mb-4 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>You Won!</AlertTitle>
            <AlertDescription>All mines found in {formatTime(timer)}!</AlertDescription>
          </Alert>
        )}

        {gameState === "lost" && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>You hit a mine! Try again.</AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2 mb-4">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((diff) => (
            <Button
              key={diff}
              variant={difficulty === diff ? "default" : "outline"}
              size="sm"
              onClick={() => setDifficulty(diff)}
              className="capitalize"
            >
              {diff}
            </Button>
          ))}
        </div>

        <div className="flex justify-between w-full max-w-md mb-4">
          <div className="bg-muted p-2 rounded flex items-center gap-2">
            <Bomb className="h-4 w-4" />
            <span className="font-mono">{minesLeft.toString().padStart(3, "0")}</span>
          </div>
          <div className="bg-muted p-2 rounded">
            <span className="font-mono">{formatTime(timer)}</span>
          </div>
        </div>

        <div
          className="inline-block border-2 border-gray-600 mb-4"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${DIFFICULTIES[difficulty].cols}, 1fr)`,
            gap: 0,
          }}
        >
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={getCellClassName(cell)}
                onClick={() => revealCell(rowIndex, colIndex)}
                onContextMenu={(e) => toggleFlag(e, rowIndex, colIndex)}
              >
                {getCellContent(cell)}
              </div>
            )),
          )}
        </div>

        <Button onClick={initializeGame} className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          New Game
        </Button>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Left click to reveal, right click to flag.
          <br />
          Find all mines without clicking on them!
        </div>
      </div>
    </GameLayout>
  )
}
