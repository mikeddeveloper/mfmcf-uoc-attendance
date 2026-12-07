const supabase = require('./supabase')

/* ── Members ─────────────────────────────────────────────── */

async function addMember({ name, phone, church_dept, school_dept, level, birthday, hostel }) {
  const year = new Date().getFullYear()

  // Find the highest existing member number for this year
  const { data: existing } = await supabase
    .from('members')
    .select('member_id')
    .like('member_id', `MFMC-${year}-%`)
    .order('member_id', { ascending: false })
    .limit(1)

  let nextNum = 1
  if (existing && existing.length > 0) {
    const lastPart = existing[0].member_id.split('-').pop()
    nextNum = parseInt(lastPart, 10) + 1
  }

  const member_id = `MFMC-${year}-${String(nextNum).padStart(4, '0')}`

  const { data, error } = await supabase
    .from('members')
    .insert({ member_id, name: name.trim(), phone, church_dept, school_dept, level, birthday, hostel })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return { member_id, name: data.name }
}

async function findMember(member_id) {
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .ilike('member_id', member_id.trim())
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data || null
}

async function getAllMembers() {
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .order('name')

  if (error) throw new Error(error.message)
  return data || []
}

function normalizePhone(value) {
  if (typeof value !== 'string' || !/^[+\d\s().-]+$/.test(value)) return ''
  const digits = value.replace(/\D/g, '')
  if (/^234\d{10}$/.test(digits)) return '0' + digits.slice(3)
  if (/^00234\d{10}$/.test(digits)) return '0' + digits.slice(5)
  return /^\d{10,15}$/.test(digits) ? digits : ''
}

async function recoverMemberId(name, phone) {
  const normalizedPhone = normalizePhone(phone)
  if (!normalizedPhone) return null

  const normalizeName = value => value.trim().replace(/\s+/g, ' ').toLowerCase()
  const normalizedName = normalizeName(name)
  const pattern = name.trim().split(/\s+/)
    .map(part => part.replace(/[\\%_]/g, '\\$&'))
    .join('%')
  const { data, error } = await supabase
    .from('members')
    .select('member_id, name, phone')
    .ilike('name', pattern)
    .not('phone', 'is', null)

  if (error) throw new Error(error.message)
  const matches = (data || []).filter(member =>
    normalizeName(member.name) === normalizedName && normalizePhone(member.phone) === normalizedPhone
  )
  return matches.length === 1 ? matches[0].member_id : null
}

async function deleteMember(member_id) {
  const { error } = await supabase
    .from('members')
    .delete()
    .eq('member_id', member_id)

  if (error) throw new Error(error.message)
}

/* ── Attendance ──────────────────────────────────────────── */

async function markAttendance(member_id, date, { is_executive = false, groups = [] } = {}) {
  let { error } = await supabase
    .from('attendance')
    .insert({ member_id, date, marked_at: new Date().toISOString(), is_executive, groups })

  // If the extra columns haven't been migrated yet, fall back to basic insert
  if (error && error.message && (error.message.includes('is_executive') || error.message.includes('groups'))) {
    const fb = await supabase
      .from('attendance')
      .insert({ member_id, date, marked_at: new Date().toISOString() })
    error = fb.error
  }

  if (error) {
    if (error.code === '23505') return false   // unique violation = already marked
    throw new Error(error.message)
  }
  return true
}

async function removeAttendance(member_id, date) {
  const { error } = await supabase
    .from('attendance')
    .delete()
    .eq('member_id', member_id)
    .eq('date', date)

  if (error) throw new Error(error.message)
}

async function getAttendanceDates() {
  const { data, error } = await supabase
    .from('attendance')
    .select('date')

  if (error) throw new Error(error.message)

  // Group by date in JS (volume is small for a church)
  const counts = {}
  for (const row of data || []) {
    counts[row.date] = (counts[row.date] || 0) + 1
  }

  return Object.entries(counts)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => b.date.localeCompare(a.date))
}

async function getAttendanceForDate(date) {
  // Fetch all members and the attendance for that date in parallel
  const [{ data: members, error: mErr }, attResult] = await Promise.all([
    supabase.from('members').select('member_id, name, church_dept, phone, level, created_at').order('name'),
    supabase.from('attendance').select('member_id, marked_at, is_executive, groups').eq('date', date),
  ])

  if (mErr) throw new Error(mErr.message)

  let att = attResult.data
  let aErr = attResult.error

  // If the extra columns haven't been migrated yet, fall back to basic select
  if (aErr && aErr.message && (aErr.message.includes('is_executive') || aErr.message.includes('groups'))) {
    const fb = await supabase.from('attendance').select('member_id, marked_at').eq('date', date)
    if (fb.error) throw new Error(fb.error.message)
    att = fb.data
    aErr = null
  }

  if (aErr) throw new Error(aErr.message)

  const attMap = {}
  for (const a of att || []) {
    attMap[a.member_id] = {
      marked_at:    a.marked_at || null,
      is_executive: a.is_executive || false,
      groups:       Array.isArray(a.groups) ? a.groups : [],
    }
  }

  return (members || []).map(m => {
    const rec = attMap[m.member_id]
    const present = m.member_id in attMap
    const joinedDate = m.created_at
      ? new Date(m.created_at).toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })
      : null

    return {
      member_id:      m.member_id,
      name:           m.name,
      church_dept:    m.church_dept,
      phone:          m.phone,
      level:          m.level,
      present,
      marked_at:    rec?.marked_at
        ? new Date(rec.marked_at).toLocaleString('sv-SE', { timeZone: 'Africa/Lagos' })
        : null,
      is_executive: rec?.is_executive || false,
      groups:       rec?.groups || [],
      // A first timer is someone attending on the same day they registered
      is_first_timer: present && joinedDate === date,
    }
  })
}

module.exports = {
  addMember, findMember, recoverMemberId, getAllMembers, deleteMember,
  markAttendance, removeAttendance, getAttendanceDates, getAttendanceForDate,
}
