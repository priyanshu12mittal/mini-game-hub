"use client"

import { GameLayout } from "@/components/game-layout"
import { Button } from "@/components/ui/button"
import { useGameState } from "@/lib/use-game-state"
import { useSound } from "@/components/sound-provider"
import { useEffect, useState } from "react"
import { AlertCircle, RefreshCw, Clock } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type Question = {
  question: string
  options: string[]
  correct: number
  category: string
}

const TRIVIA_QUESTIONS: Question[] = [
  {
    question: "What does HTML stand for?",
    options: [
      "Hyper Text Markup Language",
      "High Tech Modern Language",
      "Home Tool Markup Language",
      "Hyperlink and Text Markup Language",
    ],
    correct: 0,
    category: "Technology",
  },
  {
    question: "Which programming language is known as the 'language of the web'?",
    options: ["Python", "Java", "JavaScript", "C++"],
    correct: 2,
    category: "Technology",
  },
  {
    question: "What year was the first iPhone released?",
    options: ["2006", "2007", "2008", "2009"],
    correct: 1,
    category: "Technology",
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    correct: 1,
    category: "Science",
  },
  {
    question: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    correct: 2,
    category: "Science",
  },
  {
    question: "How many bones are in the adult human body?",
    options: ["206", "208", "210", "212"],
    correct: 0,
    category: "Science",
  },
  {
    question: "Which country has the most natural lakes?",
    options: ["Russia", "Canada", "Finland", "Sweden"],
    correct: 1,
    category: "Geography",
  },
  {
    question: "What is the capital of Australia?",
    options: ["Sydney", "Melbourne", "Canberra", "Perth"],
    correct: 2,
    category: "Geography",
  },
  {
    question: "Which river is the longest in the world?",
    options: ["Amazon", "Nile", "Mississippi", "Yangtze"],
    correct: 1,
    category: "Geography",
  },
  {
    question: "Who painted the Mona Lisa?",
    options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"],
    correct: 2,
    category: "Art",
  },
  {
    question: "In which year did World War II end?",
    options: ["1944", "1945", "1946", "1947"],
    correct: 1,
    category: "History",
  },
  {
    question: "What is the largest mammal in the world?",
    options: ["African Elephant", "Blue Whale", "Giraffe", "Hippopotamus"],
    correct: 1,
    category: "Nature",
  },
  {
    question: "Which element has the chemical symbol 'O'?",
    options: ["Osmium", "Oxygen", "Oganesson", "Olivine"],
    correct: 1,
    category: "Science",
  },
  {
    question: "What is the smallest country in the world?",
    options: ["Monaco", "Nauru", "Vatican City", "San Marino"],
    correct: 2,
    category: "Geography",
  },
  {
    question: "Who wrote 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
    correct: 1,
    category: "Literature",
  },
]

const QUESTION_TIME = 15 // seconds per question

