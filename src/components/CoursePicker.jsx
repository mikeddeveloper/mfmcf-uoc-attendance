import { useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, GraduationCap, Search, X } from 'lucide-react'

const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export function CoursePicker({ groups, value, customDept, onSelect }) {
  const dialog = useRef(null)
  const search = useRef(null)
  const results = useRef(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const terms = normalize(query).split(' ').filter(Boolean)
  const searching = terms.length > 0
  const matchingGroups = groups
    .filter(({ group }) => searching || group === category)
    .map(({ group, courses }) => ({
      group,
      courses: courses.filter(course => {
        const label = normalize(`${course} ${group}`)
        return terms.every(term => label.includes(term))
      }),
    }))
    .filter(({ courses }) => courses.length > 0)
  const selectedGroup = groups.find(({ courses }) => courses.includes(value))?.group
  const selectedLabel = value === 'Other' ? customDept.trim() || 'Enter your course' : value

  function openPicker() {
    setQuery('')
    setCategory('')
    dialog.current.showModal()
    results.current.scrollTop = 0
  }

  function browse(group) {
    setCategory(group)
    results.current.scrollTop = 0
    search.current.focus({ preventScroll: true })
  }

  function select(course) {
    dialog.current.close()
    onSelect(course)
  }

  return (
    <>
      <button type="button" className="department-trigger course-trigger" aria-haspopup="dialog" onClick={openPicker}>
        <span className="department-emblem"><GraduationCap size={21} aria-hidden="true" /></span>
        <span className="department-trigger-copy">
          <strong>{selectedLabel || 'Find your course'}</strong>
          {(selectedGroup || !value) && <span>{selectedGroup || 'Search or browse by subject'}</span>}
        </span>
        <Search size={18} className="department-chevron" aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="course-dialog" aria-labelledby="course-picker-title">
        <div className="course-dialog-inner">
          <header className="course-dialog-header">
            <span className="department-emblem"><GraduationCap size={23} aria-hidden="true" /></span>
            <h2 id="course-picker-title">Find your course</h2>
            <button type="button" className="course-close" aria-label="Close course picker" onClick={() => dialog.current.close()}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <div className="input-wrap course-search">
            <span className="input-icon"><Search size={17} aria-hidden="true" /></span>
            <input ref={search} type="search" aria-label="Search courses" placeholder="e.g. Physiology or Computer Science"
              value={query} onChange={e => {
                setQuery(e.target.value)
                results.current.scrollTop = 0
              }} onKeyDown={e => {
                if (e.key === 'Enter') e.preventDefault()
              }}
            />
          </div>
          <div className="course-results" ref={results}>
            {!category && !searching ? (
              <div className="course-categories">
                {groups.map(({ group }) => (
                  <button key={group} type="button" onClick={() => browse(group)}>
                    {group} <ChevronRight size={15} aria-hidden="true" />
                  </button>
                ))}
              </div>
            ) : (
              <>
                {!searching && <button type="button" className="course-back" onClick={() => browse('')}><ChevronLeft size={15} aria-hidden="true" /> All subjects</button>}
                {matchingGroups.map(({ group, courses }) => (
                  <section className="course-result-group" key={group}>
                    <h3>{group}</h3>
                    {courses.map(course => (
                      <button key={course} type="button" className="course-result" onClick={() => select(course)}>
                        {course}{value === course && <Check size={16} aria-label="Selected" />}
                      </button>
                    ))}
                  </section>
                ))}
                {!matchingGroups.length && <p className="course-empty" role="status">No courses match. Try another search or enter your course below.</p>}
              </>
            )}
          </div>
          <footer className="course-actions">
            <button type="button" onClick={() => select('Other')}>Enter my course</button>
            <button type="button" onClick={() => select('Not a Student')}>I’m not a student</button>
            {value && <button type="button" onClick={() => select('')}>Clear selection</button>}
          </footer>
        </div>
      </dialog>
    </>
  )
}
