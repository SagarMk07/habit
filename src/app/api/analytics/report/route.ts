import { openai } from '@/lib/openai'
import { createClient } from '@/utils/supabase/server'
import { calculateConsistencyScore } from '@/services/analytics'
import { NextResponse } from 'next/server'
import { Habit } from '@/types'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return new Response('Unauthorized', { status: 401 })

    // Fetch user habit data for the last 30 days
    const { data: habits, error } = await supabase
      .from('habits')
      .select('*, habit_logs(*)')
      .eq('user_id', user.id)

    if (error) throw error

    const metrics = calculateConsistencyScore(habits as unknown as Habit[])

    const systemPrompt = `
You are a senior behavioral performance analyst.
Analyze the user's habit data and generate a Weekly Behavioral Optimization Report.

User Data:
- Total Habits: ${habits.length}
- Consistency Score: ${metrics.score}
- Completion Rate: ${metrics.completionRate}%
- Streak: ${metrics.streak}
- Time Adherence: ${metrics.timeAdherence}%

Structure your report in JSON format with the following fields:
- summary: A 2-3 sentence overview of the week.
- strongest_habit: The habit with the highest completion rate.
- weakest_habit: The habit with the lowest completion rate or most misses.
- risk_prediction: Potential bottlenecks or triggers for failure.
- strategy: 3 actionable steps to improve consistency.

Avoid generic advice. Be specific and analytical.
`.trim()

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'system', content: systemPrompt }],
      response_format: { type: 'json_object' }
    })

    const reportContent = JSON.parse(response.choices[0].message.content!)

    // Save report to DB
    const { data: savedReport, error: saveError } = await supabase
      .from('ai_reports')
      .insert({
        user_id: user.id,
        type: 'weekly',
        content: reportContent
      })
      .select()
      .single()

    if (saveError) throw saveError

    return NextResponse.json(savedReport)

  } catch (error: unknown) {
    const err = error as Error
    console.error('Report Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
