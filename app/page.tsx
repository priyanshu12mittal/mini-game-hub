import { GameCard } from "@/components/game-card";

const games = [
  // Logic & Puzzle Games
  {
    id: "tic-tac-toe",
    title: "Tic-Tac-Toe",
    description: "Classic game of X's and O's with AI opponent.",
    image: "/images/tic-tac-toe.png",
    category: "Logic & Puzzle",
  },
  {
    id: "2048",
    title: "2048",
    description: "Swipe to combine tiles and reach 2048!",
    image: "/images/2048.png",
    category: "Logic & Puzzle",
  },
  {
    id: "sudoku",
    title: "Sudoku",
    description: "Auto-generated puzzles with multiple difficulty levels.",
    image: "/images/sudoku.png",
    category: "Logic & Puzzle",
  },
  {
    id: "minesweeper",
    title: "Minesweeper",
    description: "Classic tile-based logic game. Find all mines!",
    image: "/images/minesweeper.png",
    category: "Logic & Puzzle",
  },
  {
    id: "wordle",
    title: "Word Guess",
    description: "Guess the hidden five-letter word in six tries.",
    image: "/images/wordle.png",
    category: "Logic & Puzzle",
  },
  {
    id: "hangman",
    title: "Hangman",
    description: "Guess the word before the stick figure is complete.",
    image: "/images/hangman.png",
    category: "Logic & Puzzle",
  },

  // Arcade Games
  {
    id: "snake",
    title: "Snake",
    description: "Control a snake to eat food and grow without hitting walls.",
    image: "/images/snake.png",
    category: "Arcade",
  },
  {
    id: "breakout",
    title: "Breakout",
    description: "Paddle and ball game that breaks bricks.",
    image: "/images/breakout.jpeg",
    category: "Arcade",
  },
  {
    id: "flappy-bird",
    title: "Flappy Bird",
    description: "Tap to fly through pipes without crashing.",
    image: "/images/flappy-bird.jpg",
    category: "Arcade",
  },
  {
    id: "asteroids",
    title: "Asteroids",
    description: "Use arrow keys and spacebar to shoot asteroids.",
    image: "/images/asteroids.jpg",
    category: "Arcade",
  },
  {
    id: "tetris",
    title: "Tetris",
    description: "Block-stacking puzzle game with line clearing.",
    image: "/images/tetris.jpeg",
    category: "Arcade",
  },

  // Quick Interactive Games
  {
    id: "rock-paper-scissors",
    title: "Rock Paper Scissors",
    description: "Classic hand game versus computer or two players.",
    image: "/images/rock-paper-scissors.svg",
    category: "Quick Games",
  },
  {
    id: "memory-match",
    title: "Memory Match",
    description: "Flip cards to find matching pairs.",
    image: "/images/memory-match.png",
    category: "Quick Games",
  },
  {
    id: "simon-says",
    title: "Simon Says",
    description: "Repeat the color and sound sequence.",
    image: "/images/simon-says.jpeg",
    category: "Quick Games",
  },
  {
    id: "whack-a-mole",
    title: "Whack-a-Mole",
    description: "Click on appearing moles within the time limit.",
    image: "/images/whack-a-mole.jpeg",
    category: "Quick Games",
  },

  // Luck & Trivia Games
  {
    id: "dice-roll",
    title: "Dice Roll",
    description: "Compete in score-based dice rolling rounds.",
    image: "/images/dice-roll.png",
    category: "Luck & Trivia",
  },
  {
    id: "trivia-quiz",
    title: "Trivia Quiz",
    description: "Multiple-choice questions on various topics.",
    image: "/images/trivia-quiz.jpeg",
    category: "Luck & Trivia",
  },
  {
    id: "spin-wheel",
    title: "Spin the Wheel",
    description: "Random prize wheel with animations.",
    image: "/images/spin-wheel.jpg",
    category: "Luck & Trivia",
  },
  {
    id: "coin-toss",
    title: "Coin Toss",
    description: "Heads or tails with smooth animations.",
    image: "/images/coin-toss.jpeg",
    category: "Luck & Trivia",
  },
  {
    id: "higher-lower",
    title: "Higher or Lower",
    description: "Guess if the next number is higher or lower.",
    image: "/images/higher-lower.png",
    category: "Luck & Trivia",
  },
];

// Group games by category
const gamesByCategory = games.reduce((acc, game) => {
  if (!acc[game.category]) {
    acc[game.category] = [];
  }
  acc[game.category].push(game);
  return acc;
}, {} as Record<string, typeof games>);

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Welcome to Mini Game Hub
        </h1>
        <p className="text-muted-foreground">
          Enjoy a collection of classic browser games with modern design. Track
          your scores, customize settings, and have fun!
        </p>
      </div>

      {Object.entries(gamesByCategory).map(([category, categoryGames]) => (
        <div key={category} className="space-y-4">
          <h2 className="text-2xl font-semibold">{category}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categoryGames.map((game) => (
              <GameCard
                key={game.id}
                id={game.id}
                title={game.title}
                description={game.description}
                image={game.image}
              />
            ))}
          </div>
        </div>
      ))}

      <div className="bg-muted p-6 rounded-lg text-center">
        <h2 className="text-xl font-semibold mb-2">🎮 Did you know?</h2>
        <p>
          Try pressing the{" "}
          <kbd className="px-2 py-1 bg-background border rounded">K</kbd> key
          anywhere in the app for a surprise!
        </p>
      </div>
    </div>
  );
}
