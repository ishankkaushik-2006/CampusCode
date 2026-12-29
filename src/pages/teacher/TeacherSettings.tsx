import { useState } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'

export function TeacherSettings() {
  const [emailNotifs, setEmailNotifs] = useState(true)
  const [submissionAlerts, setSubmissionAlerts] = useState(true)
  const [autoPublish, setAutoPublish] = useState(false)
  const [toast, setToast] = useState('')

  const handleSaveSettings = () => {
    setToast('⚙️ Settings saved successfully.')
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <TeacherLayout title="Teacher Settings">
      {toast && (
        <div className="tch-toast-container">
          <div className="tch-toast">
            <span>{toast}</span>
          </div>
        </div>
      )}

      <div className="tch-card" style={{ maxWidth: '720px' }}>
        <h2 className="tch-card-title">🔔 Notification Preferences</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '13.5px', color: 'var(--cc-foreground)' }}>
            <span>Email digest of weekly student performance</span>
            <input type="checkbox" checked={emailNotifs} onChange={(e) => setEmailNotifs(e.target.checked)} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '13.5px', color: 'var(--cc-foreground)' }}>
            <span>Instant notification on contest submissions</span>
            <input type="checkbox" checked={submissionAlerts} onChange={(e) => setSubmissionAlerts(e.target.checked)} />
          </label>
        </div>

        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '20px', marginTop: '10px' }}>
          <h2 className="tch-card-title">🛡️ Security & Access Control</h2>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '13.5px', color: 'var(--cc-foreground)' }}>
            <span>Automatically publish test cases after contest completion</span>
            <input type="checkbox" checked={autoPublish} onChange={(e) => setAutoPublish(e.target.checked)} />
          </label>
        </div>

        <div style={{ marginTop: '20px' }}>
          <button className="tch-btn tch-btn-primary" onClick={handleSaveSettings}>
            Save Preferences
          </button>
        </div>
      </div>
    </TeacherLayout>
  )
}
