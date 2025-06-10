"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState } from "react"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

// Word list (simplified for demo)
const WORDS = [
  "REACT",
  "GAMES",
  "SNAKE",
  "CHESS",
  "SCORE",
  "BOARD",
  "LEVEL",
  "POWER",
  "QUICK",
  "JUMPS",
  "FOXES",
  "WORLD",
  "HELLO",
  "CODER",
  "PIXEL",
  "AUDIO",
  "VIDEO",
  "MUSIC",
  "SOUND",
  "LIGHT",
  "BRAIN",
  "SMART",
  "LOGIC",
  "MAGIC",
  "SPACE",
  "DREAM",
  "HAPPY",
  "LUCKY",
  "SUPER",
  "ULTRA",
]

const MAX_ATTEMPTS = 6
const WORD_LENGTH = 5

type LetterState = "correct" | "present" | "absent" | "unused"

export default function WordlePage() {
  const [targetWord, setTargetWord] = useState("")
  const [currentGuess, setCurrentGuess] = useState("")
  const [guesses, setGuesses] = useState<string[]>([])
  const [letterStates, setLetterStates] = useState<Record<string, LetterState>>({})
  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)
  const [message, setMessage] = useState("")

  const { recordWin, recordLoss } = useGameState()
  const { playSound } = useSound()

  // Initialize game
  useEffect(() => {
    startNewGame()
  }, [])

  // Clear message after 2 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("")
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [message])

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return

      if (e.key === "Enter") {
        submitGuess()
      } else if (e.key === "Backspace") {
        setCurrentGuess((prev) => prev.slice(0, -1))
      } else if (/^[a-zA-Z]$/.test(e.key) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => (prev + e.key).toUpperCase().slice(0, WORD_LENGTH))
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [currentGuess, gameOver, targetWord, guesses])

  const startNewGame = () => {
    const randomWord = WORDS[Math.floor(Math.random() * WORDS.length)]
    setTargetWord(randomWord)
    setCurrentGuess("")
    setGuesses([])
    setLetterStates({})
    setGameOver(false)
    setWon(false)
    setMessage("")
  }

  const submitGuess = () => {
    if (currentGuess.length !== WORD_LENGTH) {
      setMessage("Word must be 5 letters")
      return
    }

    // Check if word is in word list (simplified validation)
    if (!WORDS.includes(currentGuess) && currentGuess !== targetWord) {
      setMessage("Not a valid word")
      return
    }

    // Add guess to list
    const newGuesses = [...guesses, currentGuess]
    setGuesses(newGuesses)

    // Update letter states
    updateLetterStates(currentGuess)

    // Check if guess is correct
    if (currentGuess === targetWord) {
      setGameOver(true)
      setWon(true)
      recordWin("wordle")
      playSound("win")
      setMessage("Congratulations!")
    } else if (newGuesses.length >= MAX_ATTEMPTS) {
      setGameOver(true)
      setWon(false)
      recordLoss("wordle")
      playSound("lose")
      setMessage(`The word was: ${targetWord}`)
    } else {
      playSound("click")
    }

    // Reset current guess
    setCurrentGuess("")
  }

  const updateLetterStates = (guess: string) => {
    const newStates = { ...letterStates }

    // First pass: mark correct letters
    for (let i = 0; i < guess.length; i++) {
      const letter = guess[i]

      if (letter === targetWord[i]) {
        newStates[letter] = "correct"
      }
    }

    // Second pass: mark present letters (but not already marked correct)
    for (let i = 0; i < guess.length; i++) {
      const letter = guess[i]

      if (letter !== targetWord[i]) {
        if (targetWord.includes(letter)) {
          // Only mark as present if not already marked as correct
          if (newStates[letter] !== "correct") {
            newStates[letter] = "present"
          }
        } else {
          newStates[letter] = "absent"
        }
      }
    }

    setLetterStates(newStates)
  }

  const getLetterState = (letter: string, rowIndex: number, colIndex: number): LetterState => {
    if (rowIndex >= guesses.length) {
      return "unused"
    }

    const guess = guesses[rowIndex]

    if (guess[colIndex] === targetWord[colIndex]) {
      return "correct"
    }

    if (targetWord.includes(guess[colIndex])) {
      return "present"
    }

    return "absent"
  }

  const renderKeyboard = () => {
    const rows = [
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
      ["Enter", "Z", "X", "C", "V", "B", "N", "M", "⌫"],
    ]

    return (
      <div className="mt-6">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1 my-1">
            {row.map((key) => {
              let buttonClass = "px-2 py-4 text-sm font-medium rounded transition-colors"
              let buttonWidth = "w-8"

              if (key === "Enter") {
                buttonWidth = "w-16"
              } else if (key === "⌫") {
                buttonWidth = "w-12"
              }

              if (key.length === 1) {
                const state = letterStates[key] || "unused"

                switch (state) {
                  case "correct":
                    buttonClass += " bg-green-500 text-white"
                    break
                  case "present":
                    buttonClass += " bg-yellow-500 text-white"
                    break
                  case "absent":
                    buttonClass += " bg-gray-500 text-white"
                    break
                  default:
                    buttonClass += " bg-secondary hover:bg-secondary/80"
                }
              } else {
                buttonClass += " bg-muted hover:bg-muted/80"
              }

              return (
                <button
                  key={key}
                  className={`${buttonClass} ${buttonWidth}`}
                  onClick={() => {
                    if (gameOver) return

                    if (key === "Enter") {
                      submitGuess()
                    } else if (key === "⌫") {
                      setCurrentGuess((prev) => prev.slice(0, -1))
                    } else if (currentGuess.length < WORD_LENGTH) {
                      setCurrentGuess((prev) => prev + key)
                    }
                  }}
                  disabled={gameOver}
                >
                  {key}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    )
  }

  return (
    <GameLayout id="wordle" title="Word Guess" description="Guess the hidden five-letter word in six tries.">
      <div className="flex flex-col items-center">
        {gameOver && (
          <Alert className={`mb-4 ${won ? "border-green-500" : "border-red-500"}`}>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{won ? "You won!" : "Game Over"}</AlertTitle>
            <AlertDescription>
              {won ? "Great job! You guessed the word." : `The word was: ${targetWord}`}
            </AlertDescription>
          </Alert>
        )}

        {message && (
          <div
            className={`mb-4 text-sm p-2 rounded ${
              message.includes("Congratulations")
                ? "text-green-600 bg-green-50 dark:bg-green-900/20"
                : message.includes("Not a valid") || message.includes("must be")
                  ? "text-red-600 bg-red-50 dark:bg-red-900/20"
                  : "text-blue-600 bg-blue-50 dark:bg-blue-900/20"
            }`}
          >
            {message}
          </div>
        )}

        <div className="grid grid-rows-6 gap-1 mb-6">
          {Array.from({ length: MAX_ATTEMPTS }).map((_, rowIndex) => (
            <div key={rowIndex} className="grid grid-cols-5 gap-1">
              {Array.from({ length: WORD_LENGTH }).map((_, colIndex) => {
                const letter =
                  rowIndex < guesses.length
                    ? guesses[rowIndex][colIndex]
                    : rowIndex === guesses.length && colIndex < currentGuess.length
                      ? currentGuess[colIndex]
                      : ""

                const state = rowIndex < guesses.length ? getLetterState(letter, rowIndex, colIndex) : "unused"

                let cellClass =
                  "w-12 h-12 flex items-center justify-center text-xl font-bold border-2 uppercase transition-colors"

                switch (state) {
                  case "correct":
                    cellClass += " bg-green-500 text-white border-green-500"
                    break
                  case "present":
                    cellClass += " bg-yellow-500 text-white border-yellow-500"
                    break
                  case "absent":
                    cellClass += " bg-gray-500 text-white border-gray-500"
                    break
                  default:
                    cellClass += " border-border bg-background"
                    if (letter && rowIndex === guesses.length) {
                      cellClass += " border-primary"
                    }
                    break
                }

                return (
                  <div key={colIndex} className={cellClass}>
                    {letter}
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        {renderKeyboard()}

        {gameOver && (
          <Button onClick={startNewGame} className="mt-6 flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            New Game
          </Button>
        )}
      </div>
    </GameLayout>
  )
}
