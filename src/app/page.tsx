'use client'

import { motion } from 'framer-motion'
import { Target, ArrowRight, Zap, Shield, Bot, Flame } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'link' // Should be 'next/link'
import { useRouter } from 'next/navigation'
import NextLink from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-emerald-500/30 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-emerald-600/10 blur-[120px] rounded-full" />
        <div className="absolute top-[40%] -right-[10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full" />
      </div>

      <header className="container mx-auto px-6 py-8 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-950/50">
            <Target className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tighter">HABITOS AI</h1>
        </div>
        <div className="flex items-center gap-6">
          <NextLink href="/auth/login" className="text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors">Login</NextLink>
          <Button asChild className="bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-lg shadow-emerald-950/50">
            <NextLink href="/auth/signup">Get Started</NextLink>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-6 pt-24 pb-32 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 text-xs font-bold text-emerald-500 uppercase tracking-widest">
            <Bot className="h-3 w-3" />
            AI-Powered Behavioral Optimization
          </div>
          <h2 className="text-6xl md:text-8xl font-black tracking-tight leading-[0.9] text-white">
            MASTER YOUR <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">CONSISTENCY.</span>
          </h2>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            The intelligent habit tracking platform that analyzes your behavior, 
            detects failure patterns, and provides data-backed AI coaching.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
            <Button size="lg" asChild className="h-14 px-8 bg-zinc-100 text-zinc-900 hover:bg-zinc-200 text-lg font-bold rounded-2xl group transition-all duration-300 shadow-xl">
              <NextLink href="/auth/signup">
                Start Optimization
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </NextLink>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-lg font-bold rounded-2xl transition-all duration-300">
              Watch Demo
            </Button>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-48 text-left max-w-6xl mx-auto">
          {[
            { 
              title: "Consistency Engine", 
              desc: "Dynamic scoring algorithm that evaluates your discipline across 5 dimensions.", 
              icon: Zap,
              color: "text-amber-500" 
            },
            { 
              title: "AI Analysis", 
              desc: "Deep behavioral insights that identify why you miss and how to adapt your routine.", 
              icon: Bot,
              color: "text-emerald-500" 
            },
            { 
              title: "Focus Architecture", 
              desc: "Integrated focus sessions with performance correlation analytics.", 
              icon: Flame,
              color: "text-orange-500" 
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-3xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-sm group hover:border-zinc-700 transition-all duration-500"
            >
              <div className={`h-12 w-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
                <feature.icon className={`h-6 w-6 ${feature.color}`} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-zinc-500 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>

      <footer className="container mx-auto px-6 py-12 border-t border-zinc-900 text-center text-zinc-600 text-sm">
        <p>© 2026 HABITOS AI. Engineered for Peak Performance.</p>
      </footer>
    </div>
  )
}
