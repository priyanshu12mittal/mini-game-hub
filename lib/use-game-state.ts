"use client"

import { useEffect, useState } from "react"

export interface GameStats {
  wins: number
  losses: number
  gamesPlayed: number
  bestScore?: number
}

interface GameState {
  [gameId: string]: GameStats
}

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>({})

  useEffect(() => {
    // Load game state from localStorage
    const savedState = localStorage.getItem("gameState")
    if (savedState) {
      try {
        setGameState(JSON.parse(savedState))
      } catch (e) {
        console.error("Failed to parse game state:", e)
      }
    }
  }, [])

  const saveGameState = (newState: GameState) => {
    setGameState(newState)
    localStorage.setItem("gameState", JSON.stringify(newState))
  }

  const getGameStats = (gameId: string): GameStats => {
    return (
      gameState[gameId] || {
        wins: 0,
        losses: 0,
        gamesPlayed: 0,
      }
    )
  }

  const updateGameStats = (gameId: string, update: Partial<GameStats>) => {
    const currentStats = getGameStats(gameId)
    const newStats = { ...currentStats, ...update }

    saveGameState({
      ...gameState,
      [gameId]: newStats,
    })

    return newStats
  }

  const recordWin = (gameId: string, score?: number) => {
    const currentStats = getGameStats(gameId)
    const update: Partial<GameStats> = {
      wins: currentStats.wins + 1,
      gamesPlayed: currentStats.gamesPlayed + 1,
    }

    if (score !== undefined) {
      update.bestScore = Math.max(score, currentStats.bestScore || 0)
    }

    return updateGameStats(gameId, update)
  }

  const recordLoss = (gameId: string, score?: number) => {
    const currentStats = getGameStats(gameId)
    const update: Partial<GameStats> = {
      losses: currentStats.losses + 1,
      gamesPlayed: currentStats.gamesPlayed + 1,
    }

    if (score !== undefined && currentStats.bestScore !== undefined) {
      update.bestScore = Math.max(score, currentStats.bestScore)
    }

    return updateGameStats(gameId, update)
  }

  const resetStats = (gameId: string) => {
    return updateGameStats(gameId, {
      wins: 0,
      losses: 0,
      gamesPlayed: 0,
      bestScore: undefined,
    })
  }

  return {
    getGameStats,
    updateGameStats,
    recordWin,
    recordLoss,
    resetStats,
  }
}
