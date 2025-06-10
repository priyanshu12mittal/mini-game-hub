<div align="center">
  <h1>🎮 Mini Game Hub</h1>
  <p>
    A beautifully crafted collection of 20 browser games — all in one place.<br/>
    Built with <strong>Next.js 15</strong>, <strong>TypeScript</strong>, and <strong>Tailwind CSS</strong>.
  </p>

  <p>
    <img alt="Games Count" src="https://img.shields.io/badge/Games-20-green?style=flat-square" />
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript" />
    <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-cyan?style=flat-square&logo=tailwindcss" />
  </p>
</div>

---

## ✨ Features

- 🎯 20 polished mini-games, organized by category
- 🌓 Light/Dark theme with system detection
- 🔊 Toggleable sound effects
- 🧠 AI opponents for selected games
- 💾 LocalStorage-based score tracking
- 📱 Mobile-responsive UI
- 🎉 Hidden easter egg game (press `K`)
- 🎨 Smooth animations and modern UI

---

## 🧩 Games Included

### 🧠 Logic & Puzzle

- Tic-Tac-Toe
- 2048
- Sudoku
- Minesweeper
- Word Guess
- Hangman

### 🕹️ Arcade

- Snake
- Tetris
- Breakout
- Asteroids
- Flappy Bird

### ⚡ Quick Interactive

- Memory Match
- Simon Says
- Whack-a-Mole
- Rock Paper Scissors

### 🍀 Luck & Trivia

- Trivia Quiz
- Dice Roll
- Coin Toss
- Spin the Wheel
- Higher or Lower

---

## 🚀 Getting Started

```bash
# Clone this repo
git clone https://github.com/yourusername/mini-game-hub.git
cd mini-game-hub

# Install dependencies
npm install

# Start the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to play!

---

## 🧱 Tech Stack

| Category   | Tech                    |
| ---------- | ----------------------- |
| Framework  | Next.js 15 (App Router) |
| Language   | TypeScript              |
| Styling    | Tailwind CSS            |
| UI Library | shadcn/ui               |
| Animations | Framer Motion           |
| Audio      | Web Audio API           |

---

## 📁 Project Structure

```bash
mini-game-hub/
├── app/
│   ├── games/           # Game pages
│   ├── settings/        # Theme/Sound toggles
│   ├── easter-egg/      # Hidden game
│   └── page.tsx         # Home
├── components/
│   ├── ui/              # UI components
│   ├── game-card.tsx
│   ├── theme-provider.tsx
│   └── sound-provider.tsx
├── lib/
│   ├── use-game-state.ts
│   └── utils.ts
```

---

## 🕹️ Controls

| Action      | Key         |
| ----------- | ----------- |
| Move        | Arrow Keys  |
| Select/Jump | Space / Tap |
| Pause/Reset | P / R       |
| Secret Game | Press `K`   |

---

## 📊 Score Tracking

- Saves high scores per game using `localStorage`
- Win/loss data tracked for logic games
- Works offline

---

## 💡 Adding a Game

```bash
1. Create a new file in: app/games/your-game-name/page.tsx
2. Use <GameLayout> to wrap your game
3. Add metadata in app/page.tsx
```

Your game will now appear on the home screen!

---

## 🛠 Development Scripts

```bash
npm run dev     # Start dev server
npm run build   # Build for production
npm run start   # Serve production build
```

---

## 🌍 Deployment

Deploy easily on **[Vercel](https://vercel.com)**:

```bash
vercel --prod
```

---

## 🤝 Contributing

```bash
# Create a new branch
git checkout -b feat/add-new-game

# Commit and push
git commit -m "feat: new game"
git push origin feat/add-new-game
```

Open a pull request — let's build this together!

---

## 📄 License

MIT License.
Feel free to use, fork, or contribute!

---

## 👨‍💻 Author

Made with ❤️ by [Priyanshu Mittal](https://github.com/priyanshu12mittal)

```

```
