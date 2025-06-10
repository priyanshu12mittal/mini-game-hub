"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useState } from "react"
import { AlertCircle, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type GameMode = "single" | "versus" | "target"

export default function DiceRollPage() {
  const [playerDice, setPlayerDice] = useState<number[]>([1, 1])
  const [computerDice, setComputerDice] = useState<number[]>([1, 1])
  const [playerScore, setPlayerScore] = useState(0)
  const [computerScore, setComputerScore] = useState(0)
  const [gameMode, setGameMode] = useState<GameMode>("versus")
  const [targetScore, setTargetScore] = useState(50)
  const [currentTarget, setCurrentTarget] = useState(7)
  const [isRolling, setIsRolling] = useState(false)
  const [gameWon, setGameWon] = useState<"player" | "computer" | null>(null)
  const [round, setRound] = useState(1)

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  const getDiceIcon = (value: number) => {
    const icons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6]
    const Icon = icons[value - 1]
    return <Icon className="w-12 h-12" />
  }

  const rollDice = (): number => Math.floor(Math.random() * 6) + 1

  const animateRoll = async (): Promise<{ player: number[]; computer: number[] }> => {
    setIsRolling(true)

    // Animate rolling for 1 second
    const animationDuration = 1000
    const animationInterval = 100
    const steps = animationDuration / animationInterval

    for (let i = 0; i < steps; i++) {
      setPlayerDice([rollDice(), rollDice()])
      setComputerDice([rollDice(), rollDice()])
      await new Promise((resolve) => setTimeout(resolve, animationInterval))
    }

    // Final roll
    const finalPlayerDice = [rollDice(), rollDice()]
    const finalComputerDice = [rollDice(), rollDice()]

    setPlayerDice(finalPlayerDice)
    setComputerDice(finalComputerDice)
    setIsRolling(false)

    return { player: finalPlayerDice, computer: finalComputerDice }
  }

  const handleRoll = async () => {
    playSound("move")
    const { player, computer } = await animateRoll()

    const playerSum = player.reduce((a, b) => a + b, 0)
    const computerSum = computer.reduce((a, b) => a + b, 0)

    if (gameMode === "versus") {
      if (playerSum > computerSum) {
        setPlayerScore((prev) => prev + 1)
        playSound("win")
      } else if (computerSum > playerSum) {
        setComputerScore((prev) => prev + 1)
        playSound("lose")
      } else {
        playSound("click")
      }

      setRound((prev) => prev + 1)

      // Check for game end (first to 5 wins)
      if (playerScore + (playerSum > computerSum ? 1 : 0) >= 5) {
        setGameWon("player")
        recordWin("dice-roll")
      } else if (computerScore + (computerSum > playerSum ? 1 : 0) >= 5) {
        setGameWon("computer")
        recordLoss("dice-roll")
      }
    } else if (gameMode === "target") {
      if (playerSum === currentTarget) {
        setPlayerScore((prev) => prev + 10)
        playSound("win")
      } else {
        setPlayerScore((prev) => Math.max(0, prev - 1))
        playSound("lose")
      }

      // Generate new target
      setCurrentTarget(Math.floor(Math.random() * 11) + 2) // 2-12
      setRound((prev) => prev + 1)

      if (playerScore + (playerSum === currentTarget ? 10 : -1) >= targetScore) {
        setGameWon("player")
        recordWin("dice-roll")
      }
    }
  }

  const resetGame = () => {
    setPlayerDice([1, 1])
    setComputerDice([1, 1])
    setPlayerScore(0)
    setComputerScore(0)
    setRound(1)
    setGameWon(null)
    setCurrentTarget(7)
    playSound("click")
  }

  return (
    <GameLayout id="dice-roll" title="Dice Roll" description="Compete in score-based dice rolling rounds.">
      <div className="flex flex-col items-center">
        {gameWon && (
          <Alert className={`mb-4 ${gameWon === "player" ? "border-green-500" : "border-red-500"}`}>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{gameWon === "player" ? "You Won!" : "Computer Won!"}</AlertTitle>
            <AlertDescription>
              {gameMode === "versus"
                ? `Game ended after ${round - 1} rounds!`
                : `You reached the target score of ${targetScore}!`}
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2 mb-4">
          <Button
            variant={gameMode === "versus" ? "default" : "outline"}
            size="sm"
            onClick={() => setGameMode("versus")}
          >
            Versus Computer
          </Button>
          <Button
            variant={gameMode === "target" ? "default" : "outline"}
            size="sm"
            onClick={() => setGameMode("target")}
          >
            Target Score
          </Button>
        </div>

        {gameMode === "target" && (
          <div className="mb-4 text-center">
            <div className="text-lg font-semibold">Target: {currentTarget}</div>
            <div className="text-sm text-muted-foreground">Roll exactly {currentTarget} to score points!</div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-8 mb-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">You</h3>
            <div className="flex gap-2 justify-center mb-2">
              {playerDice.map((die, index) => (
                <div key={index} className="p-2 border rounded-lg bg-muted">
                  {getDiceIcon(die)}
                </div>
              ))}
            </div>
            <div className="text-xl font-bold">Sum: {playerDice.reduce((a, b) => a + b, 0)}</div>
            <div className="text-lg">Score: {playerScore}</div>
          </div>

          {gameMode === "versus" && (
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Computer</h3>
              <div className="flex gap-2 justify-center mb-2">
                {computerDice.map((die, index) => (
                  <div key={index} className="p-2 border rounded-lg bg-muted">
                    {getDiceIcon(die)}
                  </div>
                ))}
              </div>
              <div className="text-xl font-bold">Sum: {computerDice.reduce((a, b) => a + b, 0)}</div>
              <div className="text-lg">Score: {computerScore}</div>
            </div>
          )}
        </div>

        <div className="mb-4 text-center">
          <div className="text-sm text-muted-foreground">Round {round}</div>
          {gameMode === "versus" && <div className="text-sm">First to 5 wins!</div>}
          {gameMode === "target" && <div className="text-sm">Reach {targetScore} points to win!</div>}
        </div>

        <div className="flex gap-2">
          <Button onClick={handleRoll} disabled={isRolling || gameWon !== null} className="flex items-center gap-2">
            {isRolling ? "Rolling..." : "Roll Dice"}
          </Button>

          <Button onClick={resetGame} variant="outline" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            New Game
          </Button>
        </div>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          {gameMode === "versus"
            ? "Roll higher than the computer to score points!"
            : "Roll exactly the target number to score 10 points!"}
        </div>
      </div>
    </GameLayout>
  )
}
