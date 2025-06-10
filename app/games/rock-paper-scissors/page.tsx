"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useState } from "react"
import { AlertCircle, Hand, Scissors, Square } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"

type Choice = "rock" | "paper" | "scissors"
type Result = "win" | "lose" | "draw" | null

export default function RockPaperScissorsPage() {
  const [playerChoice, setPlayerChoice] = useState<Choice | null>(null)
  const [computerChoice, setComputerChoice] = useState<Choice | null>(null)
  const [result, setResult] = useState<Result>(null)
  const [countdown, setCountdown] = useState<number | null>(null)
  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  const choices: Choice[] = ["rock", "paper", "scissors"]

  const getRandomChoice = (): Choice => {
    const randomIndex = Math.floor(Math.random() * choices.length)
    return choices[randomIndex]
  }

  const determineWinner = (player: Choice, computer: Choice): Result => {
    if (player === computer) return "draw"

    if (
      (player === "rock" && computer === "scissors") ||
      (player === "paper" && computer === "rock") ||
      (player === "scissors" && computer === "paper")
    ) {
      return "win"
    }

    return "lose"
  }

  const handleChoice = (choice: Choice) => {
    setPlayerChoice(choice)
    setCountdown(3)
    playSound("click")

    // Countdown animation
    let count = 3
    const timer = setInterval(() => {
      count -= 1
      setCountdown(count)

      if (count === 0) {
        clearInterval(timer)
        const computerSelection = getRandomChoice()
        setComputerChoice(computerSelection)

        const gameResult = determineWinner(choice, computerSelection)
        setResult(gameResult)

        if (gameResult === "win") {
          recordWin("rock-paper-scissors")
          playSound("win")
        } else if (gameResult === "lose") {
          recordLoss("rock-paper-scissors")
          playSound("lose")
        } else {
          playSound("click")
        }
      }
    }, 500)
  }

  const resetGame = () => {
    setPlayerChoice(null)
    setComputerChoice(null)
    setResult(null)
    setCountdown(null)
    playSound("click")
  }

  const getChoiceIcon = (choice: Choice | null) => {
    if (!choice) return null

    switch (choice) {
      case "rock":
        return <Square className="h-12 w-12" />
      case "paper":
        return <Hand className="h-12 w-12" />
      case "scissors":
        return <Scissors className="h-12 w-12" />
    }
  }

  return (
    <GameLayout
      id="rock-paper-scissors"
      title="Rock Paper Scissors"
      description="Make your choice and beat the computer in this classic hand game."
    >
      <div className="flex flex-col items-center">
        {result && (
          <Alert
            className={`mb-6 ${result === "win" ? "border-green-500" : result === "lose" ? "border-red-500" : ""}`}
          >
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{result === "win" ? "You won!" : result === "lose" ? "You lost!" : "It's a draw!"}</AlertTitle>
            <AlertDescription>
              {playerChoice} {result === "win" ? "beats" : result === "lose" ? "loses to" : "ties with"}{" "}
              {computerChoice}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-2 gap-8 mb-8 w-full max-w-md">
          <Card className="text-center">
            <CardContent className="pt-6">
              <p className="mb-4 text-lg font-medium">You</p>
              <div className="flex justify-center items-center h-24">
                {countdown ? <div className="text-4xl font-bold">{countdown}</div> : getChoiceIcon(playerChoice)}
              </div>
              <p className="mt-2 capitalize">{playerChoice || "?"}</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="pt-6">
              <p className="mb-4 text-lg font-medium">Computer</p>
              <div className="flex justify-center items-center h-24">
                {countdown ? <div className="text-4xl font-bold">?</div> : getChoiceIcon(computerChoice)}
              </div>
              <p className="mt-2 capitalize">{computerChoice || "?"}</p>
            </CardContent>
          </Card>
        </div>

        {!playerChoice ? (
          <div className="grid grid-cols-3 gap-4">
            {choices.map((choice) => (
              <Button key={choice} onClick={() => handleChoice(choice)} className="h-16 capitalize flex flex-col gap-1">
                {getChoiceIcon(choice)}
                <span>{choice}</span>
              </Button>
            ))}
          </div>
        ) : (
          <Button onClick={resetGame}>Play Again</Button>
        )}
      </div>
    </GameLayout>
  )
}
