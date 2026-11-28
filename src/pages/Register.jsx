import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User, Phone, Building2, GraduationCap,
  ChevronLeft, Copy, CheckCircle2, ArrowRight, Layers, MapPin,
  BookOpen, HeartHandshake, Music, ChevronDown, Check,
} from 'lucide-react'
import { Logo } from '../components/Logo'
import { CoursePicker } from '../components/CoursePicker'

const CHURCH_DEPT_GROUPS = [
  { name: 'Worship & Creative', icon: Music, departments: [
    'Choir / Music Team', 'Media & Technical', 'Drama & Creative Arts',
  ] },
  { name: 'Discipleship & Outreach', icon: BookOpen, departments: [
    'Bible Study', 'Prayer Unit', 'Evangelism & Outreach', 'Follow Up',
  ] },
  { name: 'Service & Membership', icon: HeartHandshake, departments: [
    'Ushers', 'Protocol', 'Welfare & Finance', 'Workers in Training', 'General Member',
  ] },
]
const SCHOOL_COURSES = [
  {
    group: 'Health Sciences',
    courses: [
      'Physiology', 'Medicine & Surgery', 'Nursing Science', 'Medical Laboratory Science',
      'Radiography & Radiation Science', 'Physiotherapy', 'Anatomy',
      'Pharmacology', 'Dentistry', 'Public Health', 'Optometry', 'Nutrition & Dietetics',
      'Environmental Health Science', 'Health Information Management', 'Medical Biochemistry',
    ],
  },
  {
    group: 'Natural & Applied Sciences',
    courses: [
      'Computer Science', 'Biochemistry', 'Microbiology', 'Chemistry',
      'Physics', 'Mathematics', 'Statistics', 'Biology / Botany / Zoology',
      'Industrial Chemistry', 'Geology', 'Animal & Environmental Biology',
      'Biotechnology', 'Physics with Electronics', 'Plant Biology',
      'Science Laboratory Technology', 'Zoology',
    ],
  },
  {
    group: 'Engineering & Technology',
    courses: [
      'Civil Engineering', 'Electrical / Electronic Engineering',
      'Mechanical Engineering', 'Computer Engineering',
      'Chemical Engineering', 'Agricultural Engineering',
      'Mechatronics Engineering', 'Information Technology',
      'Software Engineering',
    ],
  },
  {
    group: 'Environmental Sciences',
    courses: [
      'Architecture', 'Urban & Regional Planning',
      'Environmental Science', 'Surveying & Geoinformatics',
      'Geography & Planning', 'Building Technology',
      'Estate Management',
    ],
  },
  {
    group: 'Law & Social Sciences',
    courses: [
      'Law', 'Political Science', 'Sociology', 'Philosophy',
      'Psychology', 'History & International Studies',
      'Mass Communication / Journalism', 'English Language & Literature',
      'Religious Studies', 'Peace & Conflict Studies',
      'Library & Information Science',
    ],
  },
  {
    group: 'Management & Business',
    courses: [
      'Accounting', 'Business Administration', 'Banking & Finance',
      'Marketing', 'Public Administration', 'Economics',
      'Entrepreneurship', 'Insurance', 'Industrial Relations & Personnel Management',
    ],
  },
  {
    group: 'Education',
    courses: [
      'Education & Computer Science', 'Education & Mathematics',
      'Education & English Language', 'Education & Biology',
      'Education & Chemistry', 'Education & Physics',
      'Education & Economics', 'Educational Management & Policy',
      'Guidance & Counselling', 'Education & Political Science',
    ],
  },
  {
    group: 'Agriculture & Food Science',
    courses: [
      'Agronomy / Crop Science', 'Animal Science', 'Fisheries & Aquaculture',
      'Food Science & Technology', 'Agricultural Economics & Extension',
      'Soil Science', 'Forestry & Wildlife',
    ],
  },
  {
    group: 'Arts & Performing Arts',
    courses: [
      'Fine & Applied Arts', 'Theatre Arts', 'Music',
      'Yoruba Language & Literature', 'French Language',
      'Arabic & Islamic Studies', 'English & International Studies',
      'French & International Studies', 'Linguistics & Communication Studies',
    ],
  },
]
const LEVELS = [
  '100 Level', '200 Level', '300 Level', '400 Level',
  '500 Level', '600 Level', '700 Level', 'Masters', 'PhD', 'Not a Student',
]
const BIRTHDAY_MONTHS = [
  ['January', 31], ['February', 29], ['March', 31], ['April', 30],
  ['May', 31], ['June', 30], ['July', 31], ['August', 31],
  ['September', 30], ['October', 31], ['November', 30], ['December', 31],
]

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm]         = useState({ name:'', phone:'', school_dept:'', level:'', hostel:'' })
  const [birthDay, setBirthDay] = useState('')
  const [birthMonth, setBirthMonth] = useState('')
  const [churchDepts, setChurchDepts] = useState([])
  const [customDept, setCustomDept] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [result, setResult]     = useState(null)
  const [copied, setCopied]     = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const [monthName, daysInMonth] = BIRTHDAY_MONTHS[Number(birthMonth) - 1] ?? ['', 31]

  function changeBirthMonth(e) {
    const month = e.target.value
    setBirthMonth(month)
    if (Number(birthDay) > (BIRTHDAY_MONTHS[Number(month) - 1]?.[1] ?? 31)) setBirthDay('')
  }

  function toggleChurchDept(dept, checked) {
    setChurchDepts(selected => checked
      ? [...selected, dept]
      : selected.filter(item => item !== dept))
  }

  async function submit(e) {
    e.preventDefault()
    if (!form.name.trim()) { setError('Full name is required.'); return }
    if (Boolean(birthDay) !== Boolean(birthMonth)) {
      setError('Select both a day and month for your birthday, or leave both blank.'); return
    }
    if (form.school_dept === 'Other' && !customDept.trim()) {
      setError('Please type your department / course.'); return
    }
    const payload = {
      ...form,
      birthday: birthDay && birthMonth ? `${birthDay} ${monthName}` : '',
      church_dept: churchDepts.join(', '),
      school_dept: form.school_dept === 'Other' ? customDept.trim() : form.school_dept,
    }
    setError(''); setLoading(true)
    try {
      const res  = await fetch('/api/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.success) setResult(data)
      else setError(data.error || 'Registration failed. Please try again.')
    } catch {
      setError('Network error. Check your connection.')
    } finally {
      setLoading(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.member_id)
      setCopied(true); setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copy your Member ID:', result.member_id)
    }
  }

  /* ── Success ── */
  if (result) {
    return (
      <div className="shell">
        <div className="shell-head">
          <div className="shell-logo-row">
            <Logo size={40} onDark />
            <div className="shell-logo-info">
              <div className="shell-brand">MFMCF Campus Fellowship</div>
              <div className="shell-location">UNIOSUN · OSOGBO</div>
            </div>
          </div>
          <h1>You're Registered! 🎉</h1>
          <p>Save your Member ID carefully</p>
        </div>

        <div className="shell-body">
          <div className="shell-inner">

            <div className="id-badge-wrap">
              <div className="id-badge">
                <div className="id-badge-church">MFMCF Campus Fellowship · UNIOSUN Osogbo</div>
                <div className="id-badge-label">Member ID</div>
                <div className="id-badge-number">{result.member_id}</div>
                <div className="id-badge-name">{result.name}</div>
                <div className="id-badge-pill">Active Member</div>
              </div>
            </div>

            <div className="card fade-up">
              <div className="card-eyebrow">Important</div>
              <p className="card-title">Save your Member ID!</p>
              <p style={{ fontSize:'.875rem', color:'var(--g500)', margin:'.3rem 0 1rem' }}>
                You will use this ID every Sunday to mark your attendance. Screenshot this page or write it down.
              </p>
              <div className="copy-box" onClick={copy} title="Click to copy">
                {result.member_id}
              </div>
              <button className="btn btn-outline" onClick={copy}>
                {copied
                  ? <><CheckCircle2 size={16} /> Copied!</>
                  : <><Copy size={16} /> Copy ID to Clipboard</>}
              </button>
            </div>

            {result.attendanceRecorded ? (
              <div className="alert alert-ok" role="status">
                <CheckCircle2 size={16} /> Today's attendance has been recorded.
              </div>
            ) : (
              <>
                <div className="alert alert-err" role="alert">
                  Your registration succeeded. Please retry marking today's attendance.
                </div>
                <button className="btn btn-flame" onClick={() => navigate('/attendance', { state: { memberId: result.member_id } })}>
                  <CheckCircle2 size={16} /> Mark Today's Attendance
                </button>
              </>
            )}
            <Link to="/" className="btn btn-ghost">← Back to Home</Link>

          </div>
        </div>
      </div>
    )
  }

  /* ── Form ── */
  return (
    <div className="shell">
      <div className="shell-head">
        <button className="shell-back" onClick={() => navigate('/')} aria-label="Back">
          <ChevronLeft size={20} />
        </button>
        <div className="shell-logo-row">
          <Logo size={40} onDark />
          <div className="shell-logo-info">
            <div className="shell-brand">MFMCF Campus Fellowship</div>
            <div className="shell-location">UNIOSUN · OSOGBO</div>
          </div>
        </div>
        <h1>Member Registration</h1>
        <p>Fill in your details to get your Member ID</p>
      </div>

      <div className="shell-body">
        <div className="shell-inner">
          <form className="card fade-up" onSubmit={submit} noValidate>

            {/* Card banner */}
            <div className="card-banner">
              <div className="card-eyebrow">New Member</div>
              <p className="card-title">Registration Form</p>
              <p className="card-sub" style={{ marginBottom: 0 }}>
                Fields marked <span style={{ color:'var(--err)' }}>*</span> are required
              </p>
            </div>

            {/* ─ Personal ─ */}
            <div className="form-sect">
              <div className="sect-hd">
                <User size={12} /> Personal Information
              </div>

              <div className="field">
                <label className="field-label">Full Name <span className="field-req">*</span></label>
                <div className="input-wrap">
                  <span className="input-icon"><User size={15} /></span>
                  <input type="text" value={form.name} onChange={set('name')}
                         placeholder="e.g. Chukwuemeka Adeyemi" autoComplete="name" autoFocus />
                </div>
              </div>

              <div className="field-row">
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field-label">Phone Number</label>
                  <div className="input-wrap">
                    <span className="input-icon"><Phone size={15} /></span>
                    <input type="tel" value={form.phone} onChange={set('phone')}
                           placeholder="08012345678" autoComplete="tel" />
                  </div>
                </div>
                <fieldset className="birthday-field">
                  <legend className="field-label">Birthday</legend>
                  <div className="birthday-selects">
                    <select className="bare-select" aria-label="Birthday day" autoComplete="bday-day"
                      value={birthDay} onChange={e => setBirthDay(e.target.value)}>
                      <option value="">Day</option>
                      {Array.from({ length: daysInMonth }, (_, i) => (
                        <option key={i + 1} value={i + 1}>{i + 1}</option>
                      ))}
                    </select>
                    <select className="bare-select" aria-label="Birthday month" autoComplete="bday-month"
                      value={birthMonth} onChange={changeBirthMonth}>
                      <option value="">Month</option>
                      {BIRTHDAY_MONTHS.map(([name], i) => (
                        <option key={name} value={i + 1}>{name.slice(0, 3)}</option>
                      ))}
                    </select>
                  </div>
                </fieldset>
              </div>

              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label">Hostel / Home Address</label>
                <div className="input-wrap">
                  <span className="input-icon"><MapPin size={15} /></span>
                  <input type="text" value={form.hostel} onChange={set('hostel')}
                         placeholder="e.g. Block C, Moremi Hall or No. 5 Oke-Baale" autoComplete="street-address" />
                </div>
              </div>
            </div>

            {/* ─ Church ─ */}
            <div className="form-sect">
              <div className="sect-hd">
                <Building2 size={12} /> Church Details
              </div>

              <details className="department-picker">
                <summary className="department-trigger">
                  <span className="department-emblem"><Building2 size={20} aria-hidden="true" /></span>
                  <span className="department-trigger-copy">
                    <strong>Church departments</strong>
                    <span>{churchDepts.length ? `${churchDepts.length} selected` : 'Select all that apply'}</span>
                  </span>
                  <ChevronDown className="department-chevron" size={18} aria-hidden="true" />
                </summary>
                <div className="department-panel">
                  {CHURCH_DEPT_GROUPS.map(({ name, icon: Icon, departments }) => (
                    <fieldset key={name} className="department-group">
                      <legend><Icon size={14} aria-hidden="true" /> {name}</legend>
                      <div className="department-options">
                        {departments.map(dept => (
                          <label key={dept} className="department-option">
                            <input
                              type="checkbox"
                              checked={churchDepts.includes(dept)}
                              onChange={e => toggleChurchDept(dept, e.target.checked)}
                            />
                            <span className="department-tick" aria-hidden="true"><Check size={12} /></span>
                            {dept}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                  <button type="button" className="department-done" onClick={e => {
                    const picker = e.currentTarget.closest('details')
                    picker.open = false
                    picker.querySelector('summary').focus()
                  }}>Done <Check size={15} aria-hidden="true" /></button>
                </div>
              </details>
              {churchDepts.length > 0 && (
                <ul className="department-tags" aria-label="Selected church departments">
                  {churchDepts.map(dept => <li key={dept}>{dept}</li>)}
                </ul>
              )}
            </div>

            {/* ─ Academic ─ */}
            <div className="form-sect">
              <div className="sect-hd">
                <GraduationCap size={12} /> Academic Details
              </div>

              <div className="field">
                <div className="field-label">Course / Department</div>
                <CoursePicker groups={SCHOOL_COURSES} value={form.school_dept} customDept={customDept}
                  onSelect={school_dept => setForm(current => ({ ...current, school_dept }))}
                />
                {form.school_dept === 'Other' && (
                  <div className="input-wrap" style={{ marginTop:'.6rem' }}>
                    <span className="input-icon"><GraduationCap size={15} /></span>
                    <input
                      type="text"
                      value={customDept}
                      onChange={e => setCustomDept(e.target.value)}
                      aria-label="Custom course or department"
                      placeholder="Type your department / course"
                      autoFocus
                    />
                  </div>
                )}
              </div>

              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label">Level / Year</label>
                <div className="input-wrap">
                  <span className="input-icon"><Layers size={15} /></span>
                  <select value={form.level} onChange={set('level')}>
                    <option value="">— Select Level —</option>
                    {LEVELS.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <div className="alert alert-err"><span>⚠</span> {error}</div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop:'.5rem' }}>
              {loading
                ? <span className="spinner" />
                : <><span>Get My Member ID</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <Link to="/" className="btn btn-ghost">← Back to Home</Link>
        </div>
      </div>
    </div>
  )
}
