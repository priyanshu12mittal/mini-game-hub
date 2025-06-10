"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState } from "react"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const WORDS = [
  "JAVASCRIPT",
  "COMPUTER",
  "PROGRAMMING",
  "KEYBOARD",
  "MONITOR",
  "INTERNET",
  "SOFTWARE",
  "HARDWARE",
  "ALGORITHM",
  "DATABASE",
  "NETWORK",
  "SECURITY",
  "DEVELOPER",
  "FRAMEWORK",
  "LIBRARY",
  "FUNCTION",
  "VARIABLE",
  "OBJECT",
  "ARRAY",
  "STRING",
  "BOOLEAN",
  "INTEGER",
  "BROWSER",
  "SERVER",
  "CLIENT",
  "PROTOCOL",
  "DOMAIN",
  "WEBSITE",
  "APPLICATION",
  "INTERFACE",
  "DESIGN",
  "RESPONSIVE",
  "MOBILE",
  "TABLET",
  "DESKTOP",
  "LAPTOP",
  "SMARTPHONE",
]

const HANGMAN_PARTS = ["head", "body", "leftArm", "rightArm", "leftLeg", "rightLeg"]

export default function HangmanPage() {
  const [currentWord, setCurrentWord] = useState("")
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set())
  const [wrongGuesses, setWrongGuesses] = useState<string[]>([])
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing")
  const [hint, setHint] = useState("")

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  useEffect(() => {
    startNewGame()
  }, [])

  const startNewGame = () => {
    const randomWord = WORDS[Math.floor(Math.random() * WORDS.length)]
    setCurrentWord(randomWord)
    setGuessedLetters(new Set())
    setWrongGuesses([])
    setGameState("playing")
    setHint(getWordHint(randomWord))
    playSound("click")
  }

  const getWordHint = (word: string): string => {
    const hints: Record<string, string> = {
      JAVASCRIPT: "Popular programming language for web development",
      COMPUTER: "Electronic device for processing data",
      PROGRAMMING: "Process of creating software",
      KEYBOARD: "Input device with keys",
      MONITOR: "Display screen for computers",
      INTERNET: "Global network of computers",
      SOFTWARE: "Computer programs and applications",
      HARDWARE: "Physical components of a computer",
      ALGORITHM: "Step-by-step problem-solving procedure",
      DATABASE: "Organized collection of data",
      NETWORK: "Connected group of computers",
      SECURITY: "Protection against threats",
      DEVELOPER: "Person who creates software",
      FRAMEWORK: "Software development platform",
      LIBRARY: "Collection of pre-written code",
      FUNCTION: "Block of reusable code",
      VARIABLE: "Storage location with a name",
      OBJECT: "Data structure with properties",
      ARRAY: "Ordered list of elements",
      STRING: "Sequence of characters",
      BOOLEAN: "True or false value",
      INTEGER: "Whole number",
      BROWSER: "Software for viewing websites",
      SERVER: "Computer that provides services",
      CLIENT: "Computer that requests services",
      PROTOCOL: "Set of communication rules",
      DOMAIN: "Website address identifier",
      WEBSITE: "Collection of web pages",
      APPLICATION: "Software program",
      INTERFACE: "Point of interaction",
      DESIGN: "Planning and creating",
      RESPONSIVE: "Adapts to different screen sizes",
      MOBILE: "Portable device",
      TABLET: "Touch-screen computer",
      DESKTOP: "Stationary computer",
      LAPTOP: "Portable computer",
      SMARTPHONE: "Mobile phone with computing capabilities",
    }
    return hints[word] || "Technology-related term"
  }

  const guessLetter = (letter: string) => {
    if (gameState !== "playing" || guessedLetters.has(letter)) {
      return
    }

    const newGuessedLetters = new Set(guessedLetters)
    newGuessedLetters.add(letter)
    setGuessedLetters(newGuessedLetters)

    if (currentWord.includes(letter)) {
      playSound("move")

      // Check if word is complete
      const isComplete = currentWord.split("").every((char) => newGuessedLetters.has(char))
      if (isComplete) {
        setGameState("won")
        recordWin("hangman")
        playSound("win")
      }
    } else {
      const newWrongGuesses = [...wrongGuesses, letter]
      setWrongGuesses(newWrongGuesses)
      playSound("lose")

      // Check if game is lost
      if (newWrongGuesses.length >= HANGMAN_PARTS.length) {
        setGameState("lost")
        recordLoss("hangman")
      }
    }
  }

  const getDisplayWord = () => {
    return currentWord
      .split("")
      .map((letter) => (guessedLetters.has(letter) ? letter : "_"))
      .join(" ")
  }

  const renderHangman = () => {
    const wrongCount = wrongGuesses.length

    return (
      <div className="relative w-48 h-64 mx-auto mb-4">
        <svg viewBox="0 0 200 250" className="w-full h-full">
          {/* Gallows */}
          <line x1="10" y1="230" x2="150" y2="230" stroke="currentColor" strokeWidth="4" />
          <line x1="30" y1="230" x2="30" y2="20" stroke="currentColor" strokeWidth="4" />
          <line x1="30" y1="20" x2="120" y2="20" stroke="currentColor" strokeWidth="4" />
          <line x1="120" y1="20" x2="120" y2="50" stroke="currentColor" strokeWidth="4" />

          {/* Head */}
          {wrongCount >= 1 && <circle cx="120" cy="70" r="20" stroke="currentColor" strokeWidth="4" fill="none" />}

          {/* Body */}
          {wrongCount >= 2 && <line x1="120" y1="90" x2="120" y2="170" stroke="currentColor" strokeWidth="4" />}

          {/* Left arm */}
          {wrongCount >= 3 && <line x1="120" y1="120" x2="80" y2="140" stroke="currentColor" strokeWidth="4" />}

          {/* Right arm */}
          {wrongCount >= 4 && <line x1="120" y1="120" x2="160" y2="140" stroke="currentColor" strokeWidth="4" />}

          {/* Left leg */}
          {wrongCount >= 5 && <line x1="120" y1="170" x2="80" y2="210" stroke="currentColor" strokeWidth="4" />}

          {/* Right leg */}
          {wrongCount >= 6 && <line x1="120" y1="170" x2="160" y2="210" stroke="currentColor" strokeWidth="4" />}
        </svg>
      </div>
    )
  }

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")

  return (
    <GameLayout id="hangman" title="Hangman" description="Guess the word before the stick figure is complete.">
      <div className="flex flex-col items-center">
        {gameState === "won" && (
          <Alert className="mb-4 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>You Won!</AlertTitle>
            <AlertDescription>You guessed the word: {currentWord}</AlertDescription>
          </Alert>
        )}

        {gameState === "lost" && (
          <Alert className="mb-4 border-red-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Game Over!</AlertTitle>
            <AlertDescription>The word was: {currentWord}</AlertDescription>
          </Alert>
        )}

        {renderHangman()}

        <div className="text-center mb-6">
          <div className="text-3xl font-mono font-bold mb-2 tracking-wider">{getDisplayWord()}</div>
          <div className="text-sm text-muted-foreground">Hint: {hint}</div>
        </div>

        <div className="mb-4">
          <div className="text-sm text-muted-foreground mb-2">Wrong guesses: {wrongGuesses.length}/6</div>
          <div className="text-red-500 font-mono">{wrongGuesses.join(", ")}</div>
        </div>

        <div className="grid grid-cols-6 gap-2 mb-6 max-w-md">
          {alphabet.map((letter) => {
            const isGuessed = guessedLetters.has(letter)
            const isWrong = wrongGuesses.includes(letter)

            return (
              <Button
                key={letter}
                variant={isGuessed ? (isWrong ? "destructive" : "default") : "outline"}
                size="sm"
                onClick={() => guessLetter(letter)}
                disabled={isGuessed || gameState !== "playing"}
                className="w-10 h-10 p-0"
              >
                {letter}
              </Button>
            )
          })}
        </div>

        <Button onClick={startNewGame} className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          New Game
        </Button>

        <div className="mt-4 text-sm text-muted-foreground text-center">
          Click letters to guess the word.
          <br />
          You have 6 wrong guesses before the game ends!
        </div>
      </div>
    </GameLayout>
  )
}
