"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState } from "react"
import { AlertCircle, RefreshCw, Lightbulb, Eraser } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type SudokuBoard = (number | null)[][]
type Difficulty = "easy" | "medium" | "hard"

export default function SudokuPage() {
  const [board, setBoard] = useState<SudokuBoard>(() =>
    Array(9)
      .fill(null)
      .map(() => Array(9).fill(null)),
  )
  const [solution, setSolution] = useState<SudokuBoard>(() =>
    Array(9)
      .fill(null)
      .map(() => Array(9).fill(null)),
  )
  const [initialBoard, setInitialBoard] = useState<SudokuBoard>(() =>
    Array(9)
      .fill(null)
      .map(() => Array(9).fill(null)),
  )
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const [difficulty, setDifficulty] = useState<Difficulty>("medium")
  const [gameWon, setGameWon] = useState(false)
  const [errors, setErrors] = useState<Set<string>>(new Set())

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  useEffect(() => {
    generateNewPuzzle()
  }, [difficulty])

  const generateNewPuzzle = () => {
    const newSolution = generateSudoku()
    const newBoard = createPuzzle(newSolution, difficulty)

    setSolution(newSolution)
    setBoard(newBoard)
    setInitialBoard(newBoard.map((row) => [...row]))
    setSelectedCell(null)
    setGameWon(false)
    setErrors(new Set())
    playSound("click")
  }

  const generateSudoku = (): SudokuBoard => {
    const board: SudokuBoard = Array(9)
      .fill(null)
      .map(() => Array(9).fill(null))

    const isValid = (board: SudokuBoard, row: number, col: number, num: number): boolean => {
      // Check row
      for (let x = 0; x < 9; x++) {
        if (board[row][x] === num) return false
      }

      // Check column
      for (let x = 0; x < 9; x++) {
        if (board[x][col] === num) return false
      }

      // Check 3x3 box
      const startRow = row - (row % 3)
      const startCol = col - (col % 3)
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          if (board[i + startRow][j + startCol] === num) return false
        }
      }

      return true
    }

    const solve = (board: SudokuBoard): boolean => {
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (board[row][col] === null) {
            const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5)
            for (const num of numbers) {
              if (isValid(board, row, col, num)) {
                board[row][col] = num
                if (solve(board)) return true
                board[row][col] = null
              }
            }
            return false
          }
        }
      }
      return true
    }

    solve(board)
    return board
  }

  const createPuzzle = (solution: SudokuBoard, difficulty: Difficulty): SudokuBoard => {
    const puzzle = solution.map((row) => [...row])
    const cellsToRemove = {
      easy: 40,
      medium: 50,
      hard: 60,
    }[difficulty]

    const cells = []
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        cells.push({ row, col })
      }
    }

    // Shuffle cells
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[cells[i], cells[j]] = [cells[j], cells[i]]
    }

    // Remove cells
    for (let i = 0; i < cellsToRemove && i < cells.length; i++) {
      const { row, col } = cells[i]
      puzzle[row][col] = null
    }

    return puzzle
  }

  const handleCellClick = (row: number, col: number) => {
    if (initialBoard[row][col] !== null) return // Can't edit initial cells
    setSelectedCell({ row, col })
    playSound("click")
  }

  const handleNumberInput = (num: number) => {
    if (!selectedCell || gameWon) return

    const { row, col } = selectedCell
    if (initialBoard[row][col] !== null) return

    const newBoard = board.map((r) => [...r])
    newBoard[row][col] = num
    setBoard(newBoard)

    // Check for errors
    const newErrors = new Set(errors)
    const cellKey = `${row}-${col}`

    if (solution[row][col] !== num) {
      newErrors.add(cellKey)
      playSound("lose")
    } else {
      newErrors.delete(cellKey)
      playSound("move")
    }

    setErrors(newErrors)

    // Check if puzzle is complete
    if (isPuzzleComplete(newBoard) && newErrors.size === 0) {
      setGameWon(true)
      recordWin("sudoku")
      playSound("win")
    }
  }

  const handleClearCell = () => {
    if (!selectedCell || gameWon) return

    const { row, col } = selectedCell
    if (initialBoard[row][col] !== null) return

    const newBoard = board.map((r) => [...r])
    newBoard[row][col] = null
    setBoard(newBoard)

    const newErrors = new Set(errors)
    newErrors.delete(`${row}-${col}`)
    setErrors(newErrors)

    playSound("click")
  }

  const isPuzzleComplete = (board: SudokuBoard): boolean => {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board[row][col] === null) return false
      }
    }
    return true
  }

  const getHint = () => {
    if (!selectedCell || gameWon) return

    const { row, col } = selectedCell
    if (initialBoard[row][col] !== null) return

    const correctNumber = solution[row][col]
    if (correctNumber) {
      handleNumberInput(correctNumber)
    }
  }

  const getCellClassName = (row: number, col: number): string => {
    let className =
      "w-8 h-8 flex items-center justify-center text-sm font-medium border cursor-pointer transition-colors "

    // Initial cells (non-editable)
    if (initialBoard[row][col] !== null) {
      className += "bg-muted text-foreground font-bold "
    } else {
      className += "bg-background hover:bg-muted/50 "
    }

    // Selected cell
    if (selectedCell && selectedCell.row === row && selectedCell.col === col) {
      className += "ring-2 ring-primary "
    }

    // Error cells
    if (errors.has(`${row}-${col}`)) {
      className += "bg-red-100 text-red-600 dark:bg-red-900/20 "
    }

    // Borders for 3x3 boxes
    if (row % 3 === 0) className += "border-t-2 "
    if (col % 3 === 0) className += "border-l-2 "
    if (row === 8) className += "border-b-2 "
    if (col === 8) className += "border-r-2 "

    return className
  }

  return (
    <GameLayout id="sudoku" title="Sudoku" description="Auto-generated puzzles with multiple difficulty levels.">
      <div className="flex flex-col items-center">
        {gameWon && (
          <Alert className="mb-4 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Congratulations!</AlertTitle>
            <AlertDescription>You solved the Sudoku puzzle!</AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2 mb-4">
          {(["easy", "medium", "hard"] as Difficulty[]).map((diff) => (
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

        <div className="grid grid-cols-9 gap-0 border-2 border-border mb-4">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={getCellClassName(rowIndex, colIndex)}
                onClick={() => handleCellClick(rowIndex, colIndex)}
              >
                {cell}
              </div>
            )),
          )}
        </div>

        <div className="grid grid-cols-5 gap-2 mb-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <Button
              key={num}
              variant="outline"
              size="sm"
              onClick={() => handleNumberInput(num)}
              disabled={!selectedCell || gameWon}
            >
              {num}
            </Button>
          ))}
        </div>

        <div className="flex gap-2 mb-4">
          <Button variant="outline" size="sm" onClick={handleClearCell} disabled={!selectedCell || gameWon}>
            <Eraser className="h-4 w-4 mr-1" />
            Clear
          </Button>
          <Button variant="outline" size="sm" onClick={getHint} disabled={!selectedCell || gameWon}>
            <Lightbulb className="h-4 w-4 mr-1" />
            Hint
          </Button>
        </div>

        <Button onClick={generateNewPuzzle} className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          New Puzzle
        </Button>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Click a cell and use the number buttons to fill it.
          <br />
          Each row, column, and 3×3 box must contain digits 1-9.
        </div>
      </div>
    </GameLayout>
  )
}
