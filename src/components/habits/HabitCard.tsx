'use client'

import { Habit } from '@/types'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle2, Circle, Flame, TrendingUp, Clock, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useHabitStore } from '@/store/useHabitStore'
import { format, isToday } from 'date-fns'
import { Badge } from '@/components/ui/badge'

interface HabitCardProps {
  habit: Habit
}

export function HabitCard({ habit }: HabitCardProps) {
  const { logHabit } = useHabitStore()
  const [isHovered, setIsHovered] = useState(false)

  const todayLog = habit.habit_logs?.find((log) => isToday(new Date(log.date)))
  const isCompletedToday = todayLog?.completed ?? false

  const handleToggle = async () => {
    await logHabit({
      habit_id: habit.id,
      user_id: habit.user_id,
      date: new Date().toISOString().split('T')[0],
      completed: !isCompletedToday,
      completion_time: !isCompletedToday ? new Date().toISOString() : undefined,
    } as any)
  }

  const streak = calculateStreak(habit.habit_logs || [])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative"
    >
      <Card className={`overflow-hidden border-zinc-800 bg-zinc-900/50 transition-all duration-300 ${isHovered ? 'border-zinc-700 bg-zinc-900 shadow-lg shadow-zinc-950/50' : ''}`}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-zinc-100">{habit.title}</h3>
                <Badge variant="outline" className="border-zinc-800 bg-zinc-950 text-[10px] uppercase text-zinc-400">
                  {habit.category}
                </Badge>
              </div>
              <p className="text-sm text-zinc-500 line-clamp-1">{habit.description || 'No description'}</p>
            </div>
            
            <motion.div whileTap={{ scale: 0.9 }}>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleToggle}
                className={`h-12 w-12 rounded-full transition-all duration-500 ${
                  isCompletedToday 
                    ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 hover:text-emerald-400' 
                    : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700 hover:text-zinc-300'
                }`}
              >
                {isCompletedToday ? <CheckCircle2 className="h-7 w-7" /> : <Circle className="h-7 w-7" />}
              </Button>
            </motion.div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-zinc-800/50 pt-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-orange-500">
                <Flame className={`h-4 w-4 ${streak > 0 ? 'animate-pulse' : 'text-zinc-600'}`} />
                <span className="text-sm font-bold">{streak}</span>
              </div>
              <div className="flex items-center gap-1.5 text-zinc-500">
                <Clock className="h-4 w-4" />
                <span className="text-xs">{habit.preferred_time || 'Any time'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="h-1.5 w-24 rounded-full bg-zinc-800 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${calculateCompletionRate(habit.habit_logs || [])}%` }}
                  className="h-full bg-emerald-500" 
                />
              </div>
              <span className="text-[10px] font-medium text-zinc-500">
                {Math.round(calculateCompletionRate(habit.habit_logs || []))}%
              </span>
            </div>
          </div>
        </CardContent>
        
        {isCompletedToday && (
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            className="absolute bottom-0 left-0 h-[2px] bg-emerald-500"
          />
        )}
      </Card>
    </motion.div>
  )
}

function calculateStreak(logs: any[]) {
  if (!logs.length) return 0
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  let streak = 0
  const today = new Date().toISOString().split('T')[0]
  
  // Check if completed today or yesterday
  const lastLogDate = sortedLogs[0].date
  const diff = Math.floor((new Date(today).getTime() - new Date(lastLogDate).getTime()) / (1000 * 60 * 60 * 24))
  
  if (diff > 1) return 0
  
  for (let i = 0; i < sortedLogs.length; i++) {
    if (sortedLogs[i].completed) streak++
    else break
  }
  return streak
}

function calculateCompletionRate(logs: any[]) {
  if (!logs.length) return 0
  const completed = logs.filter(l => l.completed).length
  return (completed / logs.length) * 100
}
