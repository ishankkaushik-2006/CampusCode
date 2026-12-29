import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { initialProblems } from '../../data/teacherMockData'

export function CreateContest() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('2026-09-30')
  const [startTime, setStartTime] = useState('18:00')
  const [endDate, setEndDate] = useState('2026-09-30')
  const [endTime, setEndTime] = useState('21:00')
  const [duration, setDuration] = useState('3 Hours')
  const [selectedProblems, setSelectedProblems] = useState<string[]>(['prob-1', 'prob-2'])
  const [maxParticipants, setMaxParticipants] = useState(300)
  const [allowLateJoin, setAllowLateJoin] = useState(true)
  const [toast, setToast] = useState('')

  const toggleProblemSelection = (id: string) => {
    if (selectedProblems.includes(id)) {
      setSelectedProblems(selectedProblems.filter((p) => p !== id))
    } else {
      setSelectedProblems([...selectedProblems, id])
    }
  }

  const handleSubmit = (e: FormEvent, isDraft = false) => {
    e.preventDefault()
    if (!name) {
      setToast('⚠️ Please enter a contest name.')
      setTimeout(() => setToast(''), 3000)
      return
    }

    setToast(isDraft ? '💾 Contest saved as Draft!' : '🏆 Contest published successfully!')
    setTimeout(() => {
      navigate('/teacher/contests')
    }, 1000)
  }

  return (
    <TeacherLayout title="Create New Contest">
      {toast && (
        <div className="tch-toast-container">
          <div className="tch-toast">
            <span>{toast}</span>
          </div>
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, false)} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Basic Information */}
        <div className="tch-card">
          <h2 className="tch-card-title">🏆 Contest Information</h2>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Contest Name *</label>
            <input
              type="text"
              className="tch-input"
              placeholder="e.g. Weekly Coding Contest #43"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Description</label>
            <textarea
              className="tch-textarea"
              rows={3}
              placeholder="Describe the contest goals, rules, and scoring system..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        {/* Schedule */}
        <div className="tch-card">
          <h2 className="tch-card-title">📅 Schedule & Timing</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Start Date</label>
              <input type="date" className="tch-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Start Time</label>
              <input type="time" className="tch-input" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>End Date</label>
              <input type="date" className="tch-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>End Time</label>
              <input type="time" className="tch-input" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Duration Label</label>
              <input type="text" className="tch-input" value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Problem Picker */}
        <div className="tch-card">
          <h2 className="tch-card-title">💻 Select Contest Problems ({selectedProblems.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {initialProblems.map((prob) => {
              const isSelected = selectedProblems.includes(prob.id)
              return (
                <div
                  key={prob.id}
                  onClick={() => toggleProblemSelection(prob.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    background: isSelected ? 'color-mix(in oklab, var(--cc-signal) 10%, transparent)' : 'var(--color-bg)',
                    border: `1px solid ${isSelected ? 'var(--cc-signal)' : 'var(--color-border)'}`,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <input type="checkbox" checked={isSelected} readOnly />
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--cc-foreground)' }}>{prob.title}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>{prob.topic} · {prob.difficulty}</div>
                    </div>
                  </div>
                  <span className="tch-badge tch-badge-public">Submissions: {prob.submissionsCount}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Settings */}
        <div className="tch-card">
          <h2 className="tch-card-title">⚙️ Contest Settings</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Maximum Participants</label>
              <input type="number" className="tch-input" value={maxParticipants} onChange={(e) => setMaxParticipants(Number(e.target.value))} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '20px' }}>
              <input type="checkbox" id="lateJoin" checked={allowLateJoin} onChange={(e) => setAllowLateJoin(e.target.checked)} />
              <label htmlFor="lateJoin" style={{ fontSize: '13px', color: 'var(--cc-foreground)', cursor: 'pointer' }}>
                Allow students to join after contest start time
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button type="button" className="tch-btn tch-btn-ghost" onClick={() => navigate('/teacher/contests')}>Cancel</button>
          <button type="button" className="tch-btn tch-btn-ghost" onClick={(e) => handleSubmit(e, true)}>Save Draft</button>
          <button type="submit" className="tch-btn tch-btn-primary">🏆 Publish Contest</button>
        </div>
      </form>
    </TeacherLayout>
  )
}
