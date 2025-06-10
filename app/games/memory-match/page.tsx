"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState } from "react"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Card = {
  id: number
  symbol: string
  isFlipped: boolean
  isMatched: boolean
}

type Difficulty = "easy" | "medium" | "hard"

const SYMBOLS = ["🎮", "🎯", "🎲", "🎪", "🎨", "🎭", "🎪", "🎺", "🎸", "🎹", "🎤", "🎧", "🎬", "🎭", "🎨", "🎯"]

const DIFFICULTIES = {
  easy: { pairs: 6, cols: 4 },
  medium: { pairs: 8, cols: 4 },
  hard: { pairs: 12, cols: 6 },
}

export default function MemoryMatchPage() {
  const [cards, setCards] = useState<Card[]>([])
  const [flippedCards, setFlippedCards] = useState<number[]>([])
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [moves, setMoves] = useState(0)
  const [gameWon, setGameWon] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>("medium")
  const [timer, setTimer] = useState(0)
  const [gameStarted, setGameStarted] = useState(false)

  const { recordWin } = useGameState()
  const { playSound } = useSound()

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (gameStarted && !gameWon) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [gameStarted, gameWon])

  useEffect(() => {
    initializeGame()
  }, [difficulty])

  const initializeGame = () => {
    const { pairs } = DIFFICULTIES[difficulty]
    const gameSymbols = SYMBOLS.slice(0, pairs)
    const cardPairs = [...gameSymbols, ...gameSymbols]

    // Shuffle cards
    for (let i = cardPairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]]
    }

    const newCards: Card[] = cardPairs.map((symbol, index) => ({
      id: index,
      symbol,
      isFlipped: false,
      isMatched: false,
    }))

    setCards(newCards)
    setFlippedCards([])
    setMatchedPairs(0)
    setMoves(0)
    setGameWon(false)
    setTimer(0)
    setGameStarted(false)
    playSound("click")
  }

  const handleCardClick = (cardId: number) => {
    if (!gameStarted) setGameStarted(true)

    const card = cards[cardId]
    if (card.isFlipped || card.isMatched || flippedCards.length >= 2) {
      return
    }

    const newFlippedCards = [...flippedCards, cardId]
    setFlippedCards(newFlippedCards)

    // Flip the card
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c)))

    playSound("move")

    if (newFlippedCards.length === 2) {
      setMoves((prev) => prev + 1)

      const [firstId, secondId] = newFlippedCards
      const firstCard = cards[firstId]
      const secondCard = cards[secondId]

      if (firstCard.symbol === secondCard.symbol) {
        // Match found
        setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.id === firstId || c.id === secondId ? { ...c, isMatched: true } : c)))
          setFlippedCards([])
          setMatchedPairs((prev) => prev + 1)
          playSound("win")

          // Check if game is won
          if (matchedPairs + 1 === DIFFICULTIES[difficulty].pairs) {
            setGameWon(true)
            recordWin("memory-match", timer)
            playSound("win")
          }
        }, 500)
      } else {
        // No match
        setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.id === firstId || c.id === secondId ? { ...c, isFlipped: false } : c)))
          setFlippedCards([])
          playSound("lose")
        }, 1000)
      }
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const getCardClassName = (card: Card) => {
    let className =
      "w-16 h-16 flex items-center justify-center text-2xl font-bold rounded-lg cursor-pointer transition-all duration-300 border-2 "

    if (card.isMatched) {
      className += "bg-green-100 border-green-500 text-green-700 dark:bg-green-900/20 "
    } else if (card.isFlipped) {
      className += "bg-blue-100 border-blue-500 dark:bg-blue-900/20 "
    } else {
      className += "bg-muted border-border hover:bg-muted/80 "
    }

    return className
  }

  return (
    <GameLayout id="memory-match" title="Memory Match" description="Flip cards to find matching pairs.">
      <div className="flex flex-col items-center">
        {gameWon && (
          <Alert className="mb-4 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Congratulations!</AlertTitle>
            <AlertDescription>
              You completed the game in {moves} moves and {formatTime(timer)}!
            </AlertDescription>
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
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Moves</div>
            <div className="text-xl font-bold">{moves}</div>
          </div>
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Time</div>
            <div className="text-xl font-bold">{formatTime(timer)}</div>
          </div>
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Pairs</div>
            <div className="text-xl font-bold">
              {matchedPairs}/{DIFFICULTIES[difficulty].pairs}
            </div>
          </div>
        </div>

        <div
          className="grid gap-2 mb-4"
          style={{
            gridTemplateColumns: `repeat(${DIFFICULTIES[difficulty].cols}, 1fr)`,
            maxWidth: `${DIFFICULTIES[difficulty].cols * 72}px`,
          }}
        >
          {cards.map((card) => (
            <div key={card.id} className={getCardClassName(card)} onClick={() => handleCardClick(card.id)}>
              {card.isFlipped || card.isMatched ? card.symbol : "?"}
            </div>
          ))}
        </div>

        <Button onClick={initializeGame} className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          New Game
        </Button>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Click cards to flip them and find matching pairs.
          <br />
          Complete all pairs in the fewest moves and fastest time!
        </div>
      </div>
    </GameLayout>
  )
}
