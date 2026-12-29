import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { initialContests, TeacherContest } from '../../data/teacherMockData'

export function TeacherContests() {
  const navigate = useNavigate()
  const [contests, setContests] = useState<TeacherContest[]>(initialContests)
  const [contestToDelete, setContestToDelete] = useState<TeacherContest | null>(null)
  const [toast, setToast] = useState('')

  const confirmDelete = () => {
    if (!contestToDelete) return
    setContests(contests.filter((c) => c.id !== contestToDelete.id))
    setToast(`Contest "${contestToDelete.name}" deleted successfully.`)
    setContestToDelete(null)
    setTimeout(() => setToast(''), 3000)
  }

  const togglePublish = (contestId: string) => {
    setContests(
      contests.map((c) => {
        if (c.id === contestId) {
          const nextStatus = c.status === 'Draft' ? 'Upcoming' : 'Draft'
          setToast(`Contest status changed to ${nextStatus}.`)
          setTimeout(() => setToast(''), 3000)
          return { ...c, status: nextStatus }
        }
        return c
      })
    )
  }

  return (
    <TeacherLayout title="Contest Management">
      {toast && (
        <div className="tch-toast-container">
          <div className="tch-toast">
            <span>{toast}</span>
          </div>
        </div>
      )}

      <div className="tch-card">
        <div className="tch-card-header">
          <h2 className="tch-card-title">🏆 Department Contests ({contests.length})</h2>
          <button
            className="tch-btn tch-btn-primary"
            onClick={() => navigate('/teacher/contests/create')}
          >
            + Create Contest
          </button>
        </div>

        <div className="tch-table-wrapper">
          <table className="tch-table">
            <thead>
              <tr>
                <th>Contest Name</th>
                <th>Status</th>
                <th>Schedule</th>
                <th>Duration</th>
                <th>Problems</th>
                <th>Participants</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contests.map((cnt) => (
                <tr key={cnt.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--cc-foreground)' }}>{cnt.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>{cnt.description}</div>
                  </td>
                  <td>
                    <span className={`tch-badge ${cnt.status === 'Live' ? 'tch-badge-easy' : cnt.status === 'Upcoming' ? 'tch-badge-public' : cnt.status === 'Completed' ? 'tch-badge-ghost' : 'tch-badge-hidden'}`}>
                      {cnt.status === 'Live' ? '🟢 Live' : cnt.status === 'Upcoming' ? '📅 Upcoming' : cnt.status === 'Completed' ? '🏁 Completed' : '📝 Draft'}
                    </span>
                  </td>
                  <td style={{ fontSize: '12px' }}>
                    <div>{cnt.startDate} @ {cnt.startTime}</div>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{cnt.duration}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>💻 {cnt.problemIds.length}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{cnt.participantsCount} / {cnt.maxParticipants}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        className="tch-btn tch-btn-ghost"
                        style={{ fontSize: '11px', padding: '4px 8px' }}
                        onClick={() => togglePublish(cnt.id)}
                      >
                        {cnt.status === 'Draft' ? 'Publish' : 'Unpublish'}
                      </button>
                      <button
                        className="tch-btn tch-btn-ghost"
                        style={{ fontSize: '11px', padding: '4px 8px' }}
                        onClick={() => navigate('/teacher/contests/create', { state: { contest: cnt } })}
                      >
                        Edit
                      </button>
                      <button
                        className="tch-btn tch-btn-danger"
                        style={{ fontSize: '11px', padding: '4px 8px' }}
                        onClick={() => setContestToDelete(cnt)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal for Delete */}
      {contestToDelete && (
        <div className="tch-modal-overlay" onClick={() => setContestToDelete(null)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="tch-modal-header">
              <h3 className="tch-modal-title" style={{ color: 'var(--cc-destructive)' }}>⚠️ Delete Contest</h3>
              <button onClick={() => setContestToDelete(null)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div className="tch-modal-body">
              <p style={{ fontSize: '14px', color: 'var(--cc-foreground)', margin: 0 }}>
                Are you sure you want to delete this contest?
              </p>
              <p style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '8px', margin: 0 }}>
                <strong>"{contestToDelete.name}"</strong> will be permanently removed from local state.
              </p>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setContestToDelete(null)}>Cancel</button>
              <button className="tch-btn tch-btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
