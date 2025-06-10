"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useState } from "react"
import { AlertCircle, RefreshCw, TrendingUp, TrendingDown } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function HigherLowerPage() {
  const [currentNumber, setCurrentNumber] = useState<number>(50)
  const [nextNumber, setNextNumber] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [lastGuess, setLastGuess] = useState<"higher" | "lower" | null>(null)
  const [showResult, setShowResult] = useState(false)

  const { recordWin, getGameStats } = useGameState()
  const { playSound } = useSound()

  const generateRandomNumber = () => Math.floor(Math.random() * 100) + 1

  const makeGuess = (guess: "higher" | "lower") => {
    if (gameOver || showResult) return

    const newNumber = generateRandomNumber()
    setNextNumber(newNumber)
    setLastGuess(guess)
    setShowResult(true)

    const isCorrect =
      (guess === "higher" && newNumber > currentNumber) ||
      (guess === "lower" && newNumber < currentNumber) ||
      newNumber === currentNumber // Tie counts as correct

    if (isCorrect) {
      setScore((prev) => prev + 1)
      playSound("win")
    } else {
      setGameOver(true)
      recordWin("higher-lower", score)
      if (score > bestScore) {
        setBestScore(score)
      }
      playSound("lose")
    }

    // Move to next round after showing result
    setTimeout(() => {
      if (isCorrect) {
        setCurrentNumber(newNumber)
        setNextNumber(null)
        setLastGuess(null)
        setShowResult(false)
      }
    }, 2000)
  }

  const resetGame = () => {
    setCurrentNumber(generateRandomNumber())
    setNextNumber(null)
    setScore(0)
    setGameOver(false)
    setLastGuess(null)
    setShowResult(false)
    playSound("click")
  }

  const startNewGame = () => {
    setCurrentNumber(generateRandomNumber())
    setNextNumber(null)
    setScore(0)
    setGameOver(false)
    setLastGuess(null)
    setShowResult(false)

    // Load best score
    const stats = getGameStats("higher-lower")
    setBestScore(stats.bestScore || 0)

    playSound("click")
  }

  const getResultMessage = () => {
    if (!nextNumber || !lastGuess) return ""

    const wasCorrect =
      (lastGuess === "higher" && nextNumber > currentNumber) ||
      (lastGuess === "lower" && nextNumber < currentNumber) ||
      nextNumber === currentNumber

    if (nextNumber === currentNumber) {
      return "Same number! Lucky you! 🍀"
    } else if (wasCorrect) {
      return "Correct! Well done! 🎉"
    } else {
      return "Wrong! Game over! 💔"
    }
  }

  const getScoreMessage = () => {
    if (score >= 20) return "Incredible! You're a prediction master! 🏆"
    if (score >= 15) return "Amazing! You have great intuition! ⭐"
    if (score >= 10) return "Excellent! You're on fire! 🔥"
    if (score >= 5) return "Good job! Keep it up! 👍"
    return "Nice try! Practice makes perfect! 💪"
  }

  return (
    <GameLayout id="higher-lower" title="Higher or Lower" description="Guess if the next number is higher or lower.">
      <div className="flex flex-col items-center">
        {gameOver && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>
              {getScoreMessage()} Final score: {score}
              {score > 0 && score === bestScore && " - New best score!"}
            </AlertDescription>
          </Alert>
        )}

        {showResult && nextNumber && (
          <Alert
            className={`mb-4 ${(lastGuess === "higher" && nextNumber > currentNumber) || (lastGuess === "lower" && nextNumber < currentNumber) || nextNumber === currentNumber ? "border-green-500" : "border-red-500"}`}
          >
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{getResultMessage()}</AlertTitle>
            <AlertDescription>
              The number was {nextNumber}. You guessed {lastGuess}.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between w-full max-w-md mb-6">
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Score</div>
            <div className="text-2xl font-bold">{score}</div>
          </div>
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Best</div>
            <div className="text-2xl font-bold">{bestScore}</div>
          </div>
        </div>

        <div className="text-center mb-6">
          <div className="text-sm text-muted-foreground mb-2">Current Number</div>
          <div className="w-32 h-32 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-4xl font-bold shadow-lg">
            {currentNumber}
          </div>
        </div>

        {showResult && nextNumber && (
          <div className="text-center mb-6">
            <div className="text-sm text-muted-foreground mb-2">Next Number</div>
            <div className="w-32 h-32 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center text-4xl font-bold shadow-lg">
              {nextNumber}
            </div>
          </div>
        )}

        {!gameOver && !showResult && (
          <div className="mb-6">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold">Will the next number be:</h3>
            </div>
            <div className="flex gap-4">
              <Button
                size="lg"
                onClick={() => makeGuess("higher")}
                className="flex flex-col items-center gap-2 h-20 w-32"
              >
                <TrendingUp className="h-8 w-8" />
                <span>Higher</span>
              </Button>
              <Button
                size="lg"
                onClick={() => makeGuess("lower")}
                className="flex flex-col items-center gap-2 h-20 w-32"
              >
                <TrendingDown className="h-8 w-8" />
                <span>Lower</span>
              </Button>
            </div>
          </div>
        )}

        <Button onClick={gameOver ? resetGame : startNewGame} className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          {gameOver ? "Play Again" : score === 0 ? "Start Game" : "New Game"}
        </Button>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Guess if the next random number (1-100) will be higher or lower.
          <br />
          How many correct guesses can you make in a row?
        </div>
      </div>
    </GameLayout>
  )
}
