/**
 * Dhaara Arts Collective — Seed Script
 * Run from project root: node scripts/seed.js
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

// ── Load .env manually ────────────────────────────────────────────────────────
const __dirname = dirname(fileURLToPath(import.meta.url))
const envRaw = readFileSync(resolve(__dirname, '../.env'), 'utf8')
const env = Object.fromEntries(
  envRaw.split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => {
      const idx = l.indexOf('=')
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()]
    })
)

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Deterministic absent check — ~20% absence, same result every run */
function isAbsent(studentIdx, dateIdx) {
  return ((studentIdx * 7 + dateIdx * 13) % 10) < 2
}

/** Deterministic rating 3–5 per student/date/field */
function rating(studentIdx, dateIdx, field) {
  const fieldSeed = { footwork: 3, expressions: 5, postures: 7 }
  return 3 + ((studentIdx * fieldSeed[field] + dateIdx * 11) % 3)
}

/** Random integer between min and max inclusive */
function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** All Mon+Wed dates in range */
function weekdayDates(start, end) {
  const dates = []
  const cur = new Date(start)
  while (cur <= end) {
    const d = cur.getDay()
    if (d === 1 || d === 3) dates.push(cur.toISOString().slice(0, 10))
    cur.setDate(cur.getDate() + 1)
  }
  return dates
}

/** All Sat+Sun dates in range */
function weekendDates(start, end) {
  const dates = []
  const cur = new Date(start)
  while (cur <= end) {
    const d = cur.getDay()
    if (d === 0 || d === 6) dates.push(cur.toISOString().slice(0, 10))
    cur.setDate(cur.getDate() + 1)
  }
  return dates
}

// ── Static data ───────────────────────────────────────────────────────────────

const BATCHES = [
  { name: 'Weekday 4.30pm', timing: 'Mon & Wed 4:30–5:30 PM', type: 'weekday' },
  { name: 'Weekday 5.30pm', timing: 'Mon & Wed 5:30–6:30 PM', type: 'weekday' },
  { name: 'Weekend Kids',   timing: 'Sat & Sun 9:00–10:00 AM', type: 'weekend' },
  { name: 'Weekend Adults', timing: 'Sat & Sun 10:30–11:30 AM', type: 'weekend' },
]

