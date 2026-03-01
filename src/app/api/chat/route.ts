import { openai } from '@/lib/openai'
import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { messages, context } = await request.json()
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return new Response('Unauthorized', { status: 401 })
    }

    const systemPrompt = `
You are HABITOS AI, a behavioral performance analyst and productivity coach. 
Analyze the user's habit data and provide specific, data-backed recommendations. 
Avoid generic motivation. Be supporting but direct and analytical.

User Context:
- Active Habits: ${JSON.stringify(context.habits.map((h: any) => h.title))}
- Consistency Score: ${context.metrics.score}
- Interpretation: ${context.metrics.interpretation}
- Completion Rate: ${context.metrics.completionRate}%
- Streak: ${context.metrics.streak} days
- Time Adherence: ${context.metrics.timeAdherence}%

Instructions:
1. Use the habit data to give contextual coaching.
2. If they are failing a habit, suggest small shifts or habit stacking.
3. If they are succeeding, challenge them to improve time adherence or difficulty.
4. Keep responses structured and professional.
5. Do not use cheesy motivational poster language.
`.trim()

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      temperature: 0.7,
      stream: true,
    })

    // For simplicity in this demo, we'll return a simple stream or standard response
    // But since I'm using openai SDK and want streaming, I should handle it.
    // However, to keep it simple and robust, I'll just return the full response for now or use a basic stream.
    
    // Let's use a non-streaming response for simplicity first to ensure it works
    const fullResponse = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ],
        temperature: 0.7,
      })

    const assistantMessage = fullResponse.choices[0].message.content

    // Save chat history
    await supabase.from('chat_history').insert({
      user_id: user.id,
      role: 'assistant',
      content: assistantMessage,
      context: context
    })

    return NextResponse.json({ role: 'assistant', content: assistantMessage })

  } catch (error: any) {
    console.error('Chat Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