export default function TriviaQuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME)
  const [gameState, setGameState] = useState<"waiting" | "playing" | "answered" | "finished">("waiting")
  const [questions, setQuestions] = useState<Question[]>([])
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false)

  const { recordWin } = useGameState()
  const { playSound } = useSound()

  // Timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (gameState === "playing" && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimeUp()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [gameState, timeLeft])

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const startGame = () => {
    const shuffledQuestions = shuffleArray(TRIVIA_QUESTIONS).slice(0, 10)
    setQuestions(shuffledQuestions)
    setCurrentQuestion(0)
    setScore(0)
    setSelectedAnswer(null)
    setTimeLeft(QUESTION_TIME)
    setGameState("playing")
    setShowCorrectAnswer(false)
    playSound("click")
  }

  const handleAnswer = (answerIndex: number) => {
    if (gameState !== "playing") return

    setSelectedAnswer(answerIndex)
    setGameState("answered")
    setShowCorrectAnswer(true)

    const isCorrect = answerIndex === questions[currentQuestion].correct
    if (isCorrect) {
      setScore((prev) => prev + 1)
      playSound("win")
    } else {
      playSound("lose")
    }

    // Move to next question after 2 seconds
    setTimeout(() => {
      nextQuestion()
    }, 2000)
  }

  const handleTimeUp = () => {
    setGameState("answered")
    setShowCorrectAnswer(true)
    playSound("lose")

    setTimeout(() => {
      nextQuestion()
    }, 2000)
  }

  const nextQuestion = () => {
    if (currentQuestion + 1 >= questions.length) {
      setGameState("finished")
      recordWin("trivia-quiz", score)
      playSound("win")
    } else {
      setCurrentQuestion((prev) => prev + 1)
      setSelectedAnswer(null)
      setTimeLeft(QUESTION_TIME)
      setGameState("playing")
      setShowCorrectAnswer(false)
    }
  }

  const resetGame = () => {
    setGameState("waiting")
    setCurrentQuestion(0)
    setScore(0)
    setSelectedAnswer(null)
    setTimeLeft(QUESTION_TIME)
    setShowCorrectAnswer(false)
    playSound("click")
  }

  const getButtonClassName = (index: number) => {
    let className = "w-full p-4 text-left rounded-lg border transition-all duration-200 "

    if (gameState === "answered" && showCorrectAnswer) {
      if (index === questions[currentQuestion].correct) {
        className += "bg-green-100 border-green-500 text-green-700 dark:bg-green-900/20 "
      } else if (index === selectedAnswer) {
        className += "bg-red-100 border-red-500 text-red-700 dark:bg-red-900/20 "
      } else {
        className += "bg-muted border-border opacity-50 "
      }
    } else if (selectedAnswer === index) {
      className += "bg-primary/10 border-primary "
    } else {
      className += "bg-muted border-border hover:bg-muted/80 "
    }

    return className
  }

  const getScoreMessage = () => {
    const percentage = (score / questions.length) * 100
    if (percentage >= 90) return "Excellent! You're a trivia master! 🏆"
    if (percentage >= 70) return "Great job! You know your stuff! 🎉"
    if (percentage >= 50) return "Good work! Keep learning! 👍"
    return "Keep practicing! You'll get better! 💪"
  }

  if (gameState === "waiting") {
    return (
      <GameLayout id="trivia-quiz" title="Trivia Quiz" description="Multiple-choice questions on various topics.">
        <div className="flex flex-col items-center">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">Ready for a Challenge?</h2>
            <p className="text-muted-foreground">
              Test your knowledge with 10 random questions from various categories!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div className="bg-muted p-3 rounded">
              <div className="font-semibold">Categories</div>
              <div>Technology, Science, Geography, History, Art, Nature</div>
            </div>
            <div className="bg-muted p-3 rounded">
              <div className="font-semibold">Rules</div>
              <div>15 seconds per question, 10 questions total</div>
            </div>
          </div>

          <Button onClick={startGame} className="flex items-center gap-2">
            Start Quiz
          </Button>
        </div>
      </GameLayout>
    )
  }

  if (gameState === "finished") {
    return (
      <GameLayout id="trivia-quiz" title="Trivia Quiz" description="Multiple-choice questions on various topics.">
        <div className="flex flex-col items-center">
          <Alert className="mb-6 border-green-500">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Quiz Complete!</AlertTitle>
            <AlertDescription>{getScoreMessage()}</AlertDescription>
          </Alert>

          <div className="text-center mb-6">
            <div className="text-4xl font-bold mb-2">
              {score}/{questions.length}
            </div>
            <div className="text-lg text-muted-foreground">{Math.round((score / questions.length) * 100)}% Correct</div>
          </div>

          <Button onClick={resetGame} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Play Again
          </Button>
        </div>
      </GameLayout>
    )
  }

  const question = questions[currentQuestion]

  return (
    <GameLayout id="trivia-quiz" title="Trivia Quiz" description="Multiple-choice questions on various topics.">
      <div className="flex flex-col items-center">
        <div className="flex justify-between w-full max-w-2xl mb-4">
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Question</div>
            <div className="text-lg font-bold">
              {currentQuestion + 1}/{questions.length}
            </div>
          </div>
          <div className="bg-muted p-2 rounded">
            <div className="text-sm text-muted-foreground">Score</div>
            <div className="text-lg font-bold">{score}</div>
          </div>
          <div className="bg-muted p-2 rounded flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <div className="text-lg font-bold">{timeLeft}s</div>
          </div>
        </div>

        <div className="w-full max-w-2xl mb-6">
          <div className="bg-primary/10 p-4 rounded-lg mb-4">
            <div className="text-sm text-primary font-medium mb-2">{question.category}</div>
            <div className="text-lg font-semibold">{question.question}</div>
          </div>

          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                className={getButtonClassName(index)}
                onClick={() => handleAnswer(index)}
                disabled={gameState !== "playing"}
              >
                <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                {option}
              </button>
            ))}
          </div>
        </div>

        {gameState === "answered" && showCorrectAnswer && (
          <div className="text-center text-sm text-muted-foreground">
            {selectedAnswer === question.correct
              ? "Correct! Moving to next question..."
              : "Incorrect. Moving to next question..."}
          </div>
        )}
      </div>
    </GameLayout>
  )
}
