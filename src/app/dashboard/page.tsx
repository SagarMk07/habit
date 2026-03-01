'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useHabitStore } from '@/store/useHabitStore'
import { HabitList } from '@/components/habits/HabitList'
import { ConsistencyScore } from '@/components/analytics/ConsistencyScore'
import { calculateConsistencyScore } from '@/services/analytics'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Flame, Target, Trophy, LogOut, LayoutDashboard, Settings, User, Bot, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { ChatAssistant } from '@/components/chat/ChatAssistant'
import { FocusMode } from '@/components/focus/FocusMode'

export default function DashboardPage() {
  const { habits, fetchHabits, loading } = useHabitStore()
  const [user, setUser] = useState<any>(null)
  const supabase = createClient()
  const [isFocusModeOpen, setIsFocusModeOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
        fetchHabits(user.id)
      } else {
        router.push('/auth/login')
      }
    }
    getUser()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  const metrics = calculateConsistencyScore(habits)

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-emerald-500/30">
      <AnimatePresence>
        {isFocusModeOpen && <FocusMode onClose={() => setIsFocusModeOpen(false)} />}
      </AnimatePresence>
      {/* Sidebar / Navigation */}
      <aside className="fixed left-0 top-0 hidden h-full w-64 border-r border-zinc-800 bg-zinc-950 p-6 lg:block z-50">
        <div className="flex h-full flex-col justify-between">
          <div className="space-y-8">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-600 shadow-lg shadow-emerald-950/50 flex items-center justify-center">
                <Target className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-xl font-bold tracking-tighter">HABITOS AI</h1>
            </div>
            
            <nav className="space-y-1">
              {[
                { label: 'Dashboard', icon: LayoutDashboard, active: true },
                { label: 'Habits', icon: Target, active: false },
                { label: 'Analysis', icon: Bot, active: false },
                { label: 'Settings', icon: Settings, active: false },
              ].map((item) => (
                <Button 
                  key={item.label}
                  variant="ghost" 
                  className={`w-full justify-start gap-3 rounded-xl transition-all duration-300 ${
                    item.active 
                    ? 'bg-zinc-900 text-zinc-100 shadow-sm border border-zinc-800' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                  }`}
                >
                  <item.icon className={`h-4 w-4 ${item.active ? 'text-emerald-500' : ''}`} />
                  {item.label}
                </Button>
              ))}
            </nav>
          </div>

          <div className="space-y-4 pt-8 border-t border-zinc-900">
            <div className="flex items-center gap-3 px-2">
              <div className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden">
                <User className="h-5 w-5 text-zinc-500" />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate text-zinc-100">{user?.email?.split('@')[0]}</p>
                <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              onClick={handleSignOut}
              className="w-full justify-start gap-3 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64">
        <div className="p-4 md:p-8 lg:p-12 max-w-7xl mx-auto space-y-12">
          {/* Header */}
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-4">
            <div>
              <motion.h2 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl font-bold tracking-tight text-zinc-100"
              >
                Welcome back, {user?.email?.split('@')[0]}
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="text-zinc-500"
              >
                Here&apos;s your behavioral analysis for today.
              </motion.p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                onClick={() => setIsFocusModeOpen(true)}
                variant="outline" 
                className="border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 rounded-xl"
              >
                <Clock className="h-4 w-4 mr-2" />
                Focus Mode
              </Button>
            </div>
          </header>

          {/* Stats Overview */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ConsistencyScore metrics={metrics} />
            
            <Card className="border-zinc-800 bg-zinc-900/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-zinc-400">Total Streak</CardTitle>
                <Flame className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-zinc-100">{metrics.streak} Days</div>
                <p className="text-xs text-zinc-500 mt-1">+2 from last week</p>
                <div className="mt-8 flex gap-2">
                   {[1, 2, 3, 4, 5, 6, 7].map(i => (
                     <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= metrics.streak ? 'bg-orange-500' : 'bg-zinc-800'}`} />
                   ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-zinc-400">Completion Rate</CardTitle>
                <Target className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-zinc-100">{Math.round(metrics.completionRate)}%</div>
                <p className="text-xs text-zinc-500 mt-1">Average across all habits</p>
                <div className="mt-8 h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${metrics.completionRate}%` }}
                     className="h-full bg-blue-500" 
                   />
                </div>
              </CardContent>
            </Card>

            <Card className="border-zinc-800 bg-zinc-900/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-zinc-400">Time Adherence</CardTitle>
                <Clock className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-zinc-100">{Math.round(metrics.timeAdherence)}%</div>
                <p className="text-xs text-zinc-500 mt-1">Consistency in schedule</p>
                <div className="mt-8 h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${metrics.timeAdherence}%` }}
                     className="h-full bg-purple-500" 
                   />
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Habit Management Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold tracking-tight text-zinc-100">Your Routine</h3>
            </div>
            <HabitList />
          </section>
        </div>
      </main>

      {/* AI Assistant Button / Panel */}
      <ChatAssistant user={user} habits={habits} metrics={metrics} />
    </div>
  )
}