// batch index 0–3, first 9 active, last 2 inactive
const STUDENTS = [
  // ── Weekday 4.30pm ──────────────────────────────────────────────────────────
  { b: 0, name: 'Aarav Sharma',     parent: 'Rajesh Sharma',       phone: '9845012301', email: 'aarav.sharma@gmail.com',      joined: '2025-01-12', active: true  },
  { b: 0, name: 'Diya Patel',       parent: 'Sunil Patel',         phone: '9741023412', email: 'diya.patel@yahoo.com',         joined: '2025-03-03', active: true  },
  { b: 0, name: 'Rohan Mehta',      parent: 'Amit Mehta',          phone: '9632034523', email: 'rohan.mehta@gmail.com',        joined: '2025-06-22', active: true  },
  { b: 0, name: 'Ananya Singh',     parent: 'Vikram Singh',        phone: '9523045634', email: null,                           joined: '2024-08-08', active: true  },
  { b: 0, name: 'Kabir Nair',       parent: 'Suresh Nair',         phone: '9414056745', email: 'kabir.nair@gmail.com',         joined: '2024-11-15', active: true  },
  { b: 0, name: 'Ishaan Joshi',     parent: 'Prashant Joshi',      phone: '9305067856', email: null,                           joined: '2025-04-01', active: true  },
  { b: 0, name: 'Priya Reddy',      parent: 'Venkat Reddy',        phone: '9196078967', email: 'priya.reddy@yahoo.com',        joined: '2025-07-17', active: true  },
  { b: 0, name: 'Arjun Gupta',      parent: 'Deepak Gupta',        phone: '9087089078', email: null,                           joined: '2025-02-05', active: true  },
  { b: 0, name: 'Shreya Iyer',      parent: 'Mohan Iyer',          phone: '8978090189', email: null,                           joined: '2024-09-20', active: true  },
  { b: 0, name: 'Meera Pillai',     parent: 'Rajan Pillai',        phone: '8869001290', email: null,                           joined: '2024-05-14', active: false },
  { b: 0, name: 'Karan Tiwari',     parent: 'Sudhir Tiwari',       phone: '8750012301', email: null,                           joined: '2024-10-30', active: false },

  // ── Weekday 5.30pm ──────────────────────────────────────────────────────────
  { b: 1, name: 'Aisha Khan',       parent: 'Farhan Khan',         phone: '9812034501', email: 'aisha.khan@gmail.com',         joined: '2025-01-07', active: true  },
  { b: 1, name: 'Vivek Bose',       parent: 'Subhash Bose',        phone: '9703045612', email: null,                           joined: '2025-04-14', active: true  },
  { b: 1, name: 'Tanvi Desai',      parent: 'Nilesh Desai',        phone: '9594056723', email: 'tanvi.desai@gmail.com',        joined: '2025-08-29', active: true  },
  { b: 1, name: 'Ritik Rao',        parent: 'Shankar Rao',         phone: '9485067834', email: null,                           joined: '2024-06-11', active: true  },
  { b: 1, name: 'Pooja Chandra',    parent: 'Ashok Chandra',       phone: '9376078945', email: 'pooja.chandra@gmail.com',      joined: '2024-12-03', active: true  },
  { b: 1, name: 'Neil Kapoor',      parent: 'Sanjay Kapoor',       phone: '9267089056', email: null,                           joined: '2025-03-19', active: true  },
  { b: 1, name: 'Myra Sinha',       parent: 'Rahul Sinha',         phone: '9158090167', email: 'myra.sinha@yahoo.com',         joined: '2025-10-25', active: true  },
  { b: 1, name: 'Dev Malhotra',     parent: 'Anil Malhotra',       phone: '9049001278', email: null,                           joined: '2025-02-08', active: true  },
  { b: 1, name: 'Sanya Verma',      parent: 'Suresh Verma',        phone: '8930012389', email: 'sanya.verma@outlook.com',      joined: '2024-07-16', active: true  },
  { b: 1, name: 'Harsh Pandey',     parent: 'Dinesh Pandey',       phone: '8821023490', email: null,                           joined: '2024-09-22', active: false },
  { b: 1, name: 'Ritu Saxena',      parent: 'Vinod Saxena',        phone: '8712034501', email: null,                           joined: '2025-01-04', active: false },

  // ── Weekend Kids ─────────────────────────────────────────────────────────────
  { b: 2, name: 'Zara Ahmed',       parent: 'Imran Ahmed',         phone: '9834056701', email: 'imran.ahmed@gmail.com',        joined: '2025-02-06', active: true  },
  { b: 2, name: 'Arnav Kumar',      parent: 'Manoj Kumar',         phone: '9725067812', email: null,                           joined: '2025-05-18', active: true  },
  { b: 2, name: 'Pihu Sharma',      parent: 'Gaurav Sharma',       phone: '9616078923', email: 'gaurav.sharma@gmail.com',      joined: '2025-09-09', active: true  },
  { b: 2, name: 'Vihaan Mishra',    parent: 'Alok Mishra',         phone: '9507089034', email: null,                           joined: '2025-03-01', active: true  },
  { b: 2, name: 'Riya Ghosh',       parent: 'Sanjib Ghosh',        phone: '9398090145', email: 'sanjib.ghosh@gmail.com',       joined: '2024-11-23', active: true  },
  { b: 2, name: 'Ayaan Hussain',    parent: 'Irfan Hussain',       phone: '9289001256', email: 'irfan.hussain@gmail.com',      joined: '2025-07-14', active: true  },
  { b: 2, name: 'Navya Chatterjee', parent: 'Debashis Chatterjee', phone: '9170012367', email: null,                           joined: '2025-04-27', active: true  },
  { b: 2, name: 'Krish Thakur',     parent: 'Bharat Thakur',       phone: '9061023478', email: null,                           joined: '2025-01-10', active: true  },
  { b: 2, name: 'Tara Banerjee',    parent: 'Arijit Banerjee',     phone: '8952034589', email: null,                           joined: '2024-08-05', active: true  },
  { b: 2, name: 'Shiv Yadav',       parent: 'Ramesh Yadav',        phone: '8843045690', email: null,                           joined: '2024-06-12', active: false },
  { b: 2, name: 'Aditi Tripathi',   parent: 'Arvind Tripathi',     phone: '8734056701', email: null,                           joined: '2024-10-28', active: false },

  // ── Weekend Adults ───────────────────────────────────────────────────────────
  { b: 3, name: 'Kavya Menon',      parent: 'Krishnan Menon',      phone: '9856078901', email: 'kavya.menon@gmail.com',        joined: '2025-02-15', active: true  },
  { b: 3, name: 'Aryan Bhat',       parent: 'Sunil Bhat',          phone: '9747089012', email: 'aryan.bhat@yahoo.com',         joined: '2025-06-22', active: true  },
  { b: 3, name: 'Simran Gill',      parent: 'Harpreet Gill',       phone: '9638090123', email: null,                           joined: '2024-11-04', active: true  },
  { b: 3, name: 'Rohit Kulkarni',   parent: 'Prakash Kulkarni',    phone: '9529001234', email: null,                           joined: '2025-03-17', active: true  },
  { b: 3, name: 'Nisha Agarwal',    parent: 'Ramesh Agarwal',      phone: '9410012345', email: 'nisha.agarwal@gmail.com',      joined: '2025-08-08', active: true  },
  { b: 3, name: 'Siddharth Jain',   parent: 'Pramod Jain',         phone: '9301023456', email: 'siddharth.jain@gmail.com',     joined: '2025-01-30', active: true  },
  { b: 3, name: 'Leela Nambiar',    parent: 'Vijayan Nambiar',     phone: '9192034567', email: 'leela.nambiar@yahoo.com',      joined: '2024-09-11', active: true  },
  { b: 3, name: 'Farhan Mirza',     parent: 'Salim Mirza',         phone: '9083045678', email: null,                           joined: '2025-04-26', active: true  },
  { b: 3, name: 'Priyanka Das',     parent: 'Tapan Das',           phone: '8974056789', email: 'priyanka.das@outlook.com',     joined: '2024-12-13', active: true  },
  { b: 3, name: 'Sameer Dubey',     parent: 'Arun Dubey',          phone: '8865067890', email: null,                           joined: '2024-05-07', active: false },
  { b: 3, name: 'Anjali Shukla',    parent: 'Rakesh Shukla',       phone: '8756078901', email: null,                           joined: '2024-08-19', active: false },
]

