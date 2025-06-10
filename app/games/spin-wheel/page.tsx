"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useState } from "react"
import { AlertCircle, RefreshCw, RotateCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Prize = {
  label: string
  color: string
  points: number
}

const PRIZES: Prize[] = [
  { label: "🎯 Bullseye", color: "#ff6b6b", points: 100 },
  { label: "💎 Diamond", color: "#4ecdc4", points: 50 },
  { label: "🏆 Trophy", color: "#ffe66d", points: 75 },
  { label: "🎁 Gift", color: "#a8e6cf", points: 25 },
  { label: "⭐ Star", color: "#ffd93d", points: 40 },
  { label: "🎪 Bonus", color: "#ff8b94", points: 30 },
  { label: "💰 Jackpot", color: "#95e1d3", points: 200 },
  { label: "🎲 Lucky", color: "#c7ceea", points: 60 },
]

export default function SpinWheelPage() {
  const [isSpinning, setIsSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [lastPrize, setLastPrize] = useState<Prize | null>(null)
  const [totalScore, setTotalScore] = useState(0)
  const [spinsLeft, setSpinsLeft] = useState(5)
  const [gameFinished, setGameFinished] = useState(false)

  const { recordWin } = useGameState()
  const { playSound } = useSound()

  const spinWheel = () => {
    if (isSpinning || spinsLeft <= 0) return

    setIsSpinning(true)
    playSound("move")

    // Calculate random rotation (multiple full rotations + random angle)
    const minSpins = 3
    const maxSpins = 6
    const spins = Math.random() * (maxSpins - minSpins) + minSpins
    const finalAngle = Math.random() * 360
    const totalRotation = rotation + spins * 360 + finalAngle

    setRotation(totalRotation)

    // Calculate which prize was won
    setTimeout(() => {
      const normalizedAngle = (360 - (totalRotation % 360)) % 360
      const prizeIndex = Math.floor((normalizedAngle / 360) * PRIZES.length)
      const wonPrize = PRIZES[prizeIndex]

      setLastPrize(wonPrize)
      setTotalScore((prev) => prev + wonPrize.points)
      setSpinsLeft((prev) => prev - 1)
      setIsSpinning(false)

      if (spinsLeft - 1 <= 0) {
        setGameFinished(true)
        recordWin("spin-wheel", totalScore + wonPrize.points)
      }

      playSound("win")
    }, 3000) // Match the CSS animation duration
  }

  const resetGame = () => {
    setRotation(0)
    setLastPrize(null)
    setTotalScore(0)
    setSpinsLeft(5)
    setGameFinished(false)
    setIsSpinning(false)
    playSound("click")
  }

  const getScoreMessage = () => {
    if (totalScore >= 400) return "Incredible! You're a spinning legend! 🏆"
    if (totalScore >= 300) return "Amazing! Lady Luck is on your side! 🍀"
    if (totalScore >= 200) return "Great job! You've got the magic touch! ✨"
    if (totalScore >= 100) return "Good spinning! Keep it up! 👍"
    return "Better luck next time! Try again! 🎯"
  }

  return (
    <GameLayout id="spin-wheel" title="Spin the Wheel" description="Random prize wheel with animations.">
      <div className="flex flex-col items-center">
        {gameFinished && (
          <Alert className="mb-4 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Complete!</AlertTitle>
            <AlertDescription>{getScoreMessage()}</AlertDescription>
          </Alert>
        )}

        {lastPrize && !gameFinished && (
          <Alert className="mb-4 border-blue-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>You Won!</AlertTitle>
            <AlertDescription>
              {lastPrize.label} - {lastPrize.points} points!
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between w-full max-w-md mb-6">
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Total Score</div>
            <div className="text-2xl font-bold">{totalScore}</div>
          </div>
          <div className="bg-muted p-3 rounded">
            <div className="text-sm text-muted-foreground">Spins Left</div>
            <div className="text-2xl font-bold">{spinsLeft}</div>
          </div>
        </div>

        <div className="relative mb-6">
          {/* Wheel */}
          <div className="relative">
            <svg
              width="300"
              height="300"
              className="drop-shadow-lg"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning ? "transform 3s cubic-bezier(0.23, 1, 0.32, 1)" : "none",
              }}
            >
              {PRIZES.map((prize, index) => {
                const angle = (360 / PRIZES.length) * index
                const nextAngle = (360 / PRIZES.length) * (index + 1)
                const startAngleRad = (angle * Math.PI) / 180
                const endAngleRad = (nextAngle * Math.PI) / 180

                const x1 = 150 + 140 * Math.cos(startAngleRad)
                const y1 = 150 + 140 * Math.sin(startAngleRad)
                const x2 = 150 + 140 * Math.cos(endAngleRad)
                const y2 = 150 + 140 * Math.sin(endAngleRad)

                const largeArcFlag = nextAngle - angle > 180 ? 1 : 0

                const pathData = [`M 150 150`, `L ${x1} ${y1}`, `A 140 140 0 ${largeArcFlag} 1 ${x2} ${y2}`, `Z`].join(
                  " ",
                )

                // Text position
                const textAngle = (angle + nextAngle) / 2
                const textAngleRad = (textAngle * Math.PI) / 180
                const textX = 150 + 100 * Math.cos(textAngleRad)
                const textY = 150 + 100 * Math.sin(textAngleRad)

                return (
                  <g key={index}>
                    <path d={pathData} fill={prize.color} stroke="#fff" strokeWidth="2" />
                    <text
                      x={textX}
                      y={textY}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="12"
                      fontWeight="bold"
                      fill="#000"
                      transform={`rotate(${textAngle}, ${textX}, ${textY})`}
                    >
                      {prize.label}
                    </text>
                    <text
                      x={textX}
                      y={textY + 15}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="10"
                      fontWeight="bold"
                      fill="#000"
                      transform={`rotate(${textAngle}, ${textX}, ${textY + 15})`}
                    >
                      {prize.points}pts
                    </text>
                  </g>
                )
              })}

              {/* Center circle */}
              <circle cx="150" cy="150" r="20" fill="#333" stroke="#fff" strokeWidth="3" />
            </svg>

            {/* Pointer */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
              <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-red-500"></div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <Button onClick={spinWheel} disabled={isSpinning || spinsLeft <= 0} className="flex items-center gap-2">
            <RotateCw className={`h-4 w-4 ${isSpinning ? "animate-spin" : ""}`} />
            {isSpinning ? "Spinning..." : "Spin Wheel"}
          </Button>

          <Button onClick={resetGame} variant="outline" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            New Game
          </Button>
        </div>

        <div className="text-sm text-muted-foreground text-center">
          You have {spinsLeft} spins to score as many points as possible!
          <br />
          Aim for the Jackpot (200 pts) or Bullseye (100 pts)!
        </div>
      </div>
    </GameLayout>
  )
}
