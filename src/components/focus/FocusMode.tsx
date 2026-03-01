'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw, X, Target, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useHabitStore } from '@/store/useHabitStore'
import { createClient } from '@/utils/supabase/client'
import { toast } from 'sonner'

interface FocusModeProps {
  onClose: () => void
}

export function FocusMode({ onClose }: FocusModeProps) {
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isActive, setIsActive] = useState(false)
  const [selectedHabitId, setSelectedHabitId] = useState<string | undefined>()
  const { habits } = useHabitStore()
  const supabase = createClient()
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      handleComplete()
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [isActive, timeLeft])

  const toggleTimer = () => setIsActive(!isActive)
  const resetTimer = () => {
    setIsActive(false)
    setTimeLeft(25 * 60)
  }

  const handleComplete = async () => {
    setIsActive(false)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    try {
      await supabase.from('focus_sessions').insert({
        user_id: user.id,
        habit_id: selectedHabitId,
        duration_minutes: 25,
        status: 'completed',
        started_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        ended_at: new Date().toISOString()
      })
      toast.success('Focus session completed and logged!')
    } catch (error: any) {
      toast.error('Failed to log session: ' + error.message)
    }
  }

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-zinc-950/90 backdrop-blur-xl p-4"
    >
      <div className="absolute top-8 right-8">
        <Button variant="ghost" onClick={onClose} className="h-12 w-12 rounded-full text-zinc-500 hover:text-white">
          <X className="h-8 w-8" />
        </Button>
      </div>

      <Card className="w-full max-w-xl border-zinc-800 bg-zinc-900 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-zinc-800">
           <motion.div 
             className="h-full bg-emerald-500" 
             initial={{ width: '100%' }}
             animate={{ width: `${(timeLeft / (25 * 60)) * 100}%` }}
           />
        </div>

        <CardHeader className="text-center pt-12">
          <CardTitle className="text-sm uppercase tracking-widest text-zinc-500 font-bold mb-2">Focus Mode</CardTitle>
          <div className="flex justify-center mb-6">
            <Select value={selectedHabitId} onValueChange={setSelectedHabitId}>
              <SelectTrigger className="w-64 border-zinc-800 bg-zinc-950 text-zinc-100 h-12 rounded-xl">
                <SelectValue placeholder="Link to a habit..." />
              </SelectTrigger>
              <SelectContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
                {habits.map((h) => (
                  <SelectItem key={h.id} value={h.id}>{h.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col items-center justify-center py-12">
          <motion.div 
            className="text-[120px] font-black tabular-nums tracking-tighter text-zinc-100"
            animate={isActive ? { scale: [1, 1.02, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </motion.div>
          
          <div className="flex items-center gap-6 mt-12">
            <Button 
              onClick={resetTimer}
              variant="outline" 
              size="icon" 
              className="h-14 w-14 rounded-full border-zinc-800 hover:bg-zinc-800 text-zinc-400"
            >
              <RotateCcw className="h-6 w-6" />
            </Button>
            
            <Button 
              onClick={toggleTimer}
              className={`h-24 w-24 rounded-full shadow-2xl transition-all duration-500 ${
                isActive 
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-white' 
                  : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-950/50'
              }`}
            >
              {isActive ? <Pause className="h-10 w-10 fill-current" /> : <Play className="h-10 w-10 fill-current ml-1" />}
            </Button>
            
            <Button 
              onClick={handleComplete}
              variant="outline" 
              size="icon" 
              className="h-14 w-14 rounded-full border-zinc-800 hover:bg-zinc-800 text-zinc-400"
            >
              <Save className="h-6 w-6" />
            </Button>
          </div>
        </CardContent>
        
        <CardFooter className="justify-center pb-12">
           <p className="text-zinc-500 text-xs">Deep focus is the ultimate leverage for consistency.</p>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
