'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useHabitStore } from '@/store/useHabitStore'
import { createClient } from '@/utils/supabase/client'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { HabitCategory, HabitDifficulty, HabitFrequency, HabitPriority } from '@/types'

interface AddHabitDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddHabitDialog({ open, onOpenChange }: AddHabitDialogProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<HabitCategory>('Productivity')
  const [frequency, setFrequency] = useState<HabitFrequency>('daily')
  const [difficulty, setDifficulty] = useState<HabitDifficulty>('medium')
  const [priority, setPriority] = useState<HabitPriority>('medium')
  const [preferredTime, setPreferredTime] = useState('08:00')
  const [loading, setLoading] = useState(false)
  const { addHabit } = useHabitStore()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      toast.error('You must be logged in to add a habit')
      setLoading(false)
      return
    }

    try {
      await addHabit({
        user_id: user.id,
        title,
        description,
        category,
        frequency,
        difficulty,
        priority,
        preferred_time: preferredTime,
        is_active: true,
        start_date: new Date().toISOString().split('T')[0],
        reminder_enabled: false,
      } as any)
      
      toast.success('Habit added successfully!')
      onOpenChange(false)
      resetForm()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setCategory('Productivity')
    setFrequency('daily')
    setDifficulty('medium')
    setPriority('medium')
    setPreferredTime('08:00')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold tracking-tight">Create New Habit</DialogTitle>
          <DialogDescription className="text-zinc-500">
            Define your behavior and start tracking your consistency.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4 col-span-2">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-zinc-400">Habit Title</Label>
                <Input 
                  id="title" 
                  placeholder="e.g. Morning Meditation" 
                  className="border-zinc-800 bg-zinc-900 focus:border-zinc-700 h-11"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="text-zinc-400">Description (Optional)</Label>
                <Input 
                  id="description" 
                  placeholder="Why is this habit important?" 
                  className="border-zinc-800 bg-zinc-900 focus:border-zinc-700 h-11"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-400">Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as HabitCategory)}>
                <SelectTrigger className="border-zinc-800 bg-zinc-900 h-11">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
                  <SelectItem value="Health">Health</SelectItem>
                  <SelectItem value="Productivity">Productivity</SelectItem>
                  <SelectItem value="Learning">Learning</SelectItem>
                  <SelectItem value="Mindfulness">Mindfulness</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-400">Frequency</Label>
              <Select value={frequency} onValueChange={(v) => setFrequency(v as HabitFrequency)}>
                <SelectTrigger className="border-zinc-800 bg-zinc-900 h-11">
                  <SelectValue placeholder="Frequency" />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-400">Difficulty</Label>
              <Select value={difficulty} onValueChange={(v) => setDifficulty(v as HabitDifficulty)}>
                <SelectTrigger className="border-zinc-800 bg-zinc-900 h-11">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-400">Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as HabitPriority)}>
                <SelectTrigger className="border-zinc-800 bg-zinc-900 h-11">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="border-zinc-800 bg-zinc-900 text-zinc-100">
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time" className="text-zinc-400">Preferred Time</Label>
              <Input 
                id="time" 
                type="time" 
                className="border-zinc-800 bg-zinc-900 focus:border-zinc-700 h-11"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter className="pt-4 flex flex-col sm:flex-row gap-3 border-t border-zinc-800">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => onOpenChange(false)}
              className="text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 h-11 flex-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-500 text-white h-11 flex-1 shadow-lg shadow-emerald-950/50"
            >
              {loading ? 'Creating...' : 'Create Habit'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
