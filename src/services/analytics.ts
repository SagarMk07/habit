import { Habit, HabitLog } from '@/types'
import { differenceInDays, isToday, isYesterday, subDays } from 'date-fns'

export interface ConsistencyMetrics {
  score: number
  interpretation: string
  improvementPriorities: string[]
  streak: number
  completionRate: number
  timeAdherence: number
}

export function calculateConsistencyScore(habits: Habit[]): ConsistencyMetrics {
  if (!habits.length) {
    return {
      score: 0,
      interpretation: "Start tracking habits to see your consistency score.",
      improvementPriorities: ["Add your first habit", "Complete a habit today"],
      streak: 0,
      completionRate: 0,
      timeAdherence: 0
    }
  }

  let totalWeight = 0
  let weightedScore = 0

  const allLogs = habits.flatMap(h => h.habit_logs || [])
  const completionRate = calculateTotalCompletionRate(allLogs)
  const currentStreak = calculateGlobalStreak(habits)
  const longestStreak = calculateGlobalLongestStreak(habits)
  const missFrequency = calculateMissFrequency(habits)
  const timeAdherence = calculateTimeAdherence(habits)

  // Scoring Weights
  // Completion rate (40%) - Score: rate (0-100)
  weightedScore += completionRate * 0.4
  
  // Current streak (20%) - Score: min(streak * 5, 100)
  weightedScore += Math.min(currentStreak * 5, 100) * 0.2
  
  // Longest streak (10%) - Score: min(longestStreak * 2, 100)
  weightedScore += Math.min(longestStreak * 2, 100) * 0.1
  
  // Miss frequency (15%) - Score: max(100 - missCount * 10, 0)
  weightedScore += Math.max(100 - missFrequency * 10, 0) * 0.15
  
  // Time adherence (15%) - Score: adherence (0-100)
  weightedScore += timeAdherence * 0.15

  const score = Math.round(weightedScore)

  let interpretation = ""
  const priorities: string[] = []

  if (score >= 90) {
    interpretation = "Elite consistency. You have mastered your behavioral patterns."
    priorities.push("Maintain current discipline")
    priorities.push("Consider increasing habit difficulty")
  } else if (score >= 75) {
    interpretation = "High consistency. Strong discipline with minor irregularities."
    priorities.push("Focus on time adherence")
    priorities.push("Eliminate occasional weekend drop-offs")
  } else if (score >= 50) {
    interpretation = "Moderate consistency. You are building a solid foundation."
    priorities.push("Improve streak durability")
    priorities.push("Be more consistent with completion times")
  } else {
    interpretation = "Low consistency. Behavioral patterns are still developing."
    priorities.push("Focus on completing one habit daily")
    priorities.push("Reduce missed days frequency")
  }

  return {
    score,
    interpretation,
    improvementPriorities: priorities,
    streak: currentStreak,
    completionRate,
    timeAdherence
  }
}

function calculateTotalCompletionRate(logs: HabitLog[]) {
  if (!logs.length) return 0
  const completed = logs.filter(l => l.completed).length
  return (completed / logs.length) * 100
}

function calculateGlobalStreak(habits: Habit[]) {
  // Simplistic global streak: active streaks across all habits
  const streaks = habits.map(h => {
    const logs = [...(h.habit_logs || [])].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    if (!logs.length) return 0
    const today = new Date().toISOString().split('T')[0]
    const lastLogDate = logs[0].date
    const diff = differenceInDays(new Date(today), new Date(lastLogDate))
    if (diff > 1) return 0
    
    let streak = 0
    for (const log of logs) {
      if (log.completed) streak++
      else break
    }
    return streak
  })
  return Math.max(...streaks, 0)
}

function calculateGlobalLongestStreak(habits: Habit[]) {
  return 0 // Placeholder for brevity, in real app track this in DB
}

function calculateMissFrequency(habits: Habit[]) {
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i).toISOString().split('T')[0])
  let missCount = 0
  habits.forEach(h => {
    last7Days.forEach(date => {
      const log = h.habit_logs?.find(l => l.date === date)
      if (!log || !log.completed) missCount++
    })
  })
  return missCount
}

function calculateTimeAdherence(habits: Habit[]) {
  let totalLogs = 0
  let adherentLogs = 0
  habits.forEach(h => {
    if (!h.preferred_time) return
    const logs = h.habit_logs?.filter(l => l.completed && l.completion_time) || []
    logs.forEach(l => {
      totalLogs++
      const completionDate = new Date(l.completion_time!)
      const preferredTimeStr = h.preferred_time!
      const [pHour, pMin] = preferredTimeStr.split(':').map(Number)
      
      const prefDate = new Date(completionDate)
      prefDate.setHours(pHour, pMin, 0, 0)
      
      const diffMinutes = Math.abs(differenceInDays(completionDate, prefDate) * 1440 + (completionDate.getTime() - prefDate.getTime()) / 60000)
      if (diffMinutes <= 30) adherentLogs++
    })
  })
  return totalLogs > 0 ? (adherentLogs / totalLogs) * 100 : 100
}