// Students with April fees still pending
const APRIL_PENDING = new Set([
  'Rohan Mehta', 'Kabir Nair', 'Priya Reddy',     // Weekday 4.30pm
  'Tanvi Desai', 'Pooja Chandra', 'Myra Sinha',    // Weekday 5.30pm
  'Pihu Sharma', 'Ayaan Hussain',                  // Weekend Kids
  'Aryan Bhat', 'Nisha Agarwal',                   // Weekend Adults
])

// ── Main ──────────────────────────────────────────────────────────────────────

async function seed() {
  console.log('\n🌱  Dhaara Arts Collective — Seed Script\n')

  // 1. Clear ──────────────────────────────────────────────────────────────────
  console.log('🧹  Clearing existing data...')
  const never = '00000000-0000-0000-0000-000000000000'
  for (const table of ['fees', 'attendance', 'students', 'batches', 'fee_settings']) {
    const { error } = await supabase.from(table).delete().neq('id', never)
    if (error) { console.error(`   ✗ ${table}:`, error.message); process.exit(1) }
  }
  console.log('   ✓ Done\n')

  // 2. Fee settings ───────────────────────────────────────────────────────────
  console.log('⚙️   Fee settings: 10th of every month')
  const { error: fsErr } = await supabase
    .from('fee_settings')
    .insert({ due_type: 'fixed_day', fixed_day: 10 })
  if (fsErr) { console.error(fsErr.message); process.exit(1) }
  console.log('   ✓ Done\n')

  // 3. Batches ────────────────────────────────────────────────────────────────
  console.log('🎭  Inserting 4 batches...')
  const { data: batches, error: bErr } = await supabase
    .from('batches')
    .insert(BATCHES.map(({ name, timing }) => ({ name, timing })))
    .select()
  if (bErr) { console.error(bErr.message); process.exit(1) }
  console.log(`   ✓ ${batches.length} batches\n`)

  // 4. Students ───────────────────────────────────────────────────────────────
  console.log('👩‍🎓  Inserting 44 students...')
  const { data: students, error: sErr } = await supabase
    .from('students')
    .insert(STUDENTS.map((s) => ({
      name:         s.name,
      parent_name:  s.parent,
      phone:        s.phone,
      batch_id:     batches[s.b].id,
      joining_date: s.joined,
      fees_amount:  2000,
      is_active:    s.active,
    })))
    .select()
  if (sErr) { console.error(sErr.message); process.exit(1) }
  const active = students.filter((s) => s.is_active)
  console.log(`   ✓ ${students.length} students (${active.length} active, ${students.length - active.length} inactive)\n`)

  // 5. Attendance ─────────────────────────────────────────────────────────────
  console.log('📅  Generating attendance records...')
  const rangeStart = new Date('2026-03-01')
  const rangeEnd   = new Date('2026-04-19')

  const wkDates  = weekdayDates(rangeStart, rangeEnd)
  const weDates  = weekendDates(rangeStart, rangeEnd)

  console.log(`   Weekday class dates (${wkDates.length}): ${wkDates.join(', ')}`)
  console.log(`   Weekend class dates (${weDates.length}): ${weDates.join(', ')}`)

  // Build batch-type lookup
  const batchType = {}
  batches.forEach((b, i) => { batchType[b.id] = BATCHES[i].type })

  const attRows = []
  active.forEach((student, sIdx) => {
    const dates = batchType[student.batch_id] === 'weekday' ? wkDates : weDates
    dates.forEach((date, dIdx) => {
      const absent = isAbsent(sIdx, dIdx)
      attRows.push({
        student_id:  student.id,
        date,
        is_present:  !absent,
        footwork:    !absent ? rating(sIdx, dIdx, 'footwork')    : null,
        expressions: !absent ? rating(sIdx, dIdx, 'expressions') : null,
        postures:    !absent ? rating(sIdx, dIdx, 'postures')    : null,
      })
    })
  })

  const presentCount = attRows.filter((r) => r.is_present).length
  const absentCount  = attRows.length - presentCount
  console.log(`\n   Total: ${attRows.length} records | Present: ${presentCount} | Absent: ${absentCount} (${Math.round(absentCount / attRows.length * 100)}%)`)

  // Insert in chunks of 200
  for (let i = 0; i < attRows.length; i += 200) {
    const chunk = attRows.slice(i, i + 200)
    const { error } = await supabase.from('attendance').insert(chunk)
    if (error) { console.error('\n', error.message); process.exit(1) }
    process.stdout.write(`   Inserted ${Math.min(i + 200, attRows.length)} / ${attRows.length}...\r`)
  }
  console.log(`\n   ✓ All attendance records inserted\n`)

  // 6. Fees ───────────────────────────────────────────────────────────────────
  console.log('💰  Inserting fee records...')
  const feeRows = []

  active.forEach((student) => {
    // March — all paid, random date 1–10
    feeRows.push({
      student_id: student.id,
      year: 2026, month: 3,
      status: 'paid',
      paid_date: `2026-03-${String(rand(1, 10)).padStart(2, '0')}`,
      amount: 2000,
    })

    // April — pending for 10, paid for rest
    const pending = APRIL_PENDING.has(student.name)
    feeRows.push({
      student_id: student.id,
      year: 2026, month: 4,
      status:    pending ? 'pending' : 'paid',
      paid_date: pending ? null : `2026-04-${String(rand(1, 10)).padStart(2, '0')}`,
      amount: 2000,
    })
  })

  const { error: fErr } = await supabase.from('fees').insert(feeRows)
  if (fErr) { console.error(fErr.message); process.exit(1) }

  const marchPaid  = feeRows.filter((f) => f.month === 3).length
  const aprilPaid  = feeRows.filter((f) => f.month === 4 && f.status === 'paid').length
  const aprilPend  = feeRows.filter((f) => f.month === 4 && f.status === 'pending').length
  console.log(`   March:  ${marchPaid} paid`)
  console.log(`   April:  ${aprilPaid} paid, ${aprilPend} pending`)
  console.log(`   ✓ ${feeRows.length} fee records inserted\n`)

  // Summary ───────────────────────────────────────────────────────────────────
  console.log('══════════════════════════════════════════')
  console.log('✅  Seed complete!')
  console.log(`    Batches    : ${batches.length}`)
  console.log(`    Students   : ${students.length} (${active.length} active)`)
  console.log(`    Attendance : ${attRows.length} records`)
  console.log(`    Fees       : ${feeRows.length} records`)
  console.log('══════════════════════════════════════════\n')
}

seed().catch((err) => {
  console.error('❌  Seed failed:', err.message)
  process.exit(1)
})
