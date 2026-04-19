import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import Anthropic from '@anthropic-ai/sdk'

const app = express()
const port = process.env.PORT || 4000
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }))
app.use(express.json())

app.post('/api/ai/summary', async (req, res) => {
  const { type, context } = req.body
  if (!type || !context) {
    return res.status(400).json({ error: 'Missing type or context' })
  }

  const prompt = buildPrompt(type, context)

  try {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Transfer-Encoding', 'chunked')
    res.setHeader('X-Content-Type-Options', 'nosniff')

    const stream = client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta?.type === 'text_delta' &&
        event.delta?.text
      ) {
        res.write(event.delta.text)
      }
    }

    res.end()
  } catch (err) {
    console.error('Claude API error:', err.message)
    if (!res.headersSent) {
      res.status(500).json({ error: 'AI generation failed' })
    } else {
      res.end()
    }
  }
})

function buildPrompt(type, ctx) {
  if (type === 'batch') {
    const studentList = (ctx.students || [])
      .map(
        (s) =>
          `- ${s.name}: Attendance ${s.attendancePct}%, Footwork avg ${s.footwork ?? 'N/A'}/5, Expressions avg ${s.expressions ?? 'N/A'}/5, Postures avg ${s.postures ?? 'N/A'}/5`
      )
      .join('\n')

    return `You are a warm and encouraging dance teacher writing a progress summary for parents.

Batch: ${ctx.batchName}
Month: ${ctx.month}
Number of students: ${ctx.students?.length || 0}

Student performance:
${studentList}

Please write a WhatsApp-friendly batch progress summary (about 150 words). The tone should be warm, encouraging, and celebratory. Highlight overall attendance, any areas of improvement, and give a positive outlook for the next month. End with a motivational note for the students.`
  }

  if (type === 'student') {
    return `You are a caring dance teacher writing a personal progress report for a student's parents.

Student: ${ctx.name}
Month: ${ctx.month}
Attendance: ${ctx.attendancePct}%
Footwork rating: ${ctx.footwork ?? 'N/A'}/5
Expressions rating: ${ctx.expressions ?? 'N/A'}/5
Postures rating: ${ctx.postures ?? 'N/A'}/5
Teacher notes: ${ctx.notes || 'None'}

Please write a warm, personal progress note (about 100 words) suitable for WhatsApp. Be constructive and encouraging. Mention specific strengths and one area to focus on. Keep it positive and supportive.`
  }

  if (type === 'faculty') {
    return `You are a senior dance faculty member writing an internal monthly review.

Month: ${ctx.month}
Overall attendance across all students: ${ctx.avgAttendance}%

Please write a professional faculty report (about 200 words) covering:
1. What went well this month
2. Areas that need more focus
3. Suggested exercises or techniques to incorporate next month
4. Overall assessment of the month

Keep the tone professional yet motivating for self-reflection.`
  }

  return 'Please provide a summary of the dance class data provided.'
}

app.listen(port, () => {
  console.log(`Nritya AI server running on http://localhost:${port}`)
})
