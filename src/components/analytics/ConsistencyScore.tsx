'use client'

import { motion } from 'framer-motion'
import { ConsistencyMetrics } from '@/services/analytics'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, Info, TrendingUp } from 'lucide-react'

interface ConsistencyScoreProps {
  metrics: ConsistencyMetrics
}

export function ConsistencyScore({ metrics }: ConsistencyScoreProps) {
  const { score, interpretation, improvementPriorities } = metrics

  const circleLength = 2 * Math.PI * 45
  const strokeDashoffset = circleLength - (circleLength * score) / 100

  return (
    <Card className="border-zinc-800 bg-zinc-900/50 overflow-hidden group">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-zinc-400">Consistency Score</CardTitle>
        <TrendingUp className="h-4 w-4 text-emerald-500" />
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative h-32 w-32">
            <svg className="h-full w-full -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="45"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="10"
                className="text-zinc-800"
              />
              <motion.circle
                cx="64"
                cy="64"
                r="45"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="10"
                strokeDasharray={circleLength}
                initial={{ strokeDashoffset: circleLength }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="text-emerald-500"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-3xl font-bold text-zinc-100"
              >
                {score}
              </motion.span>
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">Out of 100</span>
            </div>
          </div>
          
          <div className="mt-6 space-y-3 w-full">
            <div className="p-3 rounded-xl bg-zinc-800/50 border border-zinc-800">
              <div className="flex gap-2 items-start">
                <Info className="h-4 w-4 text-zinc-400 mt-0.5" />
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {interpretation}
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Improvement Priority</p>
              {improvementPriorities.map((priority, i) => (
                <div key={i} className="flex items-center gap-2 group/item">
                  <div className="h-1 w-1 rounded-full bg-emerald-500/50 group-hover/item:bg-emerald-500 transition-colors" />
                  <span className="text-xs text-zinc-400 group-hover/item:text-zinc-200 transition-colors">{priority}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
