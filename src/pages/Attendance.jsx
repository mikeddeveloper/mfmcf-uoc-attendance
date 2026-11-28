import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ScanLine, ChevronLeft, RefreshCw, UserPlus } from 'lucide-react'
import { Logo } from '../components/Logo'

const NGA_NOW    = new Date().toLocaleString('sv-SE', { timeZone: 'Africa/Lagos' })
const todayLabel = new Date().toLocaleDateString('en-GB', {
  timeZone: 'Africa/Lagos',
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
})

const PREFIX = `MFMC-${NGA_NOW.split('-')[0]}-`

const GROUPS = [
  'Group 1', 'Group 2', 'Group 3',
  'Group 4', 'Group 5', 'Group 6',
]

export default function Attendance() {
  const navigate  = useNavigate()
  const { state } = useLocation()
  const [id, setId]               = useState(state?.memberId ?? '')
  const [isExecutive, setIsExec]  = useState(null)
  const [groups, setGroups]       = useState([])
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const [result, setResult]       = useState(null)

  function toggleGroup(g) {
    setGroups(prev =>
      prev.includes(g) ? prev.filter(x => x !== g)
        : prev.length < 2 ? [...prev, g]
        : prev
    )
  }

  async function mark() {
    if (loading) return
    const trimmed = id.trim().toUpperCase()
    const memberId = /^\d{1,4}$/.test(trimmed) ? PREFIX + trimmed.padStart(4, '0') : trimmed
    if (!/^MFMC-\d{4}-\d{4,}$/.test(memberId)) {
      setError('Enter your member number or full Member ID.'); return
    }
    setError(''); setLoading(true)
    try {
      const res  = await fetch('/api/attendance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ member_id: memberId, is_executive: isExecutive === true, groups }),
      })
      const data = await res.json()
      if (data.success) setResult(data)
      else setError(data.error || 'Something went wrong. Please try again.')
    } catch {
      setError('Network error. Check your connection.')
    } finally {
      setLoading(false)
    }
  }

  function reset() { setId(''); setError(''); setResult(null); setIsExec(null); setGroups([]) }

  /* ── Success ── */
  if (result) {
    const isRepeat = result.alreadyMarked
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
          <h1>{isRepeat ? 'Already Marked' : 'Attendance Recorded'}</h1>
          <p>{todayLabel}</p>
        </div>
        <div className="shell-body">
          <div className="shell-inner">
            <div className="card pop-in" style={{ textAlign:'center', padding:'2.25rem 1.75rem' }}>
              <div className="att-success">
                <div className="check-anim">
                  <div className="check-anim-ring" />
                  <div className={`check-anim-circle ${isRepeat ? 'already-circle' : ''}`}>
                    <svg className="check-svg" viewBox="0 0 48 48">
                      <polyline points="10,24 20,34 38,14" />
                    </svg>
                  </div>
                </div>
                <div className="att-name">{result.name || result.member_id}</div>
                <div className={`att-msg ${isRepeat ? 'repeat' : 'ok'}`}>
                  {isRepeat ? '⚠ Already marked for today' : '✓ Attendance marked successfully!'}
                </div>
                <div className="att-date">{todayLabel}</div>
              </div>
            </div>

            <button className="btn btn-primary" onClick={reset}>
              <RefreshCw size={15} /> Mark Another Member
            </button>
            <Link to="/" className="btn btn-ghost">← Back to Home</Link>
          </div>
        </div>
      </div>
    )
  }

  /* ── Input ── */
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
        <h1>Mark Attendance</h1>
        <p>{todayLabel}</p>
      </div>

      <div className="shell-body">
        <div className="shell-inner">
          <div className="card fade-up">

            {/* Scan icon */}
            <div className="att-icon-wrap">
              <div className="att-icon-ring">
                <ScanLine size={30} color="var(--p500)" />
              </div>
            </div>

            <p className="card-title" style={{ textAlign:'center', marginBottom:'.25rem' }}>
              Enter Your Member Number
            </p>
            <p style={{ textAlign:'center', fontSize:'.85rem', color:'var(--g400)', marginBottom:'1.5rem' }}>
              Enter your number or paste the full Member ID you received when you registered.
            </p>

            <div className="att-id-field">
              <input
                className="att-id-input"
                type="text" value={id}
                onChange={e => setId(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && mark()}
                placeholder="e.g. 0001"
                aria-label="Member number or full Member ID"
                autoComplete="off" autoFocus
              />
            </div>

            {/* Executive question */}
            <div style={{ marginTop:'1.25rem' }}>
              <p style={{ fontSize:'.85rem', fontWeight:600, color:'var(--g600)', marginBottom:'.5rem' }}>
                Are you an Executive? <span style={{ fontWeight:400, color:'var(--g400)' }}>(optional)</span>
              </p>
              <div style={{ display:'flex', gap:'.5rem' }}>
                {[['Yes', true], ['No', false]].map(([label, val]) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={isExecutive === val}
                    onClick={() => setIsExec(val)}
                    style={{
                      flex: 1, padding:'.55rem 0', borderRadius:'var(--r-md)',
                      border: '2px solid',
                      borderColor: isExecutive === val ? 'var(--p500)' : 'var(--g200)',
                      background:  isExecutive === val ? 'var(--p50)'  : 'transparent',
                      color:       isExecutive === val ? 'var(--p600)' : 'var(--g500)',
                      fontWeight: 600, fontSize:'.9rem', cursor:'pointer',
                      transition:'all .15s',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Group selection */}
            <div style={{ marginTop:'1.1rem' }}>
              <p style={{ fontSize:'.85rem', fontWeight:600, color:'var(--g600)', marginBottom:'.3rem' }}>
                Your Group <span style={{ fontWeight:400, color:'var(--g400)' }}>(select 1 or 2 — optional)</span>
              </p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'.4rem' }}>
                {GROUPS.map(g => {
                  const sel = groups.includes(g)
                  const disabled = !sel && groups.length >= 2
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => !disabled && toggleGroup(g)}
                      style={{
                        padding:'.38rem .85rem', borderRadius:'2rem',
                        border: '2px solid',
                        borderColor: sel ? 'var(--p500)' : 'var(--g200)',
                        background:  sel ? 'var(--p500)' : 'transparent',
                        color:       sel ? '#fff'        : 'var(--g500)',
                        fontSize:'.82rem', fontWeight:600, cursor: disabled ? 'not-allowed' : 'pointer',
                        opacity: disabled ? 0.4 : 1, transition:'all .15s',
                      }}
                    >
                      {g}
                    </button>
                  )
                })}
              </div>
              {groups.length > 0 && (
                <p style={{ fontSize:'.75rem', color:'var(--p500)', marginTop:'.35rem', fontWeight:600 }}>
                  Selected: {groups.join(' · ')}
                </p>
              )}
            </div>

            {error && (
              <div className="alert alert-err" style={{ marginTop:'1rem' }}><span>⚠</span> {error}</div>
            )}

            <button className="btn btn-flame" onClick={mark} disabled={loading} style={{ marginTop:'1.1rem' }}>
              {loading ? <span className="spinner" /> : 'Mark My Attendance ✓'}
            </button>
          </div>

          <Link to="/register" className="btn btn-outline">
            <UserPlus size={15} /> Don't have an ID? Register here
          </Link>
          <Link to="/" className="btn btn-ghost" style={{ marginTop:'.5rem' }}>← Back to Home</Link>
        </div>
      </div>
    </div>
  )
}
