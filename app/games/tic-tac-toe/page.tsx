"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useState } from "react"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Player = "X" | "O"
type BoardState = (Player | null)[]

export default function TicTacToePage() {
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X")
  const [winner, setWinner] = useState<Player | "DRAW" | null>(null)
  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  const checkWinner = (boardState: BoardState): Player | "DRAW" | null => {
    // Check rows, columns, and diagonals
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8], // rows
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8], // columns
      [0, 4, 8],
      [2, 4, 6], // diagonals
    ]

    for (const [a, b, c] of lines) {
      if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
        return boardState[a] as Player
      }
    }

    // Check for draw
    if (boardState.every((square) => square !== null)) {
      return "DRAW"
    }

    return null
  }

  const makeComputerMove = (boardState: BoardState): number => {
    // Find all empty squares
    const emptySquares = boardState
      .map((square, index) => (square === null ? index : -1))
      .filter((index) => index !== -1)

    // Check if computer can win
    for (const index of emptySquares) {
      const newBoard = [...boardState]
      newBoard[index] = "O"
      if (checkWinner(newBoard) === "O") {
        return index
      }
    }

    // Check if player can win and block
    for (const index of emptySquares) {
      const newBoard = [...boardState]
      newBoard[index] = "X"
      if (checkWinner(newBoard) === "X") {
        return index
      }
    }

    // Take center if available
    if (boardState[4] === null) {
      return 4
    }

    // Take a random empty square
    const randomIndex = Math.floor(Math.random() * emptySquares.length)
    return emptySquares[randomIndex]
  }

  const handleSquareClick = (index: number) => {
    if (board[index] || winner) return

    // Player's move
    const newBoard = [...board]
    newBoard[index] = currentPlayer
    setBoard(newBoard)
    playSound("click")

    // Check if player won
    const gameWinner = checkWinner(newBoard)
    if (gameWinner) {
      setWinner(gameWinner)
      if (gameWinner === "X") {
        recordWin("tic-tac-toe")
        playSound("win")
      } else if (gameWinner === "DRAW") {
        // Draw doesn't count as win or loss
        playSound("click")
      }
      return
    }

    // Computer's move
    setTimeout(() => {
      const computerMoveIndex = makeComputerMove(newBoard)
      const finalBoard = [...newBoard]
      finalBoard[computerMoveIndex] = "O"
      setBoard(finalBoard)
      playSound("move")

      // Check if computer won
      const finalWinner = checkWinner(finalBoard)
      if (finalWinner) {
        setWinner(finalWinner)
        if (finalWinner === "O") {
          recordLoss("tic-tac-toe")
          playSound("lose")
        } else if (finalWinner === "DRAW") {
          // Draw doesn't count as win or loss
          playSound("click")
        }
      }
    }, 500)
  }

  const resetGame = () => {
    setBoard(Array(9).fill(null))
    setCurrentPlayer("X")
    setWinner(null)
    playSound("click")
  }

  return (
    <GameLayout
      id="tic-tac-toe"
      title="Tic-Tac-Toe"
      description="Classic game of X's and O's. Get three in a row to win!"
    >
      <div className="flex flex-col items-center">
        {winner && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{winner === "X" ? "You won!" : winner === "O" ? "Computer won!" : "It's a draw!"}</AlertTitle>
            <AlertDescription>
              {winner === "X"
                ? "Congratulations! You beat the computer."
                : winner === "O"
                  ? "Better luck next time!"
                  : "No winner this time."}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-3 gap-2 mb-6">
          {board.map((square, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-20 w-20 text-3xl font-bold"
              onClick={() => handleSquareClick(index)}
              disabled={!!square || !!winner}
            >
              {square}
            </Button>
          ))}
        </div>

        <Button onClick={resetGame} className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          New Game
        </Button>
      </div>
    </GameLayout>
  )
}
