'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, X, Send, User, MessageCircle, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { toast } from 'sonner'

interface ChatAssistantProps {
  user: any
  habits: any[]
  metrics: any
}

export function ChatAssistant({ user, habits, metrics }: ChatAssistantProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', content: "Hello! I'm your HABITOS AI behavioral coach. How can I help you optimize your performance today?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMsg = { role: 'user', content: input }
    setMessages([...messages, userMsg])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          context: { habits, metrics }
        })
      })

      const data = await response.json()
      if (data.error) throw new Error(data.error)
      
      setMessages(prev => [...prev, data])
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="fixed bottom-8 right-8 z-[100]">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button 
            onClick={() => setIsOpen(!isOpen)}
            className={`h-14 w-14 rounded-full shadow-2xl transition-all duration-500 ${
              isOpen ? 'bg-zinc-800 rotate-90' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/50'
            }`}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
          </Button>
        </motion.div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-8 z-[100] w-[400px] max-h-[600px] drop-shadow-2xl"
          >
            <Card className="border-zinc-800 bg-zinc-950 text-zinc-100 overflow-hidden border-2 shadow-emerald-950/20 shadow-2xl">
              <CardHeader className="border-b border-zinc-800 bg-zinc-900/50 flex flex-row items-center gap-3 space-y-0 py-4">
                 <div className="h-10 w-10 rounded-xl bg-emerald-600/10 flex items-center justify-center border border-emerald-500/20">
                    <Bot className="h-5 w-5 text-emerald-500" />
                 </div>
                 <div>
                    <CardTitle className="text-lg font-bold tracking-tight">AI Coaching Panel</CardTitle>
                    <div className="flex items-center gap-1.5">
                       <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                       <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-500">Intelligent Assistant</span>
                    </div>
                 </div>
              </CardHeader>
              
              <CardContent className="p-0">
                <ScrollArea className="h-[400px] p-6" viewportRef={scrollRef}>
                  <div className="space-y-6">
                    {messages.map((m, i) => (
                      <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                           <div className={`h-8 w-8 shrink-0 rounded-lg flex items-center justify-center border ${
                             m.role === 'user' ? 'bg-zinc-800 border-zinc-700' : 'bg-emerald-600/10 border-emerald-500/20'
                           }`}>
                             {m.role === 'user' ? <User className="h-4 w-4 text-zinc-400" /> : <Bot className="h-4 w-4 text-emerald-500" />}
                           </div>
                           <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                             m.role === 'user' ? 'bg-zinc-900 text-zinc-100 border border-zinc-800' : 'bg-zinc-900/50 text-zinc-300 border border-zinc-800 shadow-sm'
                           }`}>
                             {m.content}
                           </div>
                        </div>
                      </div>
                    ))}
                    {loading && (
                      <div className="flex justify-start">
                        <div className="flex gap-3">
                           <div className="h-8 w-8 rounded-lg bg-emerald-600/10 flex items-center justify-center border border-emerald-500/20">
                             <Bot className="h-4 w-4 text-emerald-500" />
                           </div>
                           <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                             <MoreHorizontal className="h-4 w-4 animate-bounce text-zinc-500" />
                           </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>

              <CardFooter className="p-4 border-t border-zinc-800 bg-zinc-900/20">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                  className="relative flex-1 group"
                >
                  <Input 
                    placeholder="Ask about your routine..." 
                    className="pr-12 border-zinc-800 bg-zinc-900 focus:ring-zinc-700 h-11 rounded-xl"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={loading}
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    disabled={loading || !input.trim()}
                    className="absolute right-1 top-1 h-9 w-9 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-lg"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
