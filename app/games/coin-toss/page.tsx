"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useState } from "react"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type CoinSide = "heads" | "tails"
type GameMode = "prediction" | "streak"

export default function CoinTossPage() {
  const [isFlipping, setIsFlipping] = useState(false)
  const [result, setResult] = useState<CoinSide | null>(null)
  const [prediction, setPrediction] = useState<CoinSide | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [gameMode, setGameMode] = useState<GameMode>("prediction")
  const [totalFlips, setTotalFlips] = useState(0)
  const [correctPredictions, setCorrectPredictions] = useState(0)

  const { recordWin, getGameStats } = useGameState()
  const { playSound } = useSound()

  const flipCoin = () => {
    if (isFlipping || (gameMode === "prediction" && !prediction)) return

    setIsFlipping(true)
    playSound("move")

    // Simulate coin flip animation
    setTimeout(() => {
      const coinResult: CoinSide = Math.random() < 0.5 ? "heads" : "tails"
      setResult(coinResult)
      setIsFlipping(false)
      setTotalFlips((prev) => prev + 1)

      if (gameMode === "prediction") {
        if (prediction === coinResult) {
          setScore((prev) => prev + 1)
          setCorrectPredictions((prev) => prev + 1)
          setStreak((prev) => prev + 1)
          playSound("win")
        } else {
          setStreak(0)
          playSound("lose")
        }
      } else {
        // Streak mode - just track the streak
        setStreak((prev) => prev + 1)
        playSound("win")
      }

      // Update best streak
      setBestStreak((prev) => Math.max(prev, streak + (gameMode === "prediction" && prediction === coinResult ? 1 : 1)))

      // Reset prediction for next flip
      setPrediction(null)
    }, 1500)
  }

  const makePrediction = (side: CoinSide) => {
    if (isFlipping) return
    setPrediction(side)
    playSound("click")
  }

  const resetGame = () => {
    setResult(null)
    setPrediction(null)
    setScore(0)
    setStreak(0)
    setTotalFlips(0)
    setCorrectPredictions(0)
    setIsFlipping(false)
    playSound("click")
  }

  const getAccuracy = () => {
    if (totalFlips === 0) return 0
    return Math.round((correctPredictions / totalFlips) * 100)
  }

  return (
    <GameLayout id="coin-toss" title="Coin Toss" description="Heads or tails with smooth animations.">
      <div className="flex flex-col items-center">
        <div className="flex gap-2 mb-6">
          <Button
            variant={gameMode === "prediction" ? "default" : "outline"}
            size="sm"
            onClick={() => setGameMode("prediction")}
          >
            Prediction Mode
          </Button>
          <Button
            variant={gameMode === "streak" ? "default" : "outline"}
            size="sm"
            onClick={() => setGameMode("streak")}
          >
            Streak Mode
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6 w-full max-w-md">
          <div className="bg-muted p-3 rounded text-center">
            <div className="text-sm text-muted-foreground">
              {gameMode === "prediction" ? "Correct" : "Current Streak"}
            </div>
            <div className="text-2xl font-bold">{gameMode === "prediction" ? score : streak}</div>
          </div>
          <div className="bg-muted p-3 rounded text-center">
            <div className="text-sm text-muted-foreground">
              {gameMode === "prediction" ? "Accuracy" : "Best Streak"}
            </div>
            <div className="text-2xl font-bold">{gameMode === "prediction" ? `${getAccuracy()}%` : bestStreak}</div>
          </div>
        </div>

        {/* Coin */}
        <div className="relative mb-8">
          <div
            className={`w-32 h-32 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center text-4xl font-bold shadow-lg transition-transform duration-1500 ${
              isFlipping ? "animate-spin" : ""
            }`}
            style={{
              transform: isFlipping ? "rotateY(1800deg)" : "rotateY(0deg)",
            }}
          >
            {isFlipping ? "🪙" : result === "heads" ? "👑" : result === "tails" ? "🦅" : "🪙"}
          </div>
        </div>

        {result && !isFlipping && (
          <Alert className={`mb-4 ${prediction === result ? "border-green-500" : "border-red-500"}`}>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{result === "heads" ? "Heads!" : "Tails!"}</AlertTitle>
            {gameMode === "prediction" && (
              <AlertDescription>{prediction === result ? "Correct prediction!" : "Wrong prediction!"}</AlertDescription>
            )}
          </Alert>
        )}

        {gameMode === "prediction" && (
          <div className="mb-6">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold">Make your prediction:</h3>
            </div>
            <div className="flex gap-4">
              <Button
                variant={prediction === "heads" ? "default" : "outline"}
                size="lg"
                onClick={() => makePrediction("heads")}
                disabled={isFlipping}
                className="flex flex-col items-center gap-2 h-20 w-24"
              >
                <span className="text-2xl">👑</span>
                <span>Heads</span>
              </Button>
              <Button
                variant={prediction === "tails" ? "default" : "outline"}
                size="lg"
                onClick={() => makePrediction("tails")}
                disabled={isFlipping}
                className="flex flex-col items-center gap-2 h-20 w-24"
              >
                <span className="text-2xl">🦅</span>
                <span>Tails</span>
              </Button>
            </div>
          </div>
        )}

        <div className="flex gap-2 mb-4">
          <Button
            onClick={flipCoin}
            disabled={isFlipping || (gameMode === "prediction" && !prediction)}
            className="flex items-center gap-2"
          >
            {isFlipping ? "Flipping..." : "Flip Coin"}
          </Button>

          <Button onClick={resetGame} variant="outline" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Reset
          </Button>
        </div>

        <div className="text-sm text-muted-foreground text-center">
          {gameMode === "prediction"
            ? "Predict the outcome and test your luck!"
            : "See how many flips you can make in a row!"}
          <br />
          {totalFlips > 0 && `Total flips: ${totalFlips}`}
        </div>
      </div>
    </GameLayout>
  )
}
