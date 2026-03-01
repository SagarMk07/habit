'use client'

import { useHabitStore } from '@/store/useHabitStore'
import { HabitCard } from './HabitCard'
import { Button } from '@/components/ui/button'
import { PlusCircle, Search, Filter } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useState } from 'react'
import { AddHabitDialog } from './AddHabitDialog'
import { motion, AnimatePresence } from 'framer-motion'

export function HabitList() {
  const { habits, loading } = useHabitStore()
  const [search, setSearch] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const filteredHabits = habits.filter(h => 
    h.title.toLowerCase().includes(search.toLowerCase()) ||
    h.category.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 rounded-2xl bg-zinc-900/50 animate-pulse border border-zinc-800" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
          <Input 
            placeholder="Search habits or categories..." 
            className="pl-10 border-zinc-800 bg-zinc-900 focus:border-zinc-700"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button 
            onClick={() => setIsAddDialogOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50"
          >
            <PlusCircle className="h-4 w-4 mr-2" />
            Add Habit
          </Button>
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {filteredHabits.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredHabits.map((habit) => (
              <HabitCard key={habit.id} habit={habit} />
            ))}
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/20"
          >
            <div className="h-12 w-12 rounded-full bg-zinc-900 flex items-center justify-center mb-4">
              <PlusCircle className="h-6 w-6 text-zinc-500" />
            </div>
            <h3 className="text-zinc-100 font-semibold mb-1">No habits found</h3>
            <p className="text-zinc-500 text-sm max-w-xs">
              {search ? "Try searching for something else or clear the search." : "Start your journey by adding your first habit."}
            </p>
            {!search && (
              <Button 
                onClick={() => setIsAddDialogOpen(true)}
                variant="link" 
                className="mt-4 text-emerald-500 hover:text-emerald-400"
              >
                Add your first habit
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AddHabitDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
      />
    </div>
  )
}
