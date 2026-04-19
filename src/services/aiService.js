import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)

export async function generateSummary({ type, context, onChunk }) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
  const prompt = buildPrompt(type, context)

  const result = await model.generateContentStream(prompt)

  let full = ''
  for await (const chunk of result.stream) {
    const text = chunk.text()
    if (text) {
      full += text
      if (onChunk) onChunk(full)
    }
  }

  return full
}

function buildPrompt(type, ctx) {
  // ── Batch Summary ─────────────────────────────────────────────────────────
  if (type === 'batch') {
    const studentLines = (ctx.students || [])
      .map((s) =>
        `• ${s.name}: Attendance ${s.attendancePct}%` +
        (s.footwork    != null ? `, Footwork ${s.footwork}/5`       : '') +
        (s.expressions != null ? `, Expressions ${s.expressions}/5` : '') +
        (s.postures    != null ? `, Postures ${s.postures}/5`       : '')
      )
      .join('\n')

    const top = ctx.topPerformers?.length
      ? `Top performers (80%+ attendance): ${ctx.topPerformers.join(', ')}`
      : ''
    const low = ctx.needsAttention?.length
      ? `Students needing encouragement (< 60% attendance): ${ctx.needsAttention.join(', ')}`
      : ''

    return `You are a warm, encouraging dance teacher at Dhaara Arts Collective writing a monthly progress update for parents.

Batch: ${ctx.batchName}
Month: ${ctx.month}
Total students: ${ctx.totalStudents}
Average attendance: ${ctx.avgAttendance}%
${top}
${low}

Individual progress:
${studentLines}

Write a WhatsApp-friendly batch progress message (~150 words). Keep the tone celebratory and warm. Mention overall attendance, highlight student effort, note any areas the group is working on, and end with an encouraging note for the coming month. Do not list every student individually — speak about the group. Use simple language suitable for parents.`
  }

  // ── Student Report ────────────────────────────────────────────────────────
  if (type === 'student') {
    return `You are a caring dance teacher at Dhaara Arts Collective writing a personal progress note for a student's parents.

Student: ${ctx.name}
Month: ${ctx.month}
Attendance: ${ctx.attendancePct}%
Footwork rating: ${ctx.footwork ?? 'N/A'}/5
Expressions rating: ${ctx.expressions ?? 'N/A'}/5
Postures rating: ${ctx.postures ?? 'N/A'}/5
Teacher notes: ${ctx.notes || 'None'}

Write a warm, personal WhatsApp message (~100 words) for the parents. Mention one or two specific strengths, one area to focus on, and close with an encouraging note. Be supportive and constructive. Use the student's first name.`
  }

  // ── Faculty Report ────────────────────────────────────────────────────────
  if (type === 'faculty') {
    const batchLines = (ctx.batches || [])
      .map((b) =>
        `• ${b.name} (${b.timing || ''}): ${b.studentCount} students, ` +
        `${b.avgAttendance}% avg attendance` +
        (b.avgFootwork    != null ? `, Footwork avg ${b.avgFootwork}/5`       : '') +
        (b.avgExpressions != null ? `, Expressions avg ${b.avgExpressions}/5` : '') +
        (b.avgPostures    != null ? `, Postures avg ${b.avgPostures}/5`       : '')
      )
      .join('\n')

    const top = ctx.topPerformers?.length
      ? ctx.topPerformers.map((s) => `${s.name} (${s.attendance}%)`).join(', ')
      : 'None'
    const low = ctx.needsAttention?.length
      ? ctx.needsAttention.map((s) => `${s.name} (${s.attendance}%)`).join(', ')
      : 'None'

    return `You are writing an internal monthly review for Dhaara Arts Collective faculty.

Month: ${ctx.month}
Total active students: ${ctx.totalStudents}
Overall average attendance: ${ctx.avgAttendance}%

Per-batch breakdown:
${batchLines || 'No batch data available'}

Top performers this month: ${top}
Students needing follow-up (< 60% attendance): ${low}

Write a professional faculty review (~200 words) covering:
1. Overall performance snapshot for the month
2. Which batches or skill areas went well
3. Areas and specific students that need attention next month
4. 2–3 concrete suggestions for teaching focus or exercises next month

Keep the tone reflective, practical, and motivating for self-improvement. This is for internal faculty use only.`
  }

  return 'Please provide a summary of the dance class data provided.'
}
